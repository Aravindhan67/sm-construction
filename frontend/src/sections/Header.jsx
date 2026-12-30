import { useEffect, useState } from 'react';
import Logo from '../components/Logo.jsx';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { Link } from '../hooks/useRouter.js';

const navPaths = ['/', '/about', '/services', '/packages', '/calculator', '/process', '/gallery', '/contact'];

export default function Header({ currentPath, scrolled }) {
  const { client } = useSiteContent();
  const { lang, t, toggleLang } = useLang();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`nav-wrap ${scrolled ? 'is-scrolled' : ''}`}>
      <nav className="nav container" aria-label="Main">
        <Logo />
        <div className="nav-right-mobile">
          <button
            type="button"
            className="lang-toggle lang-toggle-mobile"
            onClick={toggleLang}
            aria-label={lang === 'en' ? 'Switch language to Tamil' : 'Switch language to English'}
          >
            {lang === 'en' ? 'தமிழ்' : 'EN'}
          </button>
          <button
            type="button"
            className={`nav-toggle ${open ? 'open' : ''}`}
            aria-expanded={open}
            aria-controls="primary-nav-links"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span /><span /><span />
          </button>
        </div>
        <div id="primary-nav-links" className={`nav-links ${open ? 'open' : ''}`}>
          {navPaths.map((to) => {
            const isActive = to === '/gallery'
              ? currentPath === '/gallery' || currentPath.startsWith('/gallery/')
              : currentPath === to;
            return (
              <Link
                key={to}
                to={to}
                className={isActive ? 'is-active' : ''}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {t.nav[to]}
              </Link>
            );
          })}
          <button
            type="button"
            className="lang-toggle lang-toggle-desktop"
            onClick={toggleLang}
            aria-label={lang === 'en' ? 'Switch language to Tamil' : 'Switch language to English'}
          >
            {lang === 'en' ? 'தமிழ்' : 'EN'}
          </button>
          <a className="btn btn-small btn-primary" href={`tel:${client.phoneHref}`}>
            {t.callPrefix} {client.phones[0]}
          </a>
        </div>
      </nav>
    </header>
  );
}
