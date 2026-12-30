import { useState } from 'react';
import SectionHeading from '../components/SectionHeading.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import {
  areaMeasurementNotes,
  bookingNotes,
  indicativeMaterials,
  packageComparison,
  separateAddOns,
} from '../data/guideData.js';
import { indianNumber } from '../utils/format.js';

const hasDifferences = (row) => {
  const vals = [row.standard, row.premium, row.plus, row.luxury];
  return new Set(vals).size > 1;
};

export default function Packages({ onSelect }) {
  const { packages } = useSiteContent();
  const [highlightDiff, setHighlightDiff] = useState(false);

  return (
    <section className="section" id="packages">
      <div className="container">
        <SectionHeading
          eyebrow="Construction packages"
          title="Clear rates per square foot."
          lede="Four specification tiers for residential construction. Exact material brands and final scope are confirmed in writing before work begins."
        />
        <div className="package-grid">
          {packages.map((pkg) => (
            <article key={pkg.id} className={`package-card ${pkg.popular ? 'popular' : ''}`}>
              <div className="package-head">
                <h3>{pkg.name}</h3>
                {(pkg.badge || pkg.popular) && (
                  <span className="tier-badge">{pkg.badge || 'Most popular'}</span>
                )}
              </div>
              {pkg.originalPrice && (
                <div className="package-price-meta">
                  <span className="package-old-price">₹{indianNumber.format(pkg.originalPrice)} / sqft</span>
                  {pkg.saveLabel && <span className="package-save-pill">{pkg.saveLabel}</span>}
                </div>
              )}
              <p className="package-price">
                ₹{indianNumber.format(pkg.price)}
                <small>/sq.ft</small>
              </p>
              <p className="package-blurb">{pkg.blurb}</p>
              <ul>
                {pkg.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
              {Array.isArray(pkg.brands) && pkg.brands.length > 0 && (
                <div className="package-brands" aria-label="Reference brands">
                  {pkg.brands.map((b) => (
                    <span key={b} className="brand-chip">{b}</span>
                  ))}
                </div>
              )}
              <button
                type="button"
                className={`btn ${pkg.popular ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => onSelect(pkg.id)}
              >
                Estimate with {pkg.name}
              </button>
            </article>
          ))}
        </div>

        <div className="sub-block">
          <div className="compare-head">
            <SectionHeading
              eyebrow="Specifications"
              title="Side-by-side package comparison."
            />
            <button
              type="button"
              role="switch"
              aria-checked={highlightDiff}
              className={`diff-toggle ${highlightDiff ? 'is-on' : ''}`}
              onClick={() => setHighlightDiff((v) => !v)}
            >
              <span className="diff-toggle-track" aria-hidden="true">
                <span className="diff-toggle-thumb" />
              </span>
              <span className="diff-toggle-label">Highlight differences</span>
            </button>
          </div>
          <div className="compare-table-wrap">
            <table className={`compare-table ${highlightDiff ? 'is-highlighting' : ''}`}>
              <thead>
                <tr>
                  <th>Scope item</th>
                  {packages.map((p) => (
                    <th key={p.id} className={p.popular ? 'col-pop-head' : ''}>
                      <span className="th-name">{p.name}</span>
                      <span className="th-rate">₹{indianNumber.format(p.price)} / sq.ft</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {packageComparison.map((row) => {
                  const differs = hasDifferences(row);
                  return (
                    <tr key={row.label} className={highlightDiff ? (differs ? 'row-diff' : 'row-same') : ''}>
                      <td>{row.label}</td>
                      <td className="col-std">{row.standard}</td>
                      <td className="col-prem">{row.premium}</td>
                      <td className="col-pop">{row.plus}</td>
                      <td className="col-lux">{row.luxury}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <ul className="notes-list">
            {bookingNotes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Area calculation"
            title="How package sq.ft is measured."
            lede="Knowing which spaces count as built-up area avoids confusion when comparing quotes."
          />
          <div className="values-grid">
            {areaMeasurementNotes.map((note, i) => (
              <div key={note.title} className="value-card">
                <span className="index-label">0{i + 1}</span>
                <h3>{note.title}</h3>
                <p>{note.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Material standards"
            title="Core materials reference guide."
            lede="Typical residential reference grades — exact product brands and specifications are signed off in writing before construction starts."
          />
          <div className="values-grid">
            {indicativeMaterials.map((m, i) => (
              <div key={m.item} className="value-card">
                <span className="index-label">0{i + 1}</span>
                <h3>{m.item}</h3>
                <p>{m.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Excluded from base rate"
            title="Site-specific items quoted separately."
            lede="Kept separate so the per sq.ft house rate remains transparent regardless of plot shape or water storage capacity."
          />
          <div className="values-grid">
            {separateAddOns.map((item, i) => (
              <div key={item.title} className="value-card">
                <span className="index-label">0{i + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
