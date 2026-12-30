import SectionHeading from '../components/SectionHeading.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { Link } from '../hooks/useRouter.js';
import { climateTips, coreValues } from '../data/guideData.js';

export default function About() {
  const { client } = useSiteContent();
  return (
    <section className="section" id="about">
      <div className="container">
        <div className="about-grid">
          <div className="media-frame">
            <img
              src="/images/sm-house.jpg"
              alt="Modern two-storey home elevation built in the S.M Engineering & Construction style"
              loading="lazy"
            />
          </div>
          <div className="about-copy">
            <SectionHeading
              eyebrow="About us"
              title="One contractor accountable from plan to handover."
            />
            <p>
              {client.name} ({client.alsoKnownAs}) is led by <strong>{client.proprietor}, {client.qualification}</strong>,
              in {client.area}. We design and construct residential and commercial buildings
              according to Vasthu and client requirements.
            </p>
            <p>
              With architectural drafting, Vasthu planning, contracting and site supervision
              handled by one team, you speak directly with the person responsible for your site.
            </p>
            <ul className="plain-list">
              <li>Building contractor — residential &amp; commercial buildings</li>
              <li>Building architect &amp; Vasthu planner</li>
              <li>Building promoting &amp; building designing</li>
            </ul>
            <div className="inline-actions">
              <Link className="btn btn-primary" to="/contact">
                Contact {client.proprietor}
              </Link>
              <Link className="btn btn-outline" to="/packages">
                View packages
              </Link>
            </div>
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Practice snapshot"
            title="Key details at a glance."
          />
          <dl className="snapshot-grid">
            <div>
              <dt>Business name</dt>
              <dd>{client.name}</dd>
            </div>
            <div>
              <dt>Also known as</dt>
              <dd>{client.alsoKnownAs}</dd>
            </div>
            <div>
              <dt>Proprietor</dt>
              <dd>{client.proprietor}, {client.qualification}</dd>
            </div>
            <div>
              <dt>Base location</dt>
              <dd>{client.address}</dd>
            </div>
          </dl>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Working principles"
            title="How we approach every site."
          />
          <div className="values-grid">
            {coreValues.map((value, i) => (
              <div key={value.title} className="value-card">
                <span className="index-label">0{i + 1}</span>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Built for local conditions"
            title="Climate and plot factors we plan around."
            lede="Practical details that keep Tamil Nadu homes cooler, drier and structurally sound over decades."
          />
          <div className="values-grid">
            {climateTips.map((tip, i) => (
              <div key={tip.title} className="value-card">
                <span className="index-label">0{i + 1}</span>
                <h3>{tip.title}</h3>
                <p>{tip.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
