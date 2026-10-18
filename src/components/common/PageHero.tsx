import React from 'react';
import { ParallaxSection } from '../parallax/ParallaxSection';

export interface PageHeroProps {
  eyebrow: string;
  title: React.ReactNode;
  intro: React.ReactNode;
  imageUrl: string;
}

/** Opening photograph for inner pages: title set low and left, as on a printed menu cover. */
export const PageHero: React.FC<PageHeroProps> = ({ eyebrow, title, intro, imageUrl }) => (
  <ParallaxSection
    backgroundImageUrl={imageUrl}
    speedFactor={0.16}
    overlayClassName="bg-gradient-to-b from-[#0A100E]/75 via-[#0A100E]/55 to-[#0F1714]"
    className="flex min-h-[60vh] items-end lg:min-h-[68vh]"
  >
    <div className="container-wide pb-16 pt-40 lg:pb-24">
      <div className="hero-copy max-w-3xl">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="mt-6 font-serif text-[44px] leading-[1.05] text-[#F3EDE2] sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        <span className="rule mt-8" />
        <div className="mt-8 max-w-xl text-[15px] leading-[1.85] text-[#F3EDE2]/75 sm:text-base">
          {intro}
        </div>
      </div>
    </div>
  </ParallaxSection>
);
