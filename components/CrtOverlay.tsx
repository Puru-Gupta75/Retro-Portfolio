import React from 'react';

/**
 * CRT presentation layers: glow, curvature, scanlines, vignette and glass.
 *
 * They are fixed, full-viewport, `pointer-events: none` and hidden from
 * assistive technology, so they never block interaction or reading order.
 * CSS hides them when Effects are off (`[data-effects=off]`) and on small
 * screens. None of the layers animate (the old invisible 6.67 Hz flicker layer
 * was removed; see docs/modernisation/animation-inventory.md AN-01).
 */
export const CrtOverlay: React.FC = () => (
  <div className="crt-overlay" aria-hidden="true">
    <div className="crt-phosphor-glow" />
    <div className="crt-curvature" />
    <div className="crt-scanlines" />
    <div className="crt-vignette" />
    <div className="crt-reflection" />
    <div className="crt-bezel" />
  </div>
);

/**
 * SVG filter for the optional lens distortion. CSS applies it to
 * `.crt-lens-target` only when `[data-effects=on][data-lens=on]` and the
 * viewport is at least md. Off by default: it softens text and is costly.
 */
export const CrtLensFilter: React.FC = () => (
  <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute', pointerEvents: 'none' }}>
    <defs>
      <filter id="crt-lens" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.005 0.005" numOctaves="1" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="displaced" />
        <feColorMatrix in="displaced" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red_chan" />
        <feColorMatrix in="displaced" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green_chan" />
        <feColorMatrix in="displaced" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue_chan" />
        <feOffset in="red_chan" dx="1.2" dy="0" result="red_shifted" />
        <feOffset in="blue_chan" dx="-1.2" dy="0" result="blue_shifted" />
        <feBlend in="red_shifted" in2="green_chan" mode="screen" result="rg" />
        <feBlend in="rg" in2="blue_shifted" mode="screen" />
      </filter>
    </defs>
  </svg>
);
