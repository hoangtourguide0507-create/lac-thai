import React from 'react';

export interface MarqueeProps {
  items: string[];
  separatorSrc: string;
}

/**
 * Slow gold ribbon of words, separated by the emblem. Purely decorative: the words
 * are drawn by CSS from data attributes and the whole ribbon is hidden from screen
 * readers, so it never duplicates the real menu content on the page.
 */
export const Marquee: React.FC<MarqueeProps> = ({ items, separatorSrc }) => {
  const renderRun = (copy: number) => (
    <div className="marquee__run">
      {items.map((item) => (
        <span key={`${copy}-${item}`} className="marquee__item">
          <span className="marquee__label" data-label={item} />
          <img src={separatorSrc} alt="" className="h-4 w-auto opacity-70" />
        </span>
      ))}
    </div>
  );

  return (
    <div className="marquee" aria-hidden="true" data-testid="dish-ribbon">
      <div className="marquee__track">
        {renderRun(0)}
        {renderRun(1)}
      </div>
    </div>
  );
};
