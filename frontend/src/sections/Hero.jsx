import { lazy, Suspense } from 'react';
import { Link } from '../hooks/useRouter.js';
import { client, packages } from '../data/siteData.js';
import { indianNumber } from '../utils/format.js';

// Lazy-loaded so Three.js doesn't block first paint of the page.
const House3D = lazy(() => import('../components/House3D.jsx'));

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">Thirukazhukundram · Residential &amp; Commercial</p>
          <h1>Residential &amp; commercial construction in Thirukazhukundram.</h1>
          <p className="tamil-tagline" lang="ta">{client.taglineTamil}</p>
          <p className="hero-lede">
            {client.name} handles architectural design, Vasthu planning and turnkey
            construction under one point of responsibility. Clear rates start at{' '}
            <strong>₹1,799/sq.ft</strong>.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href={`tel:${client.phoneHref}`}>
              Call {client.phones[0]}
            </a>
            <Link className="btn btn-outline" to="/calculator">
              Estimate home cost
            </Link>
          </div>
          <p className="hero-meta">
            Prop. {client.proprietor}, {client.qualification} · {client.alsoKnownAs}
          </p>
        </div>

        <div className="hero-3d">
          <div className="hero-3d-frame">
            <Suspense fallback={<div className="house3d house3d-loading" aria-hidden="true" />}>
              <House3D />
            </Suspense>
          </div>
          <span className="hero-3d-hint">Drag to rotate 360° · Scroll to zoom</span>
        </div>
      </div>

      <div className="container hero-strip-wrap">
        <div className="price-strip" aria-label="Construction packages">
          {packages.map((pkg) => (
            <Link key={pkg.id} to="/packages" className={`price-strip-item ${pkg.popular ? 'is-popular' : ''}`}>
              <span className="strip-label">{pkg.name}</span>
              <strong>₹{indianNumber.format(pkg.price)}<small>/sq.ft</small></strong>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
