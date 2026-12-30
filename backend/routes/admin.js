const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const Enquiry = require('../models/Enquiry');
const localStore = require('../utils/localStore');

const router = express.Router();

const ALLOWED_STATUSES = ['new', 'contacted', 'quoted', 'closed'];
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const getAdminConfig = () => {
  const username = process.env.ADMIN_USERNAME || '';
  const password = process.env.ADMIN_PASSWORD || '';
  const secret =
    process.env.ADMIN_TOKEN_SECRET ||
    (password ? crypto.createHash('sha256').update(`sm-admin:${password}`).digest('hex') : '');
  return { username, password, secret };
};

const safeEqual = (a, b) => {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
};

const signToken = (username, secret) => {
  const payload = Buffer.from(
    JSON.stringify({ sub: username, exp: Date.now() + TOKEN_TTL_MS }),
    'utf8',
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
};

const verifyToken = (token, secret) => {
  if (!token || !secret || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (!safeEqual(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
};

const requireAdmin = (req, res, next) => {
  const { secret, username, password } = getAdminConfig();
  if (!username || !password) {
    return res.status(503).json({
      ok: false,
      message: 'Admin login is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD on the backend.',
    });
  }
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const claims = verifyToken(token, secret);
  if (!claims) {
    return res.status(401).json({ ok: false, message: 'Please sign in to access the admin panel.' });
  }
  req.adminUser = claims.sub;
  return next();
};

const clean = (value, max) =>
  typeof value === 'string' ? value.replace(/<[^>]*>/g, '').trim().slice(0, max) : '';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// In-memory brute-force protection for /api/admin/login (8 attempts / 15 min / IP)
const loginAttempts = new Map();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;

const checkLoginLimit = (ip) => {
  const now = Date.now();
  const list = (loginAttempts.get(ip) || []).filter((ts) => now - ts < LOGIN_WINDOW_MS);
  loginAttempts.set(ip, list);
  return { allowed: list.length < MAX_LOGIN_ATTEMPTS, list };
};

// POST /api/admin/login
router.post('/login', (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const rate = checkLoginLimit(ip);
  if (!rate.allowed) {
    return res.status(429).json({
      ok: false,
      message: 'Too many failed sign-in attempts. Please wait 15 minutes and try again.',
    });
  }

  const { username, password, secret } = getAdminConfig();
  if (!username || !password) {
    return res.status(503).json({
      ok: false,
      message: 'Admin credentials are not set yet. Add ADMIN_USERNAME and ADMIN_PASSWORD in backend/.env (and Render).',
    });
  }

  const inputUser = clean(req.body?.username, 100);
  const inputPass = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!safeEqual(inputUser, username) || !safeEqual(inputPass, password)) {
    rate.list.push(Date.now());
    loginAttempts.set(ip, rate.list);
    return res.status(401).json({ ok: false, message: 'Invalid username or password.' });
  }

  loginAttempts.delete(ip);
  const token = signToken(username, secret);
  return res.json({
    ok: true,
    token,
    user: { username },
    expiresInMs: TOKEN_TTL_MS,
  });
});

// GET /api/admin/me
router.get('/me', requireAdmin, (req, res) => {
  res.json({ ok: true, user: { username: req.adminUser } });
});

// GET /api/admin/enquiries?status=new&q=kumar
router.get('/enquiries', requireAdmin, async (req, res) => {
  const statusFilter = clean(req.query?.status, 20);
  const search = clean(req.query?.q, 80);

  if (mongoose.connection.readyState !== 1) {
    const data = localStore.listEnquiries({ status: statusFilter, search });
    return res.json({ ok: true, source: 'local-file', ...data });
  }

  try {

    const filter = {};
    if (ALLOWED_STATUSES.includes(statusFilter)) {
      filter.status = statusFilter;
    }
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { name: rx },
        { phone: rx },
        { service: rx },
        { package: rx },
        { plotSize: rx },
        { message: rx },
      ];
    }

    const [enquiries, grouped] = await Promise.all([
      Enquiry.find(filter).sort({ createdAt: -1 }).limit(300).lean(),
      Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const counts = { total: 0, new: 0, contacted: 0, quoted: 0, closed: 0 };
    grouped.forEach((g) => {
      if (ALLOWED_STATUSES.includes(g._id)) counts[g._id] = g.count;
      counts.total += g.count;
    });

    return res.json({ ok: true, counts, enquiries });
  } catch (err) {
    console.error('Admin list enquiries failed:', err.message);
    return res.status(500).json({ ok: false, message: 'Could not load enquiries.' });
  }
});

// PATCH /api/admin/enquiries/:id
router.patch('/enquiries/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const update = {};
  if (req.body?.status !== undefined) {
    const nextStatus = clean(req.body.status, 20);
    if (!ALLOWED_STATUSES.includes(nextStatus)) {
      return res.status(400).json({ ok: false, message: 'Invalid status value.' });
    }
    update.status = nextStatus;
  }
  if (req.body?.notes !== undefined) {
    update.notes = clean(req.body.notes, 1000);
  }
  if (Object.keys(update).length === 0) {
    return res.status(400).json({ ok: false, message: 'Nothing to update.' });
  }

  if (mongoose.connection.readyState !== 1) {
    const updated = localStore.updateEnquiry(id, update);
    if (!updated) return res.status(404).json({ ok: false, message: 'Enquiry not found.' });
    return res.json({ ok: true, source: 'local-file', enquiry: updated });
  }

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ ok: false, message: 'Invalid enquiry ID.' });
  }

  try {
    const updated = await Enquiry.findByIdAndUpdate(id, update, { new: true, runValidators: true }).lean();
    if (!updated) {
      return res.status(404).json({ ok: false, message: 'Enquiry not found.' });
    }
    return res.json({ ok: true, enquiry: updated });
  } catch (err) {
    console.error('Admin update enquiry failed:', err.message);
    return res.status(500).json({ ok: false, message: 'Could not update enquiry.' });
  }
});

// DELETE /api/admin/enquiries/:id
router.delete('/enquiries/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (mongoose.connection.readyState !== 1) {
    const deleted = localStore.deleteEnquiry(id);
    if (!deleted) return res.status(404).json({ ok: false, message: 'Enquiry not found.' });
    return res.json({ ok: true, source: 'local-file', deletedId: id });
  }
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ ok: false, message: 'Invalid enquiry ID.' });
  }

  try {
    const deleted = await Enquiry.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ ok: false, message: 'Enquiry not found.' });
    }
    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error('Admin delete enquiry failed:', err.message);
    return res.status(500).json({ ok: false, message: 'Could not delete enquiry.' });
  }
});

module.exports = router;
module.exports.requireAdmin = requireAdmin;
