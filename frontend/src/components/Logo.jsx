import { useSiteContent } from '../context/SiteContentContext.jsx';
import { Link } from '../hooks/useRouter.js';

export default function Logo() {
  const { client } = useSiteContent();
  return (
    <Link className="logo" to="/" aria-label={`${client.name} — home`}>
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 64 40" width="44" height="28">
          <path d="M4 26 L32 6 L60 26" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M14 26 L32 13 L50 26" fill="none" stroke="rgba(255,255,255,0.72)" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="24" y="26" width="16" height="9" rx="1.5" fill="currentColor" />
        </svg>
      </span>
      <span className="logo-text">
        <strong>SM</strong>
        <small>Engineering &amp; Construction</small>
      </span>
    </Link>
  );
}
