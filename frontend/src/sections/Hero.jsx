import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { Link } from '../hooks/useRouter.js';
import { indianNumber } from '../utils/format.js';

// Lazy-loaded so Three.js doesn't block first paint of the page.
const House3D = lazy(() => import('../components/House3D.jsx'));

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback || null;
    return this.props.children;
  }
}

const STAGES_PALETTE = [
  { p: 0.0, bg: [243, 234, 216], glow: [251, 246, 236], accent: [184, 107, 40], word: [152, 98, 44] },
  { p: 0.34, bg: [226, 235, 226], glow: [242, 247, 242], accent: [62, 107, 80], word: [52, 92, 66] },
  { p: 0.67, bg: [220, 234, 244], glow: [241, 247, 252], accent: [45, 104, 155], word: [36, 86, 128] },
  { p: 1.0, bg: [251, 241, 218], glow: [255, 250, 240], accent: [212, 93, 28], word: [188, 88, 24] },
];

const STAGE_CENTERS = [0.0, 0.36, 0.66, 0.96];
const STAGE_WINDOWS = [
  [0.0, 0.24],
  [0.24, 0.52],
  [0.52, 0.78],
  [0.78, 1.01],
];

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const lerpRGB = (a, b, t) => [
  Math.round(lerp(a[0], b[0], t)),
  Math.round(lerp(a[1], b[1], t)),
  Math.round(lerp(a[2], b[2], t)),
];

const samplePalette = (p) => {
  const t = clamp01(p);
  for (let i = 0; i < STAGES_PALETTE.length - 1; i += 1) {
    const a = STAGES_PALETTE[i];
    const b = STAGES_PALETTE[i + 1];
    if (t <= b.p) {
      const local = (t - a.p) / (b.p - a.p);
      return {
        bg: lerpRGB(a.bg, b.bg, local),
        glow: lerpRGB(a.glow, b.glow, local),
        accent: lerpRGB(a.accent, b.accent, local),
        word: lerpRGB(a.word, b.word, local),
      };
    }
  }
  const last = STAGES_PALETTE[STAGES_PALETTE.length - 1];
  return { bg: last.bg, glow: last.glow, accent: last.accent, word: last.word };
};

const getStageIndex = (p) => {
  if (p < 0.24) return 0;
  if (p < 0.52) return 1;
  if (p < 0.78) return 2;
  return 3;
};

const stageWeight = (idx, p) => {
  const [start, end] = STAGE_WINDOWS[idx];
  const fade = 0.085;
  if (idx === 0) {
    if (p <= end - fade) return 1;
    return clamp01((end + fade * 0.45 - p) / (fade * 1.45));
  }
  if (idx === 3) {
    if (p >= start + fade * 0.45) return 1;
    return clamp01((p - (start - fade)) / (fade * 1.45));
  }
  if (p < start - fade || p > end + fade * 0.45) return 0;
  if (p < start + fade * 0.35) return clamp01((p - (start - fade)) / (fade * 1.35));
  if (p > end - fade) return clamp01((end + fade * 0.45 - p) / (fade * 1.45));
  return 1;
};

export default function Hero() {
  const { client, packages } = useSiteContent();
  const { lang, t } = useLang();
  const startPrice = packages.length ? Math.min(...packages.map((p) => Number(p.price) || 0)) : 1999;

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [activeStage, setActiveStage] = useState(reducedMotion ? 3 : 0);

  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const wordRefs = useRef([]);
  const captionRefs = useRef([]);
  const progressFillRef = useRef(null);
  const scrollCueRef = useRef(null);
  const progressRef = useRef(reducedMotion ? 1 : 0);
  const lastStageRef = useRef(reducedMotion ? 3 : 0);

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let lastColorP = -1;

    const applyVisuals = (p) => {
      const sticky = stickyRef.current;
      if (!sticky) return;

      if (Math.abs(p - lastColorP) > 0.004 || lastColorP < 0) {
        lastColorP = p;
        const pal = samplePalette(p);
        sticky.style.setProperty('--hero-bg', `rgb(${pal.bg[0]}, ${pal.bg[1]}, ${pal.bg[2]})`);
        sticky.style.setProperty('--hero-glow', `rgb(${pal.glow[0]}, ${pal.glow[1]}, ${pal.glow[2]})`);
        sticky.style.setProperty('--hero-accent', `rgb(${pal.accent[0]}, ${pal.accent[1]}, ${pal.accent[2]})`);
        sticky.style.setProperty('--hero-word-rgb', `${pal.word[0]}, ${pal.word[1]}, ${pal.word[2]}`);
      }

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${Math.max(0.04, clamp01(p))})`;
      }

      if (scrollCueRef.current) {
        const cueOpacity = reducedMotion ? 0 : clamp01(1 - p / 0.12);
        scrollCueRef.current.style.opacity = cueOpacity.toFixed(3);
        scrollCueRef.current.style.transform = `translate3d(0, ${(1 - cueOpacity) * 10}px, 0)`;
      }

      const activeIdx = getStageIndex(p);
      for (let i = 0; i < 4; i += 1) {
        const w = reducedMotion ? (i === 3 ? 1 : 0) : stageWeight(i, p);
        const wordEl = wordRefs.current[i];
        if (wordEl) {
          const offsetDir = i < activeIdx ? -28 : i > activeIdx ? 28 : 0;
          const yShift = (1 - w) * offsetDir;
          wordEl.style.opacity = w.toFixed(3);
          wordEl.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0) scale(${(0.97 + w * 0.03).toFixed(3)})`;
        }
        const capEl = captionRefs.current[i];
        if (capEl) {
          const yShift = (1 - w) * 16;
          capEl.style.opacity = w.toFixed(3);
          capEl.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0)`;
          capEl.style.pointerEvents = 'none';
          capEl.setAttribute('aria-hidden', i !== 3 && w > 0.25 ? 'false' : 'true');
        }
      }

      const stageIdx = reducedMotion ? 3 : activeIdx;
      if (stageIdx !== lastStageRef.current) {
        lastStageRef.current = stageIdx;
        setActiveStage(stageIdx);
      }
    };

    if (reducedMotion) {
      progressRef.current = 1;
      applyVisuals(1);
      return undefined;
    }

    // Cache layout metrics outside scroll handler to avoid forced reflows/jank
    let cachedNavOffset = 72;
    let cachedScrollable = 1;
    let cachedSectionTop = 0;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;

    const measure = () => {
      const section = sectionRef.current;
      if (!section) return;
      cachedNavOffset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-offset')) || 72;
      const stickyH = stickyRef.current?.offsetHeight || window.innerHeight;
      cachedScrollable = Math.max(1, section.offsetHeight - stickyH);
      cachedSectionTop = section.getBoundingClientRect().top + (window.scrollY || 0);
    };

    const computeTarget = () => {
      const passed = (window.scrollY || 0) + cachedNavOffset - cachedSectionTop;
      return clamp01(passed / cachedScrollable);
    };

    let targetP = 0;
    let currentP = 0;
    let raf = 0;
    let isTicking = false;

    const tick = () => {
      const diff = targetP - currentP;
      if (isCoarse || Math.abs(diff) < 0.0008) {
        currentP = targetP;
        applyVisuals(currentP);
        isTicking = false;
        return;
      }
      currentP += diff * 0.24;
      applyVisuals(currentP);
      raf = requestAnimationFrame(tick);
    };

    const requestTick = () => {
      if (!isTicking) {
        isTicking = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      targetP = computeTarget();
      // Feed targetP directly to House3D so there's only ONE smooth damp (zero double lag)
      progressRef.current = targetP;
      requestTick();
    };

    const onResize = () => {
      measure();
      targetP = computeTarget();
      currentP = targetP;
      progressRef.current = currentP;
      lastColorP = -1;
      applyVisuals(currentP);
    };

    measure();
    targetP = computeTarget();
    currentP = targetP;
    progressRef.current = currentP;
    applyVisuals(currentP);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [reducedMotion]);

  const jumpToStage = (idx) => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;
    const stickyH = stickyRef.current?.offsetHeight || window.innerHeight;
    const scrollable = Math.max(1, section.offsetHeight - stickyH);
    const navOffset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-offset')) || 72;
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const targetY = sectionTop - navOffset + scrollable * STAGE_CENTERS[idx];
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const stages = t.heroStages || [];
  const activeStageMeta = stages[activeStage] || stages[0];

  return (
    <>
      <section
        className={`hero-story ${reducedMotion ? 'is-reduced' : ''}`}
        id="top"
        ref={sectionRef}
        aria-label={`${client.name} — 3D home construction story`}
      >
        <div
          className="hero-sticky"
          ref={stickyRef}
          style={{
            '--hero-bg': reducedMotion ? 'rgb(251, 241, 218)' : 'rgb(243, 234, 216)',
            '--hero-glow': reducedMotion ? 'rgb(255, 250, 240)' : 'rgb(251, 246, 236)',
            '--hero-accent': reducedMotion ? 'rgb(212, 93, 28)' : 'rgb(184, 107, 40)',
            '--hero-word-rgb': reducedMotion ? '188, 88, 24' : '152, 98, 44',
          }}
        >
          {/* Layer 1: Giant stage words behind the 3D house */}
          <div className="hero-stage-words" aria-hidden="true">
            {stages.map((stage, i) => (
              <span
                key={stage.id}
                ref={(el) => { wordRefs.current[i] = el; }}
                className={`hero-big-word ${lang === 'ta' ? 'is-tamil' : ''} ${stage.id === 'handover' ? 'is-final' : ''}`}
                style={{ opacity: reducedMotion ? (i === 3 ? 1 : 0) : (i === 0 ? 1 : 0) }}
              >
                {stage.word}
              </span>
            ))}
          </div>

          {/* Layer 2: Transparent Three.js house building up in centre stage */}
          <div className="hero-canvas-layer">
            <SceneErrorBoundary fallback={<div className="house3d house3d-stage-loading" aria-hidden="true" />}>
              <Suspense fallback={<div className="house3d house3d-stage-loading" aria-hidden="true" />}>
                <House3D progressRef={progressRef} reducedMotion={reducedMotion} />
              </Suspense>
            </SceneErrorBoundary>
          </div>

          {/* Layer 3: Crisp foreground HUD (eyebrow, Tamil tagline, stage captions, CTAs, progress) */}
          <div className="hero-hud container">
            <div className="hero-hud-top">
              <div className="hero-hud-brand">
                <p className="hero-story-eyebrow">{client.area} · {t.heroEyebrowSuffix}</p>
                <p className="hero-story-tamil" lang="ta">{client.taglineTamil}</p>
              </div>
              <div className="hero-hud-status">
                <span className="hero-stage-pill">
                  <strong>{String(activeStage + 1).padStart(2, '0')}</strong>
                  <span className="hero-stage-pill-sep">/ 04</span>
                  <span className="hero-stage-pill-label">· {activeStageMeta?.label}</span>
                </span>
                <span className="hero-drag-note">{t.dragRotateHint}</span>
              </div>
            </div>

            <div className="hero-hud-bottom">
              <div className="hero-caption-stack">
                {stages.map((stage, i) => (
                  <div
                    key={stage.id}
                    ref={(el) => { captionRefs.current[i] = el; }}
                    className="hero-stage-caption"
                    style={{
                      opacity: reducedMotion ? 0 : (i === 0 ? 1 : 0),
                      pointerEvents: 'none',
                    }}
                  >
                    {i !== 3 && (
                      <p className="hero-caption-line">{stage.caption}</p>
                    )}

                    {i === 0 && (
                      <div className="hero-stage-meta-row">
                        <span className="hero-price-badge">
                          {t.startingFrom} <strong>₹{indianNumber.format(startPrice)}/sq.ft</strong>
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {!reducedMotion && (
                <div className="hero-progress-wrap">
                  <div className="hero-scroll-cue" ref={scrollCueRef} aria-hidden="true">
                    <span>{t.scrollToBuild}</span>
                    <span className="hero-scroll-arrow">↓</span>
                  </div>
                  <div className="hero-progress-controls" aria-label="Construction stages">
                    <div className="hero-progress-track" aria-hidden="true">
                      <span className="hero-progress-fill" ref={progressFillRef} />
                    </div>
                    <div className="hero-progress-dots" role="tablist" aria-label="Jump to construction stage">
                      {stages.map((stage, i) => (
                        <button
                          key={stage.id}
                          type="button"
                          role="tab"
                          aria-selected={activeStage === i}
                          className={`hero-stage-dot ${activeStage === i ? 'is-active' : ''} ${i < activeStage ? 'is-past' : ''}`}
                          onClick={() => jumpToStage(i)}
                          title={stage.label}
                        >
                          <span className="hero-dot-circle" aria-hidden="true" />
                          <span className="hero-dot-label">{stage.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Summary intro & full package price strip directly beneath the pinned story */}
      <section className="hero-after">
        <div className="container">
          <div className="hero-summary-card">
            <div className="hero-summary-copy">
              <p className="eyebrow">{client.area} · {t.heroEyebrowSuffix}</p>
              <h1>{t.heroTitle(client.area)}</h1>
              <p className="hero-summary-tamil" lang="ta">{client.taglineTamil}</p>
              <p className="hero-summary-lede">
                {t.heroBody(client.name)}{' '}
                <strong>₹{indianNumber.format(startPrice)}/sq.ft</strong>.
              </p>
              <p className="hero-summary-meta">
                Prop. {client.proprietor}, {client.qualification} · {client.alsoKnownAs}
              </p>
            </div>
            <div className="hero-summary-ctas">
              <a className="btn btn-primary" href={`tel:${client.phoneHref}`}>
                {t.callPrefix} {client.phones[0]}
              </a>
              <Link className="btn btn-outline" to="/calculator">
                {t.estimateCta}
              </Link>
            </div>
          </div>

          <div className="price-strip hero-after-strip" aria-label="Construction packages">
            {packages.map((pkg) => (
              <Link key={pkg.id} to="/packages" className={`price-strip-item ${pkg.popular ? 'is-popular' : ''}`}>
                <span className="strip-label">{pkg.name}</span>
                <strong>₹{indianNumber.format(pkg.price)}<small>/sq.ft</small></strong>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
