import { useState } from 'react';

/**
 * Interactive, accessible Before & After image comparison slider.
 * Supports mouse drag, touch swipe, and keyboard arrow keys via an overlaid native range input.
 */
export default function BeforeAfterSlider({
  beforeImg,
  beforeAlt,
  beforeLabel = 'Before',
  afterImg,
  afterAlt,
  afterLabel = 'After',
  caption,
}) {
  const [position, setPosition] = useState(50);

  return (
    <div className="ba-wrap">
      <div className="ba-stage" style={{ '--ba-pos': `${position}%` }}>
        <img className="ba-img ba-after" src={afterImg} alt={afterAlt} loading="lazy" />

        <div className="ba-before-clip" aria-hidden="true">
          <img className="ba-img ba-before" src={beforeImg} alt={beforeAlt} loading="lazy" />
        </div>

        <span className="ba-label ba-label-before" aria-hidden="true">{beforeLabel}</span>
        <span className="ba-label ba-label-after" aria-hidden="true">{afterLabel}</span>

        <div className="ba-divider" aria-hidden="true">
          <span className="ba-handle">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l-6-6 6-6" />
              <path d="M15 6l6 6-6 6" />
            </svg>
          </span>
        </div>

        <input
          type="range"
          className="ba-range"
          min="0"
          max="100"
          value={position}
          aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
          onChange={(e) => setPosition(Number(e.target.value))}
        />
      </div>
      {caption && <p className="ba-caption">{caption}</p>}
    </div>
  );
}
