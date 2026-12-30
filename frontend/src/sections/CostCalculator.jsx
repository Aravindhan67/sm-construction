import { useMemo, useState } from 'react';
import SectionHeading from '../components/SectionHeading.jsx';
import { AnimatedNumber } from '../components/AnimatedNumber.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import {
  addOnSizingNotes,
  areaPresets,
  costBreakdown,
  costFactors,
  separateAddOns,
} from '../data/guideData.js';
import { indianNumber, inr, whatsappLink } from '../utils/format.js';

export default function CostCalculator({ packageId, setPackageId }) {
  const { client, packages } = useSiteContent();
  const { t } = useLang();
  const [groundArea, setGroundArea] = useState(1200);
  const [upperArea, setUpperArea] = useState(0);
  const pkg = packages.find((p) => p.id === packageId) || packages[0];
  const upperRate = Math.round(pkg.price * 0.9);
  const totalArea = groundArea + upperArea;
  const estimate = useMemo(
    () => groundArea * pkg.price + upperArea * upperRate,
    [groundArea, upperArea, pkg.price, upperRate],
  );
  const rangePct = Math.min(100, Math.max(0, ((groundArea - 400) / (4000 - 400)) * 100));

  const applyPreset = (area) => {
    if (area >= 2000) {
      setGroundArea(Math.round(area / 2));
      setUpperArea(Math.round(area / 2));
    } else {
      setGroundArea(area);
      setUpperArea(0);
    }
  };

  return (
    <section className="section section-calc" id="calculator">
      <div className="container">
        <div className="calc-grid">
          <div>
            <SectionHeading
              eyebrow="Cost calculator"
              title="Estimate your construction budget."
              lede="Calculate single-floor or multi-storey (G+1 / G+2) homes. Upper floors use an indicative ~10% lower structural rate since foundation work is shared."
            />
            <div className="calc-controls">
              <div className="preset-row" role="group" aria-label="Common home size presets">
                {areaPresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className={`preset-chip ${totalArea === preset.area ? 'is-active' : ''}`}
                    onClick={() => applyPreset(preset.area)}
                  >
                    {preset.label} · {indianNumber.format(preset.area)} sq.ft
                  </button>
                ))}
              </div>

              <div className="calc-range-head">
                <label htmlFor="area-range">Ground floor area</label>
                <strong className="calc-range-value">
                  <AnimatedNumber value={groundArea} formatter={(n) => `${indianNumber.format(n)} sq.ft`} duration={240} />
                </strong>
              </div>
              <input
                id="area-range"
                type="range"
                min="400"
                max="4000"
                step="50"
                value={Math.min(4000, Math.max(400, groundArea))}
                style={{ '--range-pct': `${rangePct}%` }}
                onChange={(e) => setGroundArea(Number(e.target.value))}
              />
              <div className="calc-range-ticks" aria-hidden="true">
                <span>400 sq.ft</span>
                <span>2,200 sq.ft</span>
                <span>4,000 sq.ft</span>
              </div>

              <div className="calc-row">
                <label>
                  Ground floor (sq.ft)
                  <input
                    type="number"
                    min="100"
                    max="20000"
                    value={groundArea}
                    onChange={(e) => setGroundArea(Math.max(0, Number(e.target.value) || 0))}
                  />
                </label>
                <label>
                  Upper floor(s) (sq.ft)
                  <input
                    type="number"
                    min="0"
                    max="20000"
                    value={upperArea}
                    onChange={(e) => setUpperArea(Math.max(0, Number(e.target.value) || 0))}
                  />
                </label>
              </div>

              <label>
                Package
                <select value={packageId} onChange={(e) => setPackageId(e.target.value)}>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — ₹{indianNumber.format(p.price)}/sq.ft (upper ~₹{indianNumber.format(Math.round(p.price * 0.9))}/sq.ft)
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="calc-result" aria-live="polite">
            <span className="eyebrow">Planning estimate</span>
            <strong className="calc-result-amount">
              <AnimatedNumber value={estimate} formatter={(n) => inr.format(n)} duration={360} />
            </strong>
            <p className="calc-result-breakdown">
              {indianNumber.format(groundArea)} sq.ft × ₹{indianNumber.format(pkg.price)}
              {upperArea > 0 ? ` + ${indianNumber.format(upperArea)} sq.ft × ~₹${indianNumber.format(upperRate)}` : ''}
              {` (${pkg.name})`}
            </p>
            <a
              className="btn btn-primary"
              href={whatsappLink(
                `Vanakkam! I estimated ${indianNumber.format(groundArea)} sq.ft ground floor` +
                `${upperArea > 0 ? ` + ${indianNumber.format(upperArea)} sq.ft upper floor` : ''}` +
                ` with the ${pkg.name} package (≈ ${inr.format(estimate)}) on your website. Please share the exact quote details.`,
                client.whatsapp,
              )}
              target="_blank"
              rel="noreferrer"
            >
              {t.whatsappQuote}
            </a>
            <button
              type="button"
              className="btn btn-outline print-hide"
              style={{ marginTop: '0.6rem' }}
              onClick={() => window.print()}
            >
              {t.printEstimate}
            </button>
            <p className="print-only-meta">
              {client.name} · {client.phones[0]} · {client.address}
            </p>
            <small>Excludes land, approvals, EB connection, sump, septic tank and compound wall unless agreed in writing.</small>
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Compare all tiers"
            title="Same area across all four packages."
            lede={`Live comparison for ${indianNumber.format(groundArea)} sq.ft ground floor${upperArea > 0 ? ` + ${indianNumber.format(upperArea)} sq.ft upper floor` : ''}. Click any card to select that package.`}
          />
          <div className="values-grid">
            {packages.map((p) => {
              const pUpper = Math.round(p.price * 0.9);
              const total = groundArea * p.price + upperArea * pUpper;
              const isSelected = p.id === pkg.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`tier-compare-card ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setPackageId(p.id)}
                >
                  <span className="index-label">{p.name}{isSelected ? ' · Selected' : ''}</span>
                  <strong>{inr.format(total)}</strong>
                  <span>₹{indianNumber.format(p.price)}/sq.ft base</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Indicative split"
            title="Typical cost breakdown."
            lede="Approximate share across work heads for planning discussions."
          />
          <div className="breakdown-grid">
            {costBreakdown.map((item) => (
              <div key={item.label} className="breakdown-card">
                <div className="breakdown-head">
                  <strong>{item.label}</strong>
                  <span>{inr.format(Math.round((estimate * item.pct) / 100))}</span>
                </div>
                <div className="breakdown-bar" aria-hidden="true">
                  <span style={{ width: `${item.pct}%` }} />
                </div>
                <p>{item.pct}% — {item.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Site realities"
            title="Factors that affect your final quote."
          />
          <div className="values-grid">
            {costFactors.map((factor, i) => (
              <div key={factor.title} className="value-card">
                <span className="index-label">0{i + 1}</span>
                <h3>{factor.title}</h3>
                <p>{factor.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Add-ons planning"
            title="Items typically quoted separately."
          />
          <div className="values-grid">
            {separateAddOns.map((item, i) => (
              <div key={item.title} className="value-card">
                <span className="index-label">0{i + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                {addOnSizingNotes[i] && (
                  <p className="sizing-note">{addOnSizingNotes[i].note}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
