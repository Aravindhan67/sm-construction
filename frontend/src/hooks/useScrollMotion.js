import { useEffect, useState } from 'react';

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(REDUCED_QUERY).matches;
}

export function isFinePointer() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);

  useEffect(() => {
    const mq = window.matchMedia(REDUCED_QUERY);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Updates a fixed top progress bar element's scaleX via rAF without triggering React re-renders.
 * Also reports whether the user has scrolled past `showTopOffset` for the back-to-top button
 * and whether the sticky header should show its elevated scrolled style.
 */
export function useScrollUI(progressBarRef, showTopOffset = 420) {
  const [scrolled, setScrolled] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
      setScrolled(y > 24);
      setShowBackToTop(y > showTopOffset);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [progressBarRef, showTopOffset]);

  return { scrolled, showBackToTop };
}

/**
 * Scrollspy: tracks which section ID is currently closest to the upper-middle of the viewport.
 */
export function useActiveSection(sectionIds) {
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top - 120) - Math.abs(b.boundingClientRect.top - 120));
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-18% 0px -58% 0px',
        threshold: [0, 0.25, 0.5],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sectionIds]);

  return activeId;
}

/**
 * Sets CSS custom property `--hero-scroll` (px scrolled within the hero, clamped)
 * on the hero element for smooth, GPU-composited layered parallax.
 * Automatically disabled for reduced-motion and touch/coarse-pointer devices.
 */
export function useHeroParallax(heroRef) {
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return undefined;
    if (prefersReducedMotion() || !isFinePointer()) {
      el.style.setProperty('--hero-scroll', '0');
      return undefined;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY || 0;
      const max = Math.max(el.offsetHeight, 600);
      const clamped = Math.min(y, max);
      el.style.setProperty('--hero-scroll', `${clamped}`);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [heroRef]);
}

/**
 * Tracks a section's scroll progress through the viewport (0..1) and returns
 * the number of active steps out of `stepCount` for timeline animations.
 */
export function useTimelineProgress(containerRef, stepCount) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    if (prefersReducedMotion()) {
      setProgress(1);
      return undefined;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.85;
      const end = vh * 0.25;
      const raw = (start - rect.top) / (start - end + rect.height * 0.45);
      const clamped = Math.min(1, Math.max(0, raw));
      setProgress(clamped);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [containerRef, stepCount]);

  const activeStep = progress <= 0.04 ? -1 : Math.min(stepCount - 1, Math.floor(progress * stepCount));
  return { progress, activeStep };
}

/**
 * Subtle scroll-linked parallax offset (-1..1) applied via `--parallax-y` on gallery frames.
 */
export function useFrameParallax(ref, strength = 18) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion() || !isFinePointer()) {
      el.style.setProperty('--parallax-y', '0px');
      return undefined;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const center = rect.top + rect.height / 2;
      const normalized = Math.max(-1, Math.min(1, (center - vh / 2) / (vh * 0.75)));
      el.style.setProperty('--parallax-y', `${(normalized * strength).toFixed(1)}px`);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [ref, strength]);
}
