import React, { useEffect, useState } from 'react';
import { SunburstMotif } from './SunburstMotif';

const SEEN_KEY = 'lacthai_intro_seen';
const INTRO_MS = 2300;

/** First visit in this browser session, and the guest has not asked for reduced motion. */
export function shouldPlayIntro(): boolean {
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return false;
  try {
    if (window.sessionStorage.getItem(SEEN_KEY)) return false;
    window.sessionStorage.setItem(SEEN_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

export interface DoorIntroProps {
  logoSrc: string;
}

/**
 * Opening curtain: the emblem appears on lacquer while the sun's rays draw in,
 * then two lacquer doors part to reveal the site. Decorative only — it never
 * blocks clicks and removes itself when done.
 */
export const DoorIntro: React.FC<DoorIntroProps> = ({ logoSrc }) => {
  const [visible, setVisible] = useState<boolean>(shouldPlayIntro);

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), INTRO_MS);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div data-testid="door-intro" aria-hidden="true" className="door-intro">
      <div className="door-intro__panel door-intro__panel--left" />
      <div className="door-intro__panel door-intro__panel--right" />
      <div className="door-intro__crest">
        <SunburstMotif className="door-intro__rays w-64 text-[#C9A96E]/70" />
        <img src={logoSrc} alt="" className="door-intro__logo h-28 w-auto" />
      </div>
    </div>
  );
};
