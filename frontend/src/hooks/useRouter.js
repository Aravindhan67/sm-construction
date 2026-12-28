import { createElement, useCallback, useEffect, useState } from 'react';

const normalizePath = (raw) => {
  if (!raw || raw === '/') return '/';
  const cleaned = raw.replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
};

const NAVIGATE_EVENT = 'sm:navigate';

export function navigateTo(to) {
  const next = normalizePath(to);
  if (window.location.pathname === next) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  window.history.pushState({}, '', next);
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
}

/**
 * Lightweight client-side History API router (zero dependencies).
 * Supports browser back/forward, direct URLs, and scrolls to top on page change.
 */
export function useRouter() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const sync = () => {
      setPath(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', sync);
    window.addEventListener(NAVIGATE_EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(NAVIGATE_EVENT, sync);
    };
  }, []);

  const navigate = useCallback((to) => {
    navigateTo(to);
  }, []);

  return { path, navigate };
}

/**
 * Internal SPA link that preserves standard browser behavior (Ctrl/Cmd-click, middle-click).
 */
export function Link({ to, onClick, children, ...rest }) {
  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    navigateTo(to);
  };

  return createElement('a', { href: to, onClick: handleClick, ...rest }, children);
}
