import SectionHeading from '../components/SectionHeading.jsx';
import { services } from '../data/siteData.js';
import { serviceStages } from '../data/guideData.js';

export default function Services() {
  return (
    <section className="section section-alt" id="services">
      <div className="container">
        <SectionHeading
          eyebrow="Services"
          title="Design, planning and construction under one roof."
          lede="Every stage of a residential or commercial project coordinated directly by one team."
        />
        <div className="card-grid">
          {services.map((service, i) => (
            <article key={service.title} className="service-card">
              <span className="index-label">0{i + 1}</span>
              <h3>{service.title}</h3>
              <p>{service.text}</p>
            </article>
          ))}
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Scope breakdown"
            title="What happens at each stage."
          />
          <div className="stages-grid">
            {serviceStages.map((stage, i) => (
              <div key={stage.title} className="stage-card">
                <span className="index-label">Stage 0{i + 1}</span>
                <h3>{stage.title}</h3>
                <ul>
                  {stage.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
