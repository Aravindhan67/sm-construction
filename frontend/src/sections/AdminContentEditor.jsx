/**
 * Modular CMS editors used inside AdminPanel to live-update every section
 * of the SM Construction website (Business Info, Packages, Services, Process,
 * Trust Points, Gallery styles, and Verified Customer Reviews).
 */

const linesToArray = (text) =>
  String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

const arrayToLines = (arr) => (Array.isArray(arr) ? arr.join('\n') : '');

const slugify = (text, fallback) =>
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || fallback;

export function BusinessEditor({ draft, setDraft }) {
  const update = (field) => (e) =>
    setDraft((prev) => ({
      ...prev,
      client: { ...prev.client, [field]: e.target.value },
    }));

  const updatePhones = (e) => {
    const phones = e.target.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setDraft((prev) => ({
      ...prev,
      client: { ...prev.client, phones },
    }));
  };

  const c = draft.client || {};
  return (
    <div className="cms-card">
      <h3>Business &amp; contact details</h3>
      <div className="form-row">
        <label>
          Business name
          <input value={c.name || ''} onChange={update('name')} />
        </label>
        <label>
          Also known as
          <input value={c.alsoKnownAs || ''} onChange={update('alsoKnownAs')} />
        </label>
      </div>
      <div className="form-row">
        <label>
          Proprietor name
          <input value={c.proprietor || ''} onChange={update('proprietor')} />
        </label>
        <label>
          Qualification
          <input value={c.qualification || ''} onChange={update('qualification')} />
        </label>
      </div>
      <div className="form-row">
        <label>
          Tamil tagline
          <input value={c.taglineTamil || ''} onChange={update('taglineTamil')} />
        </label>
        <label>
          English tagline
          <input value={c.taglineEnglish || ''} onChange={update('taglineEnglish')} />
        </label>
      </div>
      <div className="form-row">
        <label>
          Display phones (comma separated)
          <input value={(c.phones || []).join(', ')} onChange={updatePhones} />
        </label>
        <label>
          Primary call number (e.g. +919842535297)
          <input value={c.phoneHref || ''} onChange={update('phoneHref')} />
        </label>
      </div>
      <div className="form-row">
        <label>
          WhatsApp number (digits, e.g. 919842535297)
          <input value={c.whatsapp || ''} onChange={update('whatsapp')} />
        </label>
        <label>
          Area / Town
          <input value={c.area || ''} onChange={update('area')} />
        </label>
      </div>
      <div className="form-row">
        <label>
          Email
          <input value={c.email || ''} onChange={update('email')} />
        </label>
        <label>
          Website
          <input value={c.website || ''} onChange={update('website')} />
        </label>
      </div>
      <label>
        Full address
        <input value={c.address || ''} onChange={update('address')} />
      </label>
      <label>
        Google Maps link URL
        <input value={c.mapUrl || ''} onChange={update('mapUrl')} />
      </label>
      <label>
        Google Maps embed iframe URL
        <input value={c.mapEmbedUrl || ''} onChange={update('mapEmbedUrl')} />
      </label>
    </div>
  );
}

export function PackagesEditor({ draft, setDraft }) {
  const list = draft.packages || [];

  const updateItem = (idx, patch) => {
    setDraft((prev) => ({
      ...prev,
      packages: prev.packages.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    }));
  };

  const addItem = () => {
    setDraft((prev) => ({
      ...prev,
      packages: [
        ...prev.packages,
        {
          id: `pkg-${Date.now()}`,
          name: 'New Package',
          price: 2000,
          popular: false,
          blurb: 'Short description for this package.',
          features: ['Feature 1', 'Feature 2'],
        },
      ],
    }));
  };

  const removeItem = (idx) => {
    if (list.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      packages: prev.packages.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="cms-stack">
      {list.map((pkg, idx) => (
        <div key={pkg.id || idx} className="cms-card">
          <div className="cms-card-head">
            <h3>{pkg.name || `Package ${idx + 1}`}</h3>
            <div className="cms-card-head-actions">
              <label className="cms-check">
                <input
                  type="checkbox"
                  checked={Boolean(pkg.popular)}
                  onChange={(e) => updateItem(idx, { popular: e.target.checked })}
                />
                Most selected
              </label>
              {list.length > 1 && (
                <button type="button" className="btn-delete" onClick={() => removeItem(idx)}>
                  Remove
                </button>
              )}
            </div>
          </div>
          <div className="form-row">
            <label>
              Package name
              <input
                value={pkg.name || ''}
                onChange={(e) => updateItem(idx, { name: e.target.value })}
              />
            </label>
            <label>
              Price per sq.ft (₹)
              <input
                type="number"
                min="0"
                value={pkg.price ?? 0}
                onChange={(e) => updateItem(idx, { price: Number(e.target.value) || 0 })}
              />
            </label>
          </div>
          <label>
            Short description
            <input
              value={pkg.blurb || ''}
              onChange={(e) => updateItem(idx, { blurb: e.target.value })}
            />
          </label>
          <label>
            Features (one per line)
            <textarea
              rows="4"
              value={arrayToLines(pkg.features)}
              onChange={(e) => updateItem(idx, { features: linesToArray(e.target.value) })}
            />
          </label>
        </div>
      ))}
      <button type="button" className="btn btn-outline" onClick={addItem}>
        + Add package
      </button>
    </div>
  );
}

export function SimpleListEditor({ field, title, itemLabel, draft, setDraft, withIcon = false }) {
  const list = draft[field] || [];

  const updateItem = (idx, patch) => {
    setDraft((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const addItem = () => {
    setDraft((prev) => ({
      ...prev,
      [field]: [
        ...prev[field],
        withIcon
          ? { icon: '⌂', title: `New ${itemLabel}`, text: '' }
          : { title: `New ${itemLabel}`, text: '' },
      ],
    }));
  };

  const removeItem = (idx) => {
    if (list.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="cms-stack">
      <h3 className="cms-group-title">{title}</h3>
      {list.map((item, idx) => (
        <div key={idx} className="cms-card">
          <div className="cms-card-head">
            <h3>{itemLabel} {idx + 1}</h3>
            {list.length > 1 && (
              <button type="button" className="btn-delete" onClick={() => removeItem(idx)}>
                Remove
              </button>
            )}
          </div>
          <label>
            Title
            <input
              value={item.title || ''}
              onChange={(e) => updateItem(idx, { title: e.target.value })}
            />
          </label>
          <label>
            Description
            <textarea
              rows="2"
              value={item.text || ''}
              onChange={(e) => updateItem(idx, { text: e.target.value })}
            />
          </label>
        </div>
      ))}
      <button type="button" className="btn btn-outline" onClick={addItem}>
        + Add {itemLabel.toLowerCase()}
      </button>
    </div>
  );
}

export function GalleryEditor({ draft, setDraft }) {
  const list = draft.gallery || [];

  const updateItem = (idx, patch) => {
    setDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g, i) => (i === idx ? { ...g, ...patch } : g)),
    }));
  };

  const addItem = () => {
    const id = `project-${Date.now()}`;
    setDraft((prev) => ({
      ...prev,
      gallery: [
        ...prev.gallery,
        {
          id,
          tag: 'Residential',
          title: 'New project style',
          text: 'Short card description.',
          img: '/images/sm-house.jpg',
          alt: 'Project image',
          overview: '',
          idealFor: '',
          recommendedTiers: '',
          typicalPlots: '',
          features: [],
          scope: [],
        },
      ],
    }));
  };

  const removeItem = (idx) => {
    if (list.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="cms-stack">
      {list.map((item, idx) => (
        <div key={item.id || idx} className="cms-card">
          <div className="cms-card-head">
            <h3>{item.title || `Style ${idx + 1}`}</h3>
            {list.length > 1 && (
              <button type="button" className="btn-delete" onClick={() => removeItem(idx)}>
                Remove
              </button>
            )}
          </div>
          <div className="form-row">
            <label>
              Category tag
              <input value={item.tag || ''} onChange={(e) => updateItem(idx, { tag: e.target.value })} />
            </label>
            <label>
              Title
              <input
                value={item.title || ''}
                onChange={(e) =>
                  updateItem(idx, {
                    title: e.target.value,
                    id: item.id || slugify(e.target.value, `style-${idx}`),
                  })
                }
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Image URL / path (e.g. /images/sm-house.jpg)
              <input value={item.img || ''} onChange={(e) => updateItem(idx, { img: e.target.value })} />
            </label>
            <label>
              Image alt text
              <input value={item.alt || ''} onChange={(e) => updateItem(idx, { alt: e.target.value })} />
            </label>
          </div>
          {item.img && (
            <div className="cms-img-preview">
              <img src={item.img} alt={item.alt || 'Preview'} loading="lazy" />
            </div>
          )}
          <label>
            Short card summary
            <input value={item.text || ''} onChange={(e) => updateItem(idx, { text: e.target.value })} />
          </label>
          <label>
            Full page overview
            <textarea
              rows="3"
              value={item.overview || ''}
              onChange={(e) => updateItem(idx, { overview: e.target.value })}
            />
          </label>
          <div className="form-row">
            <label>
              Best suited for
              <input value={item.idealFor || ''} onChange={(e) => updateItem(idx, { idealFor: e.target.value })} />
            </label>
            <label>
              Package fit
              <input
                value={item.recommendedTiers || ''}
                onChange={(e) => updateItem(idx, { recommendedTiers: e.target.value })}
              />
            </label>
          </div>
          <label>
            Typical plots
            <input
              value={item.typicalPlots || ''}
              onChange={(e) => updateItem(idx, { typicalPlots: e.target.value })}
            />
          </label>
          <div className="form-row">
            <label>
              Card features (one per line)
              <textarea
                rows="3"
                value={arrayToLines(item.features)}
                onChange={(e) => updateItem(idx, { features: linesToArray(e.target.value) })}
              />
            </label>
            <label>
              Full-page scope (one per line)
              <textarea
                rows="3"
                value={arrayToLines(item.scope)}
                onChange={(e) => updateItem(idx, { scope: linesToArray(e.target.value) })}
              />
            </label>
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-outline" onClick={addItem}>
        + Add project style
      </button>
    </div>
  );
}

export function ReviewsEditor({ draft, setDraft }) {
  const list = draft.reviews || [];

  const updateItem = (idx, patch) => {
    setDraft((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  };

  const addItem = () => {
    setDraft((prev) => ({
      ...prev,
      reviews: [
        {
          id: `rev-${Date.now()}`,
          name: '',
          location: draft.client?.area || 'Thirukazhukundram',
          projectType: '2 BHK Residence',
          packageUsed: draft.packages?.[0]?.name || 'Standard',
          rating: 5,
          date: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
          quote: '',
        },
        ...(prev.reviews || []),
      ],
    }));
  };

  const removeItem = (idx) => {
    setDraft((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="cms-stack">
      <div className="cms-card-head">
        <p style={{ margin: 0 }}>Publish verified homeowner reviews shown on Home and /reviews.</p>
        <button type="button" className="btn btn-outline btn-small" onClick={addItem}>
          + Add review
        </button>
      </div>
      {list.length === 0 ? (
        <div className="admin-empty">
          <h3>No published reviews yet</h3>
          <p>Click “+ Add review” to publish a verified customer review.</p>
        </div>
      ) : (
        list.map((rev, idx) => (
          <div key={rev.id || idx} className="cms-card">
            <div className="cms-card-head">
              <h3>{rev.name || `Review ${idx + 1}`}</h3>
              <button type="button" className="btn-delete" onClick={() => removeItem(idx)}>
                Remove
              </button>
            </div>
            <div className="form-row">
              <label>
                Client name
                <input value={rev.name || ''} onChange={(e) => updateItem(idx, { name: e.target.value })} />
              </label>
              <label>
                Location
                <input value={rev.location || ''} onChange={(e) => updateItem(idx, { location: e.target.value })} />
              </label>
            </div>
            <div className="form-row">
              <label>
                Project type
                <input
                  value={rev.projectType || ''}
                  onChange={(e) => updateItem(idx, { projectType: e.target.value })}
                />
              </label>
              <label>
                Package used
                <input
                  value={rev.packageUsed || ''}
                  onChange={(e) => updateItem(idx, { packageUsed: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                Rating (1–5)
                <select
                  value={rev.rating ?? 5}
                  onChange={(e) => updateItem(idx, { rating: Number(e.target.value) })}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} Stars</option>
                  ))}
                </select>
              </label>
              <label>
                Date label
                <input value={rev.date || ''} onChange={(e) => updateItem(idx, { date: e.target.value })} />
              </label>
            </div>
            <label>
              Review quote
              <textarea
                rows="3"
                value={rev.quote || ''}
                onChange={(e) => updateItem(idx, { quote: e.target.value })}
              />
            </label>
          </div>
        ))
      )}
    </div>
  );
}
