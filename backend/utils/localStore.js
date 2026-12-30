const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_FILE = path.join(DATA_DIR, 'local-store.json');

const EMPTY_STORE = {
  enquiries: [],
  reviews: [],
  content: null,
  contentUpdatedAt: null,
};

function readStore() {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      return { ...EMPTY_STORE, enquiries: [], reviews: [] };
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      content: parsed.content && typeof parsed.content === 'object' ? parsed.content : null,
      contentUpdatedAt: parsed.contentUpdatedAt || null,
    };
  } catch {
    return { ...EMPTY_STORE, enquiries: [], reviews: [] };
  }
}

function writeStore(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

const newId = () => crypto.randomBytes(12).toString('hex');

module.exports = {
  // Enquiries
  createEnquiry(doc) {
    const store = readStore();
    const now = new Date().toISOString();
    const entry = {
      _id: newId(),
      name: doc.name,
      phone: doc.phone,
      service: doc.service || 'Construction',
      package: doc.package || '',
      plotSize: doc.plotSize || '',
      message: doc.message || '',
      status: 'new',
      notes: '',
      createdAt: now,
      updatedAt: now,
    };
    store.enquiries.unshift(entry);
    writeStore(store);
    return entry;
  },

  listEnquiries({ status = '', search = '' } = {}) {
    const store = readStore();
    const allowed = ['new', 'contacted', 'quoted', 'closed'];
    const counts = { total: 0, new: 0, contacted: 0, quoted: 0, closed: 0 };
    store.enquiries.forEach((e) => {
      const s = allowed.includes(e.status) ? e.status : 'new';
      counts[s] += 1;
      counts.total += 1;
    });

    const q = search.trim().toLowerCase();
    const filtered = store.enquiries.filter((e) => {
      if (status && allowed.includes(status) && e.status !== status) return false;
      if (!q) return true;
      return [e.name, e.phone, e.service, e.package, e.plotSize, e.message]
        .some((v) => String(v || '').toLowerCase().includes(q));
    });

    return { counts, enquiries: filtered };
  },

  updateEnquiry(id, patch) {
    const store = readStore();
    const idx = store.enquiries.findIndex((e) => String(e._id) === String(id));
    if (idx === -1) return null;
    store.enquiries[idx] = {
      ...store.enquiries[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);
    return store.enquiries[idx];
  },

  deleteEnquiry(id) {
    const store = readStore();
    const idx = store.enquiries.findIndex((e) => String(e._id) === String(id));
    if (idx === -1) return null;
    const [removed] = store.enquiries.splice(idx, 1);
    writeStore(store);
    return removed;
  },

  // Reviews
  createReview(doc) {
    const store = readStore();
    const now = new Date().toISOString();
    const entry = {
      _id: newId(),
      name: doc.name,
      location: doc.location || 'Thirukazhukundram',
      projectType: doc.projectType || '2 BHK Residence',
      packageUsed: doc.packageUsed || 'Premium Plus',
      rating: doc.rating || 5,
      quote: doc.quote,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    store.reviews.unshift(entry);
    writeStore(store);
    return entry;
  },

  listReviews(onlyApproved = false) {
    const store = readStore();
    return onlyApproved
      ? store.reviews.filter((r) => r.status === 'approved')
      : store.reviews;
  },

  updateReview(id, status) {
    const store = readStore();
    const idx = store.reviews.findIndex((r) => String(r._id) === String(id));
    if (idx === -1) return null;
    store.reviews[idx] = {
      ...store.reviews[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);
    return store.reviews[idx];
  },

  deleteReview(id) {
    const store = readStore();
    const idx = store.reviews.findIndex((r) => String(r._id) === String(id));
    if (idx === -1) return null;
    const [removed] = store.reviews.splice(idx, 1);
    writeStore(store);
    return removed;
  },

  // Site Content (CMS)
  getContent() {
    const store = readStore();
    if (!store.content) return null;
    return { content: store.content, updatedAt: store.contentUpdatedAt };
  },

  saveContent(updates) {
    const store = readStore();
    const now = new Date().toISOString();
    store.content = { ...(store.content || {}), ...updates };
    store.contentUpdatedAt = now;
    writeStore(store);
    return { content: store.content, updatedAt: now };
  },

  resetContent() {
    const store = readStore();
    store.content = null;
    store.contentUpdatedAt = null;
    writeStore(store);
  },
};
