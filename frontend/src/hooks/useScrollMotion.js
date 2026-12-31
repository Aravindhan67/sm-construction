const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(REDUCED_QUERY).matches;
}
