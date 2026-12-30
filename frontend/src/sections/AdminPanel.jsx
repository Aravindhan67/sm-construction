import { useCallback, useEffect, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { Link } from '../hooks/useRouter.js';
import {
  BusinessEditor,
  GalleryEditor,
  PackagesEditor,
  ReviewsEditor,
  SimpleListEditor,
} from './AdminContentEditor.jsx';

const TOKEN_KEY = 'sm_admin_token';
const STATUS_OPTIONS = ['new', 'contacted', 'quoted', 'closed'];
const API_BASE = import.meta.env.VITE_API_URL || '';

const ADMIN_TABS = [
  ['enquiries', 'Enquiries'],
  ['business', 'Business & Contact'],
  ['packages', 'Packages & Prices'],
  ['services', 'Services'],
  ['process', 'Process & Trust'],
  ['gallery', 'Gallery'],
  ['reviews', 'Reviews'],
];

const statusLabel = {
  new: 'New',
  contacted: 'Contacted',
  quoted: 'Quoted',
  closed: 'Closed',
};

const phoneToWhatsApp = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.length === 10 ? `91${digits}` : digits;
};

const formatDate = (iso) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

export default function AdminPanel() {
  const site = useSiteContent();
  const [tab, setTab] = useState('enquiries');

  const [token, setToken] = useState(() => {
    try {
      return window.sessionStorage.getItem(TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [adminUser, setAdminUser] = useState('');
  const [checking, setChecking] = useState(Boolean(token));

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Enquiries state
  const [counts, setCounts] = useState({ total: 0, new: 0, contacted: 0, quoted: 0, closed: 0 });
  const [enquiries, setEnquiries] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [noteDrafts, setNoteDrafts] = useState({});
  const [savingId, setSavingId] = useState('');

  // Pending / submitted customer reviews (MongoDB moderation)
  const [submittedReviews, setSubmittedReviews] = useState([]);
  const [reviewModBusy, setReviewModBusy] = useState('');

  // Website CMS draft state
  const [draft, setDraft] = useState(() => ({
    client: site.client,
    packages: site.packages,
    services: site.services,
    processSteps: site.processSteps,
    trustPoints: site.trustPoints,
    gallery: site.gallery,
    reviews: site.reviews,
  }));
  const [savingContent, setSavingContent] = useState(false);
  const [contentMsg, setContentMsg] = useState({ type: '', text: '' });
  const [toast, setToast] = useState('');

  // Keep draft synced when live DB content first arrives
  useEffect(() => {
    setDraft({
      client: site.client,
      packages: site.packages,
      services: site.services,
      processSteps: site.processSteps,
      trustPoints: site.trustPoints,
      gallery: site.gallery,
      reviews: site.reviews,
    });
  }, [site.source, site.updatedAt]);

  const packageLabel = (id) => {
    const match = (site.packages || []).find((p) => p.id === id);
    return match ? match.name : id || 'Not specified';
  };

  const clearSession = useCallback(() => {
    setToken('');
    setAdminUser('');
    setEnquiries([]);
    try {
      window.sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      // ignore
    }
  }, []);

  const fetchEnquiries = useCallback(async (activeToken, statusVal = '', queryVal = '') => {
    setLoadingList(true);
    setListError('');
    try {
      const params = new URLSearchParams();
      if (statusVal) params.set('status', statusVal);
      if (queryVal.trim()) params.set('q', queryVal.trim());
      const qs = params.toString();
      const res = await fetch(`${API_BASE}/api/admin/enquiries${qs ? `?${qs}` : ''}`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        clearSession();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not load enquiries.');
      setCounts(data.counts || { total: 0, new: 0, contacted: 0, quoted: 0, closed: 0 });
      setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
      const drafts = {};
      (data.enquiries || []).forEach((e) => {
        drafts[e._id] = e.notes || '';
      });
      setNoteDrafts(drafts);
    } catch (err) {
      setListError(err.message);
    } finally {
      setLoadingList(false);
    }
  }, [clearSession]);

  const fetchSubmittedReviews = useCallback(async (activeToken) => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/reviews`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.reviews)) {
        setSubmittedReviews(data.reviews);
      }
    } catch {
      // ignore when DB offline
    }
  }, []);

  const moderateReview = async (id, status) => {
    setReviewModBusy(id);
    try {
      const res = await fetch(`${API_BASE}/api/admin/reviews/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        showToast(`Review marked ${status}.`);
        fetchSubmittedReviews(token);
      }
    } finally {
      setReviewModBusy('');
    }
  };

  const deleteSubmittedReview = async (id) => {
    if (!window.confirm('Delete this submitted review?')) return;
    setReviewModBusy(id);
    try {
      const res = await fetch(`${API_BASE}/api/admin/reviews/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast('Review deleted.');
        fetchSubmittedReviews(token);
      }
    } finally {
      setReviewModBusy('');
    }
  };

  useEffect(() => {
    if (!token) {
      setChecking(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/admin/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (!cancelled) clearSession();
          return;
        }
        if (!cancelled) {
          setAdminUser(data.user?.username || 'admin');
          fetchEnquiries(token, '', '');
          fetchSubmittedReviews(token);
        }
      } catch {
        if (!cancelled) setListError('Could not reach backend API. Check your connection.');
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => { cancelled = true; };
  }, [token, clearSession, fetchEnquiries, fetchSubmittedReviews]);

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (!username.trim() || !password) {
      setLoginError('Enter both username and password.');
      return;
    }
    setLoggingIn(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Sign in failed.');
      try {
        window.sessionStorage.setItem(TOKEN_KEY, data.token);
      } catch {
        // ignore
      }
      setToken(data.token);
      setAdminUser(data.user?.username || username.trim());
      setPassword('');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const updateEnquiry = async (id, patch) => {
    setSavingId(id);
    try {
      const res = await fetch(`${API_BASE}/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Update failed.');
      showToast('Enquiry updated.');
      fetchEnquiries(token, statusFilter, search);
    } catch (err) {
      setListError(err.message);
    } finally {
      setSavingId('');
    }
  };

  const deleteEnquiry = async (id, name) => {
    if (!window.confirm(`Delete enquiry from "${name}"? This cannot be undone.`)) return;
    setSavingId(id);
    try {
      const res = await fetch(`${API_BASE}/api/admin/enquiries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Delete failed.');
      showToast('Enquiry deleted.');
      fetchEnquiries(token, statusFilter, search);
    } catch (err) {
      setListError(err.message);
    } finally {
      setSavingId('');
    }
  };

  const saveWebsiteContent = async () => {
    setSavingContent(true);
    setContentMsg({ type: '', text: '' });
    try {
      const res = await fetch(`${API_BASE}/api/admin/content`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(draft),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        clearSession();
        return;
      }
      if (!res.ok) throw new Error(data.message || 'Could not save website content.');
      site.applyContent(data.content, data.updatedAt);
      setContentMsg({ type: 'success', text: 'Saved! All changes are now live across the website.' });
    } catch (err) {
      setContentMsg({ type: 'error', text: err.message });
    } finally {
      setSavingContent(false);
    }
  };

  const resetWebsiteContent = async () => {
    if (!window.confirm('Reset all website text, prices, services, gallery and reviews back to defaults?')) return;
    setSavingContent(true);
    setContentMsg({ type: '', text: '' });
    try {
      const res = await fetch(`${API_BASE}/api/admin/content/reset`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not reset content.');
      site.applyContent(null);
      setDraft({
        client: site.defaults.client,
        packages: site.defaults.packages,
        services: site.defaults.services,
        processSteps: site.defaults.processSteps,
        trustPoints: site.defaults.trustPoints,
        gallery: site.defaults.gallery,
        reviews: site.defaults.reviews,
      });
      setContentMsg({ type: 'success', text: 'Website content reset to built-in defaults.' });
    } catch (err) {
      setContentMsg({ type: 'error', text: err.message });
    } finally {
      setSavingContent(false);
    }
  };

  if (checking) {
    return (
      <section className="section admin-section">
        <div className="container">
          <div className="admin-login-card">
            <p style={{ margin: 0 }}>Checking admin session…</p>
          </div>
        </div>
      </section>
    );
  }

  if (!token) {
    return (
      <section className="section admin-section">
        <div className="container">
          <div className="admin-login-card">
            <span className="index-label">Admin Portal</span>
            <h1>Sign in</h1>
            <p>Manage enquiries and update website content for {site.client.name}.</p>
            <form className="admin-login-form" onSubmit={handleLogin}>
              <label>
                Username
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  placeholder="admin@sm.com"
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  required
                />
              </label>
              {loginError && <p className="form-status error" role="alert">{loginError}</p>}
              <button type="submit" className="btn btn-primary" disabled={loggingIn}>
                {loggingIn ? 'Signing in…' : 'Sign in to dashboard'}
              </button>
            </form>
            <Link className="admin-back-link" to="/">← Back to website</Link>
          </div>
        </div>
      </section>
    );
  }

  const isCmsTab = tab !== 'enquiries';

  return (
    <section className="section admin-section">
      <div className="container">
        <div className="admin-header">
          <div>
            <span className="index-label">Admin Dashboard · {adminUser}</span>
            <h1>Manage website</h1>
          </div>
          <div className="admin-header-actions">
            <Link className="btn btn-outline btn-small" to="/">View site</Link>
            <button type="button" className="btn btn-primary btn-small" onClick={clearSession}>
              Sign out
            </button>
          </div>
        </div>

        <nav className="admin-tabs" aria-label="Admin sections">
          {ADMIN_TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`admin-tab ${tab === key ? 'is-active' : ''}`}
              onClick={() => {
                setTab(key);
                setContentMsg({ type: '', text: '' });
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        {isCmsTab && (
          <div className="cms-save-bar">
            <span>
              {site.source === 'database'
                ? 'Editing live database content'
                : 'Showing defaults — save once MongoDB is connected to publish live'}
            </span>
            <div className="admin-header-actions">
              <button
                type="button"
                className="btn btn-outline btn-small"
                disabled={savingContent}
                onClick={resetWebsiteContent}
              >
                Reset defaults
              </button>
              <button
                type="button"
                className="btn btn-primary btn-small"
                disabled={savingContent}
                onClick={saveWebsiteContent}
              >
                {savingContent ? 'Saving…' : 'Save changes live'}
              </button>
            </div>
          </div>
        )}

        {contentMsg.text && (
          <p className={`form-status ${contentMsg.type}`} role={contentMsg.type === 'error' ? 'alert' : 'status'} style={{ marginBottom: '1rem' }}>
            {contentMsg.text}
          </p>
        )}

        {tab === 'enquiries' && (
          <>
            <div className="admin-stats">
              <button
                type="button"
                className={`admin-stat-card ${statusFilter === '' ? 'is-active' : ''}`}
                onClick={() => {
                  setStatusFilter('');
                  fetchEnquiries(token, '', search);
                }}
              >
                <span>Total</span>
                <strong>{counts.total}</strong>
              </button>
              {STATUS_OPTIONS.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`admin-stat-card ${statusFilter === st ? 'is-active' : ''}`}
                  onClick={() => {
                    setStatusFilter(st);
                    fetchEnquiries(token, st, search);
                  }}
                >
                  <span>{statusLabel[st]}</span>
                  <strong>{counts[st] || 0}</strong>
                </button>
              ))}
            </div>

            <form
              className="admin-toolbar"
              onSubmit={(e) => {
                e.preventDefault();
                fetchEnquiries(token, statusFilter, search);
              }}
            >
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, phone, service, plot size or message…"
                aria-label="Search enquiries"
              />
              <button type="submit" className="btn btn-primary btn-small">Search</button>
              <button
                type="button"
                className="btn btn-outline btn-small"
                disabled={loadingList}
                onClick={() => fetchEnquiries(token, statusFilter, search)}
              >
                {loadingList ? 'Refreshing…' : 'Refresh'}
              </button>
              {(search || statusFilter) && (
                <button
                  type="button"
                  className="btn btn-outline btn-small"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('');
                    fetchEnquiries(token, '', '');
                  }}
                >
                  Clear
                </button>
              )}
            </form>

            {toast && <p className="form-status success" role="status">{toast}</p>}
            {listError && <p className="form-status error" role="alert">{listError}</p>}

            {loadingList && enquiries.length === 0 ? (
              <div className="admin-empty">Loading enquiries…</div>
            ) : enquiries.length === 0 ? (
              <div className="admin-empty">
                <h3>No enquiries found</h3>
                <p>New submissions from the Contact page will appear here automatically.</p>
              </div>
            ) : (
              <div className="admin-list">
                {enquiries.map((item) => {
                  const wa = phoneToWhatsApp(item.phone);
                  const busy = savingId === item._id;
                  return (
                    <article key={item._id} className="admin-card">
                      <div className="admin-card-top">
                        <div>
                          <div className="admin-card-title">
                            <h3>{item.name}</h3>
                            <span className={`status-pill status-${item.status || 'new'}`}>
                              {statusLabel[item.status] || item.status}
                            </span>
                          </div>
                          <p className="admin-card-date">{formatDate(item.createdAt)}</p>
                        </div>
                        <div className="admin-card-quick">
                          <a className="btn btn-outline btn-small" href={`tel:${item.phone}`}>
                            Call {item.phone}
                          </a>
                          {wa && (
                            <a
                              className="btn btn-primary btn-small"
                              href={`https://wa.me/${wa}?text=${encodeURIComponent(
                                `Vanakkam ${item.name}, thank you for enquiring with ${site.client.name} regarding ${item.service}.`,
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              WhatsApp
                            </a>
                          )}
                        </div>
                      </div>

                      <dl className="admin-meta">
                        <div>
                          <dt>Service</dt>
                          <dd>{item.service || '—'}</dd>
                        </div>
                        <div>
                          <dt>Package</dt>
                          <dd>{packageLabel(item.package)}</dd>
                        </div>
                        <div>
                          <dt>Plot / Area</dt>
                          <dd>{item.plotSize || '—'}</dd>
                        </div>
                      </dl>

                      {item.message && <p className="admin-message">{item.message}</p>}

                      <div className="admin-card-controls">
                        <label className="admin-status-select">
                          <span>Status</span>
                          <select
                            value={item.status || 'new'}
                            disabled={busy}
                            onChange={(e) => updateEnquiry(item._id, { status: e.target.value })}
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>{statusLabel[st]}</option>
                            ))}
                          </select>
                        </label>
                        <div className="admin-notes-box">
                          <input
                            type="text"
                            value={noteDrafts[item._id] ?? ''}
                            onChange={(e) =>
                              setNoteDrafts((d) => ({ ...d, [item._id]: e.target.value }))
                            }
                            placeholder="Internal follow-up note (site visit date, quote sent…)"
                            disabled={busy}
                          />
                          <button
                            type="button"
                            className="btn btn-outline btn-small"
                            disabled={busy}
                            onClick={() => updateEnquiry(item._id, { notes: noteDrafts[item._id] ?? '' })}
                          >
                            Save note
                          </button>
                        </div>
                        <button
                          type="button"
                          className="btn-delete"
                          disabled={busy}
                          onClick={() => deleteEnquiry(item._id, item.name)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {tab === 'business' && <BusinessEditor draft={draft} setDraft={setDraft} />}
        {tab === 'packages' && <PackagesEditor draft={draft} setDraft={setDraft} />}
        {tab === 'services' && (
          <SimpleListEditor
            field="services"
            title="Services offered"
            itemLabel="Service"
            draft={draft}
            setDraft={setDraft}
            withIcon
          />
        )}
        {tab === 'process' && (
          <div className="cms-stack">
            <SimpleListEditor
              field="processSteps"
              title="How we work (Process steps)"
              itemLabel="Step"
              draft={draft}
              setDraft={setDraft}
            />
            <SimpleListEditor
              field="trustPoints"
              title="Trust highlights (Home page)"
              itemLabel="Trust point"
              draft={draft}
              setDraft={setDraft}
            />
          </div>
        )}
        {tab === 'gallery' && <GalleryEditor draft={draft} setDraft={setDraft} />}
        {tab === 'reviews' && (
          <div className="cms-stack">
            {submittedReviews.length > 0 && (
              <div className="cms-card">
                <h3>Submitted reviews (moderation queue)</h3>
                <div className="admin-list">
                  {submittedReviews.map((rev) => (
                    <article key={rev._id} className="admin-card">
                      <div className="admin-card-top">
                        <div>
                          <div className="admin-card-title">
                            <h3>{rev.name}</h3>
                            <span className={`status-pill status-${rev.status === 'approved' ? 'closed' : rev.status === 'rejected' ? 'quoted' : 'new'}`}>
                              {rev.status}
                            </span>
                          </div>
                          <p className="admin-card-date">
                            {rev.projectType} · {rev.location} · {'★'.repeat(rev.rating || 5)}
                          </p>
                        </div>
                        <div className="admin-card-quick">
                          {rev.status !== 'approved' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-small"
                              disabled={reviewModBusy === rev._id}
                              onClick={() => moderateReview(rev._id, 'approved')}
                            >
                              Approve
                            </button>
                          )}
                          {rev.status !== 'rejected' && (
                            <button
                              type="button"
                              className="btn btn-outline btn-small"
                              disabled={reviewModBusy === rev._id}
                              onClick={() => moderateReview(rev._id, 'rejected')}
                            >
                              Reject
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-delete"
                            disabled={reviewModBusy === rev._id}
                            onClick={() => deleteSubmittedReview(rev._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="admin-message">“{rev.quote}”</p>
                    </article>
                  ))}
                </div>
              </div>
            )}
            <ReviewsEditor draft={draft} setDraft={setDraft} />
          </div>
        )}
      </div>
    </section>
  );
}
