import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../hooks/useScrollMotion.js';

const easeOutCubic = (t) => 1 - (1 - t) ** 3;

/**
 * Counts up from `from` (default 0) to `value` once scrolled into view.
 */
export function CountUp({ value, formatter, duration = 1100, start = 0 }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? value : start));
  const startedRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplay(value);
      return undefined;
    }

    const el = ref.current;
    if (!el) return undefined;

    let raf = 0;
    const run = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const t0 = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - t0) / duration);
        const eased = easeOutCubic(progress);
        setDisplay(Math.round(start + (value - start) * eased));
        if (progress < 1) {
          raf = requestAnimationFrame(tick);
        }
      };
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [value, duration, start]);

  return <span ref={ref}>{formatter ? formatter(display) : display}</span>;
}

/**
 * Smoothly animates between numeric values whenever `value` changes (used in Cost Calculator).
 */
export function AnimatedNumber({ value, formatter, duration = 420 }) {
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    if (prefersReducedMotion()) {
      currentRef.current = value;
      setDisplay(value);
      return undefined;
    }

    const from = currentRef.current;
    const to = value;
    if (from === to) return undefined;

    const t0 = performance.now();
    let raf = 0;

    const tick = (now) => {
      const progress = Math.min(1, (now - t0) / duration);
      const next = Math.round(from + (to - from) * easeOutCubic(progress));
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        currentRef.current = to;
        setDisplay(to);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <>{formatter ? formatter(display) : display}</>;
}
