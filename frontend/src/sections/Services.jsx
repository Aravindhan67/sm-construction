import SectionHeading from '../components/SectionHeading.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { Link } from '../hooks/useRouter.js';
import { residentialVsCommercial, serviceDeliverables, serviceStages } from '../data/guideData.js';

export default function Services() {
  const { services } = useSiteContent();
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
              {serviceDeliverables[service.title] && (
                <ul className="compact-list">
                  {serviceDeliverables[service.title].map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              )}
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

        <div className="sub-block">
          <SectionHeading
            eyebrow="Project comparison"
            title="Residential vs. commercial requirements."
            lede="How we adapt structure, layout and utilities depending on how the building will be used."
          />
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Aspect</th>
                  <th>Residential homes</th>
                  <th>Commercial buildings</th>
                </tr>
              </thead>
              <tbody>
                {residentialVsCommercial.map((row) => (
                  <tr key={row.aspect}>
                    <td>{row.aspect}</td>
                    <td>{row.residential}</td>
                    <td>{row.commercial}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="inline-actions">
            <Link className="btn btn-primary" to="/packages">Compare construction packages</Link>
            <Link className="btn btn-outline" to="/contact">Discuss your project</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
