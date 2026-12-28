import SectionHeading from '../components/SectionHeading.jsx';
import { processSteps } from '../data/siteData.js';
import { homeownerChecklist } from '../data/guideData.js';

export default function Process() {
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
