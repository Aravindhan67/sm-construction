import SectionHeading from '../components/SectionHeading.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { Link } from '../hooks/useRouter.js';

export default function HomeOverview() {
  const { client } = useSiteContent();
  return (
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
  );
}
