import { useEffect, useState } from 'react';
import SectionHeading from '../components/SectionHeading.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { afterEnquirySteps, faqs } from '../data/guideData.js';
import { indianNumber, whatsappLink } from '../utils/format.js';

function EnquiryForm({ packageId }) {
  const { client, packages, services } = useSiteContent();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    service: 'Construction',
    package: packageId,
    plotSize: '',
    message: '',
  });
  const [status, setStatus] = useState({ state: 'idle', text: '' });

  // Keep selected package synced when user clicks "Estimate with ..."
  useEffect(() => {
    setForm((f) => ({ ...f, package: packageId }));
  }, [packageId]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const fallbackText = () =>
    `Vanakkam! I'm ${form.name || '—'}. I want to enquire about ${form.service}` +
    `${form.package ? ` (${packages.find((p) => p.id === form.package)?.name || form.package} package)` : ''}` +
    `${form.plotSize ? `, plot/area: ${form.plotSize}` : ''}. ${form.message || ''}`.trim();

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setStatus({ state: 'error', text: 'Please enter your name.' });
      return;
    }
    if (!/^[+\d][\d\s-]{7,14}$/.test(form.phone.trim())) {
      setStatus({ state: 'error', text: 'Please enter a valid phone number.' });
      return;
    }
    setStatus({ state: 'sending', text: 'Sending your enquiry…' });
    try {
      const base = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${base}/api/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not send right now.');
      setStatus({
        state: 'success',
        text: 'Thank you. Your enquiry has been received and we will call you back.',
      });
      setForm({ name: '', phone: '', service: 'Construction', package: packageId, plotSize: '', message: '' });
    } catch (err) {
      setStatus({
        state: 'error',
        text: `${err.message} You can send it on WhatsApp instead and we will reply there.`,
      });
    }
  };

  return (
    <form className="enquiry-form" onSubmit={submit} noValidate>
      <div className="form-row">
        <label>
          Full name *
          <input value={form.name} onChange={update('name')} placeholder="Your name" autoComplete="name" required />
        </label>
        <label>
          Phone / WhatsApp *
          <input value={form.phone} onChange={update('phone')} placeholder="98XXXXXXXX" autoComplete="tel" required />
        </label>
      </div>
      <div className="form-row">
        <label>
          Service needed
          <select value={form.service} onChange={update('service')}>
            {services.map((s) => <option key={s.title} value={s.title}>{s.title}</option>)}
            <option value="Other">Other</option>
          </select>
        </label>
        <label>
          Package interest
          <select value={form.package} onChange={update('package')}>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>{p.name} — ₹{indianNumber.format(p.price)}/sq.ft</option>
            ))}
            <option value="">Not sure yet</option>
          </select>
        </label>
      </div>
      <label>
        Plot size / built-up area
        <input value={form.plotSize} onChange={update('plotSize')} placeholder="e.g. 30×50 plot, G+1, ~1,400 sq.ft" />
      </label>
      <label>
        Project details
        <textarea
          rows="4"
          value={form.message}
          onChange={update('message')}
          placeholder="Location, number of floors, preferred start timeline…"
        />
      </label>
      {status.text && (
        <p className={`form-status ${status.state}`} role={status.state === 'error' ? 'alert' : 'status'}>
          {status.text}
        </p>
      )}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={status.state === 'sending'}>
          {status.state === 'sending' ? 'Sending…' : 'Send enquiry'}
        </button>
        <a className="btn btn-outline" href={whatsappLink(fallbackText(), client.whatsapp)} target="_blank" rel="noreferrer">
          Send via WhatsApp
        </a>
      </div>
    </form>
  );
}

export default function Enquiry({ packageId }) {
  const { client } = useSiteContent();
  return (
    <section className="section" id="contact">
      <div className="container">
        <div className="contact-grid">
          <div>
            <SectionHeading
              eyebrow="Contact"
              title="Discuss your plot and requirements."
              lede="Submit the form for a callback, or reach us directly by phone or WhatsApp."
            />
            <dl className="contact-list">
              <div>
                <dt>Call / WhatsApp</dt>
                <dd>
                  <a href={`tel:${client.phoneHref}`}>{client.phones[0]}</a>
                  {' · '}
                  <a href="tel:+919444504297">{client.phones[1]}</a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd><a href={`mailto:${client.email}`}>{client.email}</a></dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>
                  <a href={client.mapUrl} target="_blank" rel="noreferrer">
                    {client.address}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Website</dt>
                <dd>{client.website}</dd>
              </div>
            </dl>
          </div>
          <EnquiryForm packageId={packageId} />
        </div>

        <div className="sub-block">
          <div className="map-head">
            <SectionHeading
              eyebrow="Find us"
              title={`Visit our office in ${client.area}.`}
              lede={client.address}
            />
            <a
              className="btn btn-primary"
              href={client.mapUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open in Google Maps
            </a>
          </div>
          <div className="map-frame">
            <iframe
              title={`${client.name} office location map`}
              src={client.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Next steps"
            title="What happens after you enquire."
          />
          <div className="stages-grid">
            {afterEnquirySteps.map((s) => (
              <div key={s.step} className="value-card">
                <span className="index-label">Step {s.step}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="FAQ"
            title="Common questions."
          />
          <div className="faq-list">
            {faqs.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
