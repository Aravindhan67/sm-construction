import SectionHeading from '../components/SectionHeading.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { Link } from '../hooks/useRouter.js';
import { designDecisions } from '../data/guideData.js';

export default function Gallery() {
  const { gallery: projectStyles } = useSiteContent();
  return (
    <section className="section section-alt" id="gallery">
      <div className="container">
        <SectionHeading
          eyebrow="Project styles"
          title="Building types and design directions."
          lede="Select any card to open its dedicated full page with scope, plot fit and package guidance."
        />
        <div className="gallery-grid">
          {projectStyles.map((style) => (
            <Link
              key={style.id}
              to={`/gallery/${style.id}`}
              className="gallery-card gallery-card-link"
              aria-label={`View full details for ${style.title}`}
            >
              <div className="gallery-media">
                <img src={style.img} alt={style.alt} loading="lazy" />
              </div>
              <div className="gallery-body">
                <span className="index-label">{style.tag}</span>
                <h3>{style.title}</h3>
                <p>{style.text}</p>
                <ul className="compact-list">
                  {style.features.map((f) => <li key={f}>{f}</li>)}
                </ul>
                <span className="card-action-link">View full page →</span>
              </div>
            </Link>
          ))}
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Design guide"
            title="Key details worth deciding early."
            lede="Reviewing these four areas during the drawing stage improves comfort and prevents mid-build changes."
          />
          <div className="values-grid">
            {designDecisions.map((item, i) => (
              <div key={item.title} className="value-card">
                <span className="index-label">0{i + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
          <div className="inline-actions">
            <Link className="btn btn-primary" to="/contact">Discuss your design ideas</Link>
            <Link className="btn btn-outline" to="/calculator">Estimate project budget</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
