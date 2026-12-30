import { useEffect, useState } from 'react';
import SectionHeading from '../components/SectionHeading.jsx';
import DetailModal from '../components/DetailModal.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';

const API_BASE = import.meta.env.VITE_API_URL || '';

function Stars({ count }) {
  const safe = Math.max(1, Math.min(5, Number(count) || 5));
  return (
    <span className="review-stars" aria-label={`${safe} out of 5 stars`}>
      {'★'.repeat(safe)}
      <span className="review-stars-muted">{'★'.repeat(5 - safe)}</span>
    </span>
  );
}

export default function Reviews() {
  const { reviews: cmsReviews, packages } = useSiteContent();
  const [dbReviews, setDbReviews] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [form, setForm] = useState({
    name: '',
    location: '',
    projectType: '2 BHK Residence',
    packageUsed: 'Premium Plus',
    rating: 5,
    quote: '',
  });

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/reviews`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.reviews)) {
          setDbReviews(data.reviews);
        }
      })
      .catch(() => {
        // Silently rely on CMS reviews when backend is offline
      });
    return () => { active = false; };
  }, []);

  const allReviews = [...dbReviews, ...(cmsReviews || [])];
  const avgRating = allReviews.length
    ? (allReviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / allReviews.length).toFixed(1)
    : null;

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setNotice({ type: 'error', text: 'Please enter your name.' });
      return;
    }
    if (form.quote.trim().length < 10) {
      setNotice({ type: 'error', text: 'Please write a short review (at least 10 characters).' });
      return;
    }

    setSubmitting(true);
    setNotice({ type: '', text: '' });
    try {
      const res = await fetch(`${API_BASE}/api/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          location: form.location.trim() || 'Thirukazhukundram',
          quote: form.quote.trim(),
          rating: Number(form.rating) || 5,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not submit review right now.');
      setForm({
        name: '',
        location: '',
        projectType: '2 BHK Residence',
        packageUsed: packages[0]?.name || 'Premium Plus',
        rating: 5,
        quote: '',
      });
      setShowForm(false);
      setNotice({
        type: 'success',
        text: data.message || 'Thank you! Your review has been submitted for approval.',
      });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section" id="reviews">
      <div className="container">
        <div className="reviews-head">
          <SectionHeading
            eyebrow="Customer reviews"
            title="Feedback from homeowners."
            lede="Genuine experiences from clients who worked with S.M Engineering & Construction. Click any review card to view project details."
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setShowForm((v) => !v);
              setNotice({ type: '', text: '' });
            }}
          >
            {showForm ? 'Close review form' : 'Write a review'}
          </button>
        </div>

        {notice.text && (
          <p
            className={`form-status ${notice.type || 'success'}`}
            role={notice.type === 'error' ? 'alert' : 'status'}
            style={{ marginTop: '1rem' }}
          >
            {notice.text}
          </p>
        )}

        {showForm && (
          <form className="enquiry-form review-form" onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <label>
                Your name *
                <input value={form.name} onChange={update('name')} placeholder="Full name" required />
              </label>
              <label>
                Area / Town
                <input value={form.location} onChange={update('location')} placeholder="e.g. Thirukazhukundram" />
              </label>
            </div>
            <div className="form-row">
              <label>
                Project type
                <select value={form.projectType} onChange={update('projectType')}>
                  <option>1 BHK Residence</option>
                  <option>2 BHK Residence</option>
                  <option>3 BHK Residence</option>
                  <option>Duplex (G+1)</option>
                  <option>Commercial Building</option>
                  <option>Renovation &amp; Extension</option>
                </select>
              </label>
              <label>
                Package
                <select value={form.packageUsed} onChange={update('packageUsed')}>
                  {packages.map((p) => <option key={p.id}>{p.name}</option>)}
                  <option>Custom / Renovation</option>
                </select>
              </label>
            </div>
            <label>
              Rating
              <select value={form.rating} onChange={update('rating')}>
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Very good</option>
                <option value={3}>3 Stars — Good</option>
                <option value={2}>2 Stars — Fair</option>
                <option value={1}>1 Star — Needs improvement</option>
              </select>
            </label>
            <label>
              Your review *
              <textarea
                rows="3"
                value={form.quote}
                onChange={update('quote')}
                placeholder="Share how your planning, communication or construction experience went…"
                required
              />
            </label>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit review'}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
            <p style={{ fontSize: '0.82rem', margin: 0 }}>
              Submitted reviews appear publicly after quick moderation in our admin dashboard.
            </p>
          </form>
        )}

        {allReviews.length > 0 ? (
          <>
            <div className="review-summary">
              <strong>{avgRating} / 5</strong>
              <Stars count={Math.round(Number(avgRating))} />
              <span>{allReviews.length} {allReviews.length === 1 ? 'review' : 'reviews'}</span>
            </div>
            <div className="reviews-grid">
              {allReviews.map((review) => (
                <button
                  key={review.id}
                  type="button"
                  className="review-card"
                  onClick={() => setSelected(review)}
                  aria-label={`Read full review by ${review.name}`}
                >
                  <div className="review-card-top">
                    <Stars count={review.rating} />
                    <span className="review-date">{review.date}</span>
                  </div>
                  <p className="review-quote">“{review.quote}”</p>
                  <div className="review-author">
                    <strong>{review.name}</strong>
                    <span>{review.projectType} · {review.location}</span>
                  </div>
                  <span className="card-action-link">View review details →</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="review-empty">
            <h3>No published reviews yet</h3>
            <p>
              We only display genuine client feedback — never invented testimonials.
              If you have built or planned a project with S.M Engineering &amp; Construction,
              share your experience using the button above.
            </p>
          </div>
        )}
      </div>

      <DetailModal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Review by ${selected.name}` : 'Review details'}
      >
        {selected && (
          <div className="review-modal-body">
            <div className="review-card-top">
              <Stars count={selected.rating} />
              <span className="review-date">{selected.date}</span>
            </div>
            <h2>{selected.name}</h2>
            <p className="review-modal-sub">{selected.location}</p>
            <blockquote className="review-modal-quote">“{selected.quote}”</blockquote>
            <dl className="modal-meta">
              <div>
                <dt>Project type</dt>
                <dd>{selected.projectType}</dd>
              </div>
              <div>
                <dt>Package</dt>
                <dd>{selected.packageUsed}</dd>
              </div>
            </dl>
            {selected.highlights?.length > 0 && (
              <ul className="compact-list">
                {selected.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            )}
          </div>
        )}
      </DetailModal>
    </section>
  );
}
