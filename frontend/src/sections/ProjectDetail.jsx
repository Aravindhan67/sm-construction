import SectionHeading from '../components/SectionHeading.jsx';
import BeforeAfterSlider from '../components/BeforeAfterSlider.jsx';
import { Link } from '../hooks/useRouter.js';
import { projectStyles } from '../data/galleryData.js';
import { designDecisions } from '../data/guideData.js';

export default function ProjectDetail({ styleId }) {
  const item = projectStyles.find((s) => s.id === styleId) || projectStyles[0];
  const others = projectStyles.filter((s) => s.id !== item.id);

  return (
    <section className="section" id="project-detail">
      <div className="container">
        <Link className="back-link" to="/gallery">
          ← Back to all project styles
        </Link>

        <div className="detail-hero">
          <div className="detail-media">
            <img src={item.img} alt={item.alt} />
          </div>
          <div className="detail-info">
            <span className="index-label">{item.tag}</span>
            <h1>{item.title}</h1>
            <p className="detail-overview">{item.overview}</p>

            <dl className="detail-meta">
              <div>
                <dt>Best suited for</dt>
                <dd>{item.idealFor}</dd>
              </div>
              <div>
                <dt>Package fit</dt>
                <dd>{item.recommendedTiers}</dd>
              </div>
              <div>
                <dt>Typical plots</dt>
                <dd>{item.typicalPlots}</dd>
              </div>
            </dl>

            <div className="inline-actions">
              <Link className="btn btn-primary" to="/calculator">
                Estimate cost
              </Link>
              <Link className="btn btn-outline" to="/contact">
                Enquire about this style
              </Link>
            </div>
          </div>
        </div>

        {item.beforeImg && (
          <div className="sub-block">
            <SectionHeading
              eyebrow="Before & after"
              title={`See the transformation: ${item.title}.`}
              lede="Drag the slider left or right to compare the starting stage with the finished result."
            />
            <BeforeAfterSlider
              beforeImg={item.beforeImg}
              beforeAlt={item.beforeAlt}
              beforeLabel={item.beforeLabel}
              afterImg={item.img}
              afterAlt={item.alt}
              afterLabel={item.afterLabel}
              caption={item.compareNote}
            />
            <p className="ba-disclaimer">
              Illustrative stage comparison showing typical transformation from starting structure to finished elevation.
            </p>
          </div>
        )}

        <div className="sub-block">
          <SectionHeading
            eyebrow="Scope breakdown"
            title="Key scope included."
            lede="Core planning and execution details typically covered for this project style."
          />
          <div className="values-grid">
            {item.scope.map((line, i) => (
              <div key={line} className="value-card">
                <span className="index-label">0{i + 1}</span>
                <p style={{ color: 'var(--ink)', fontWeight: 500, margin: 0 }}>{line}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Design guide"
            title="Details worth deciding early."
          />
          <div className="values-grid">
            {designDecisions.map((d, i) => (
              <div key={d.title} className="value-card">
                <span className="index-label">0{i + 1}</span>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Explore more"
            title="Other project styles."
          />
          <div className="card-grid">
            {others.map((other) => (
              <Link key={other.id} to={`/gallery/${other.id}`} className="gallery-card gallery-card-link">
                <div className="gallery-media">
                  <img src={other.img} alt={other.alt} loading="lazy" />
                </div>
                <div className="gallery-body">
                  <span className="index-label">{other.tag}</span>
                  <h3>{other.title}</h3>
                  <p>{other.text}</p>
                  <span className="card-action-link">View full page →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
