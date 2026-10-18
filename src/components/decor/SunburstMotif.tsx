import React from 'react';

/**
 * Rising-sun rays taken from the Lạc Thái emblem, drawn as fine gold-leaf lines.
 * Purely decorative: hidden from assistive technology.
 */
const RAYS = Array.from({ length: 17 }, (_, i) => {
  const angle = Math.PI - (i * Math.PI) / 16;
  return {
    x1: 200 + Math.cos(angle) * 78,
    y1: 200 - Math.sin(angle) * 78,
    x2: 200 + Math.cos(angle) * 200,
    y2: 200 - Math.sin(angle) * 200,
  };
});

export interface SunburstMotifProps {
  className?: string;
  style?: React.CSSProperties;
}

export const SunburstMotif: React.FC<SunburstMotifProps> = ({ className, style }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 400 200"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    className={['sunburst pointer-events-none', className].filter(Boolean).join(' ')}
    style={style}
  >
    <path d="M 150 200 A 50 50 0 0 1 250 200" vectorEffect="non-scaling-stroke" />
    <path d="M 122 200 A 78 78 0 0 1 278 200" vectorEffect="non-scaling-stroke" />
    {RAYS.map((ray, i) => (
      <line key={i} {...ray} vectorEffect="non-scaling-stroke" />
    ))}
  </svg>
);
