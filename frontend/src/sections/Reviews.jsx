import { useEffect, useState } from 'react';
import SectionHeading from '../components/SectionHeading.jsx';
import DetailModal from '../components/DetailModal.jsx';
import { verifiedReviews } from '../data/reviewsData.js';
import { packages } from '../data/siteData.js';

const STORAGE_KEY = 'sm_construction_reviews_v1';

const loadLocalReviews = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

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
  const [localReviews, setLocalReviews] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({
    name: '',
    location: '',
    projectType: '2 BHK Residence',
    packageUsed: 'Premium Plus',
    rating: 5,
    quote: '',
  });

  useEffect(() => {
    setLocalReviews(loadLocalReviews());
  }, []);

  const allReviews = [...localReviews, ...verifiedReviews];
  const avgRating = allReviews.length
    ? (allReviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / allReviews.length).toFixed(1)
    : null;

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setNotice('Please enter your name.');
      return;
    }
    if (form.quote.trim().length < 10) {
      setNotice('Please write a short review (at least 10 characters).');
      return;
    }

    const entry = {
      id: `local-${Date.now()}`,
      name: form.name.trim(),
      location: form.location.trim() || 'Thirukazhukundram',
      projectType: form.projectType,
      packageUsed: form.packageUsed,
      rating: Number(form.rating) || 5,
      date: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      quote: form.quote.trim(),
      localDraft: true,
    };

    const next = [entry, ...localReviews];
    setLocalReviews(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
    setForm({ name: '', location: '', projectType: '2 BHK Residence', packageUsed: 'Premium Plus', rating: 5, quote: '' });
    setShowForm(false);
    setNotice('Thank you! Your review has been added below (click the card to read full details).');
  };

  return (
    <section className="section" id="reviews">
      <div className="container">
        <div className="reviews-head">
          <SectionHeading
            eyebrow="Customer reviews"
            title="Feedback from homeowners."
            lede="Real experiences from clients who worked with S.M Engineering & Construction. Click any review card to view project details."
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setShowForm((v) => !v);
              setNotice('');
            }}
          >
            {showForm ? 'Close review form' : 'Write a review'}
          </button>
        </div>

        {notice && (
          <p className="form-status success" role="status" style={{ marginTop: '1rem' }}>
            {notice}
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
              <button type="submit" className="btn btn-primary">Post review</button>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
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
