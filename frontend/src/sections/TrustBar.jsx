import { useSiteContent } from '../context/SiteContentContext.jsx';

export default function TrustBar() {
  const { trustPoints } = useSiteContent();
  return (
    <section className="section trust" id="trust">
      <div className="container trust-grid">
        {trustPoints.map((point, i) => (
          <div key={point.title} className="trust-card">
            <span className="index-label">0{i + 1}</span>
            <h3>{point.title}</h3>
            <p>{point.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
