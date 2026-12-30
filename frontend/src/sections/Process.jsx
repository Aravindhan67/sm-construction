import SectionHeading from '../components/SectionHeading.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { homeownerChecklist, paymentMilestones, qualityCheckpoints } from '../data/guideData.js';

export default function Process() {
  const { processSteps } = useSiteContent();
  return (
    <section className="section" id="process">
      <div className="container">
        <SectionHeading
          eyebrow="How we work"
          title="Five steps from first call to handover."
          lede="A steady, transparent workflow so decisions stay clear at every stage of construction."
        />
        <ol className="process-grid">
          {processSteps.map((step, i) => (
            <li key={step.title} className="process-item">
              <span className="index-label">Step 0{i + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Quality control"
            title="Key site inspections at every major stage."
          />
          <div className="values-grid">
            {qualityCheckpoints.map((cp, i) => (
              <div key={cp.title} className="value-card">
                <span className="index-label">Check 0{i + 1}</span>
                <h3>{cp.title}</h3>
                <p>{cp.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Payment structure"
            title="Indicative stage-by-stage milestone guide."
            lede="Typical residential construction release schedule — the exact milestone terms are finalized mutually in writing before starting."
          />
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Typical share</th>
                  <th>Work completed</th>
                </tr>
              </thead>
              <tbody>
                {paymentMilestones.map((m) => (
                  <tr key={m.stage}>
                    <td>{m.stage}</td>
                    <td className="col-pop">{m.share}</td>
                    <td>{m.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Preparation"
            title="What to keep ready before we meet."
          />
          <div className="checklist-grid">
            {homeownerChecklist.map((item, i) => (
              <div key={item.title} className="checklist-card">
                <span className="index-label">0{i + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
