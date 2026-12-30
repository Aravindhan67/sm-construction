import { lazy, Suspense } from 'react';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { Link } from '../hooks/useRouter.js';
import { indianNumber } from '../utils/format.js';

// Lazy-loaded so Three.js doesn't block first paint of the page.
const House3D = lazy(() => import('../components/House3D.jsx'));

export default function Hero() {
  const { client, packages } = useSiteContent();
  const { t } = useLang();
  const startPrice = packages.length ? Math.min(...packages.map((p) => Number(p.price) || 0)) : 1999;
  return (
    <section className="hero" id="top">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">{client.area} · {t.heroEyebrowSuffix}</p>
          <h1>{t.heroTitle(client.area)}</h1>
          <p className="tamil-tagline" lang="ta">{client.taglineTamil}</p>
          <p className="hero-lede">
            {t.heroBody(client.name)}{' '}
            <strong>₹{indianNumber.format(startPrice)}/sq.ft</strong>.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href={`tel:${client.phoneHref}`}>
              {t.callPrefix} {client.phones[0]}
            </a>
            <Link className="btn btn-outline" to="/calculator">
              {t.estimateCta}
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
          <span className="hero-3d-hint">{t.dragHint}</span>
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
