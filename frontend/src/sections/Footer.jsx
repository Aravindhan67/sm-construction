import Logo from '../components/Logo.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { Link } from '../hooks/useRouter.js';
import { indianNumber } from '../utils/format.js';

export default function Footer() {
  const { client, packages, services } = useSiteContent();
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p className="footer-tagline" lang="ta">{client.taglineTamil}</p>
          <p className="footer-english">{client.taglineEnglish}</p>
        </div>
        <div>
          <h3>Services</h3>
          <ul>
            {services.map((s) => <li key={s.title}><Link to="/services">{s.title}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3>Packages</h3>
          <ul>
            {packages.map((p) => (
              <li key={p.id}><Link to="/packages">{p.name} — ₹{indianNumber.format(p.price)}/sq.ft</Link></li>
            ))}
            <li><Link to="/reviews">Customer Reviews</Link></li>
          </ul>
        </div>
        <div>
          <h3>Contact</h3>
          <p>
            {client.proprietor}, {client.qualification}<br />
            <a href={`tel:${client.phoneHref}`}>{client.phones[0]}</a><br />
            <a href="tel:+919444504297">{client.phones[1]}</a><br />
            <a href={`mailto:${client.email}`}>{client.email}</a><br />
            <a href={client.mapUrl} target="_blank" rel="noreferrer">{client.address}</a><br />
            <a href={client.mapUrl} target="_blank" rel="noreferrer" className="footer-map-link">
              View on Google Maps →
            </a>
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {client.name}. All rights reserved.</span>
        <span>
          {client.alsoKnownAs} · {client.area} ·{' '}
          <Link to="/admin">Admin</Link>
        </span>
      </div>
    </footer>
  );
}
