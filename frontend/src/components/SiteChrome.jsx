import { useSiteContent } from '../context/SiteContentContext.jsx';
import { Link } from '../hooks/useRouter.js';
import { whatsappLink } from '../utils/format.js';

/**
 * Quiet floating WhatsApp shortcut on desktop and clean quick-contact bar on mobile.
 * Uses crisp hairline SVG icons instead of emojis.
 */
export default function SiteChrome() {
  const { client } = useSiteContent();
  return (
    <>
      <a
        className="whatsapp-float"
        href={whatsappLink('Vanakkam! I want to enquire about building a house.', client.whatsapp)}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
          <path d="M12 2a10 10 0 0 0-8.66 15l-1.2 4.38a.6.6 0 0 0 .73.74L7.26 20.9A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.08-1.12l-.3-.18-2.62.69.7-2.55-.19-.31A8 8 0 1 1 12 20Zm4.4-5.97c-.24-.12-1.42-.7-1.64-.78s-.38-.12-.54.12-.62.78-.76.94-.28.18-.52.06a6.56 6.56 0 0 1-1.93-1.19 7.2 7.2 0 0 1-1.33-1.66c-.14-.24 0-.37.1-.49s.24-.28.36-.42a1.6 1.6 0 0 0 .24-.4.45.45 0 0 0-.02-.42c-.06-.12-.54-1.3-.74-1.78s-.4-.4-.54-.4h-.46a.9.9 0 0 0-.64.3 2.68 2.68 0 0 0-.84 2 4.66 4.66 0 0 0 .98 2.48 10.65 10.65 0 0 0 4.08 3.6c.57.25 1.02.4 1.37.51a3.3 3.3 0 0 0 1.52.1 2.48 2.48 0 0 0 1.63-1.15 2 2 0 0 0 .14-1.15c-.06-.1-.22-.16-.46-.28Z" />
        </svg>
        <span>WhatsApp</span>
      </a>

      <nav className="mobile-bar" aria-label="Quick contact">
        <a href={`tel:${client.phoneHref}`} className="mobile-bar-item">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />
          </svg>
          <span>Call</span>
        </a>
        <a
          href={whatsappLink('Vanakkam! I want to enquire about building a house.', client.whatsapp)}
          target="_blank"
          rel="noreferrer"
          className="mobile-bar-item mobile-bar-wa"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor">
            <path d="M12 2a10 10 0 0 0-8.66 15l-1.2 4.38a.6.6 0 0 0 .73.74L7.26 20.9A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.08-1.12l-.3-.18-2.62.69.7-2.55-.19-.31A8 8 0 1 1 12 20Z" />
          </svg>
          <span>WhatsApp</span>
        </a>
        <Link to="/contact" className="mobile-bar-item mobile-bar-enquire">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
          </svg>
          <span>Enquire</span>
        </Link>
      </nav>
    </>
  );
}
