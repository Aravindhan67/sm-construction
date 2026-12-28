import { useEffect, useState } from 'react';
import Logo from '../components/Logo.jsx';
import { Link } from '../hooks/useRouter.js';
import { client } from '../data/siteData.js';

const navLinks = [
  ['Home', '/'],
  ['About', '/about'],
  ['Services', '/services'],
  ['Packages', '/packages'],
  ['Calculator', '/calculator'],
  ['Process', '/process'],
  ['Gallery', '/gallery'],
  ['Contact', '/contact'],
];

export default function Header({ currentPath, scrolled }) {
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
        <div id="primary-nav-links" className={`nav-links ${open ? 'open' : ''}`}>
          {navLinks.map(([label, to]) => {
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
                {label}
              </Link>
            );
          })}
          <a className="btn btn-small btn-primary" href={`tel:${client.phoneHref}`}>
            Call {client.phones[0]}
          </a>
        </div>
      </nav>
    </header>
  );
}
