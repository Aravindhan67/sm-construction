import { useCallback, useEffect, useState } from 'react';
import { Link } from '../hooks/useRouter.js';
import { client, packages } from '../data/siteData.js';

const TOKEN_KEY = 'sm_admin_token';
const STATUS_OPTIONS = ['new', 'contacted', 'quoted', 'closed'];
const API_BASE = import.meta.env.VITE_API_URL || '';

const statusLabel = {
  new: 'New',
  contacted: 'Contacted',
  quoted: 'Quoted',
  closed: 'Closed',
};

const packageLabel = (id) => {
  const match = packages.find((p) => p.id === id);
  return match ? match.name : id || 'Not specified';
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

  // Dashboard state
  const [counts, setCounts] = useState({ total: 0, new: 0, contacted: 0, quoted: 0, closed: 0 });
  const [enquiries, setEnquiries] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [noteDrafts, setNoteDrafts] = useState({});
  const [savingId, setSavingId] = useState('');
  const [toast, setToast] = useState('');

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

  // Verify existing token on mount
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
        }
      } catch {
        if (!cancelled) setListError('Could not reach backend API. Check your connection.');
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => { cancelled = true; };
  }, [token, clearSession, fetchEnquiries]);

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2800);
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

  const handleFilterClick = (nextStatus) => {
    setStatusFilter(nextStatus);
    fetchEnquiries(token, nextStatus, search);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEnquiries(token, statusFilter, search);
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
            <p>Manage customer enquiries and follow-ups for {client.name}.</p>
            <form className="admin-login-form" onSubmit={handleLogin}>
              <label>
                Username
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  placeholder="admin"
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
              {loginError && (
                <p className="form-status error" role="alert">{loginError}</p>
              )}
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

  return (
    <section className="section admin-section">
      <div className="container">
        <div className="admin-header">
          <div>
            <span className="index-label">Admin Dashboard · {adminUser}</span>
            <h1>Customer enquiries</h1>
          </div>
          <div className="admin-header-actions">
            <button
              type="button"
              className="btn btn-outline btn-small"
              onClick={() => fetchEnquiries(token, statusFilter, search)}
              disabled={loadingList}
            >
              {loadingList ? 'Refreshing…' : 'Refresh'}
            </button>
            <button type="button" className="btn btn-primary btn-small" onClick={clearSession}>
              Sign out
            </button>
          </div>
        </div>

        <div className="admin-stats">
          <button
            type="button"
            className={`admin-stat-card ${statusFilter === '' ? 'is-active' : ''}`}
            onClick={() => handleFilterClick('')}
          >
            <span>Total</span>
            <strong>{counts.total}</strong>
          </button>
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st}
              type="button"
              className={`admin-stat-card ${statusFilter === st ? 'is-active' : ''}`}
              onClick={() => handleFilterClick(st)}
            >
              <span>{statusLabel[st]}</span>
              <strong>{counts[st] || 0}</strong>
            </button>
          ))}
        </div>

        <form className="admin-toolbar" onSubmit={handleSearchSubmit}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, service, plot size or message…"
            aria-label="Search enquiries"
          />
          <button type="submit" className="btn btn-primary btn-small">Search</button>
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
              Clear filters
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
                            `Vanakkam ${item.name}, thank you for enquiring with ${client.name} regarding ${item.service}.`,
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

                  {item.message && (
                    <p className="admin-message">{item.message}</p>
                  )}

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
      </div>
    </section>
  );
}
