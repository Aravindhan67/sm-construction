import SectionHeading from '../components/SectionHeading.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { Link } from '../hooks/useRouter.js';
import { homeConfigurations, homeExploreCards } from '../data/guideData.js';
import { indianNumber } from '../utils/format.js';

export default function HomeOverview() {
  const { client } = useSiteContent();
  return (
    <>
      <section className="section section-alt">
        <div className="container home-story-grid">
          <div className="media-frame">
            <img
              src="/images/home-living.jpg"
              alt="Sunlit modern South Indian family living room with teak wood furniture"
              loading="lazy"
            />
          </div>
          <div>
            <SectionHeading
              eyebrow="Design philosophy"
              title="Planned for daylight, airflow and daily life."
              lede="A well-built house stays cool in summer, brings morning light into shared rooms, and balances Vasthu principles with practical family storage and privacy."
            />
            <div className="fact-row">
              <div>
                <span className="index-label">Location</span>
                <strong>{client.area}</strong>
              </div>
              <div>
                <span className="index-label">Lead</span>
                <strong>{client.proprietor}, {client.qualification}</strong>
              </div>
              <div>
                <span className="index-label">Project types</span>
                <strong>Residential &amp; Commercial</strong>
              </div>
            </div>
            <div className="inline-actions">
              <Link className="btn btn-primary" to="/gallery">
                View project styles
              </Link>
              <Link className="btn btn-outline" to="/contact">
                Book a consultation
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Common layouts"
            title="Popular home configurations."
            lede="Typical built-up area benchmarks to help you visualize plot fit before speaking with us."
          />
          <div className="values-grid">
            {homeConfigurations.map((cfg) => (
              <article key={cfg.type} className="value-card config-card">
                <span className="index-label">~{indianNumber.format(cfg.area)} sq.ft</span>
                <h3>{cfg.type}</h3>
                <p className="config-plot">{cfg.plot}</p>
                <p>{cfg.rooms}</p>
                <p className="config-fit">{cfg.fit}</p>
                <Link className="explore-link" to="/calculator">
                  Estimate {cfg.type} cost →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionHeading
            eyebrow="Site directory"
            title="Plan your build step by step."
            lede="Each topic has its own page so you can compare rates, review material specs, or estimate built-up costs directly."
          />
          <div className="explore-grid">
            {homeExploreCards.map((card, i) => (
              <Link key={card.to} className="explore-card" to={card.to}>
                <div className="explore-head">
                  <span className="index-label">0{i + 1}</span>
                  <span className="explore-tag">{card.tag}</span>
                </div>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                <span className="explore-link">Open {card.tag.toLowerCase()}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
