import React, { useState } from 'react';
import { useParallax } from '../../hooks/useParallax';
import { calculateCardTilt, resetCardTilt } from '../../services/parallax.service';

export interface ParallaxSectionProps {
  backgroundImageUrl?: string;
  speedFactor?: number;
  overlayClassName?: string;
  className?: string;
  /** @deprecated Decorative layer removed in the fine-dining redesign; kept so existing call sites compile. */
  showThaiLeaves?: boolean;
  testId?: string;
  children: React.ReactNode;
}

export const ParallaxSection: React.FC<ParallaxSectionProps> = ({
  backgroundImageUrl,
  speedFactor = 0.22,
  overlayClassName = 'bg-gradient-to-b from-[#0F1714]/80 via-[#0F1714]/65 to-[#0F1714]/90',
  className = '',
  testId,
  children,
}) => {
  const bgParallax = useParallax({ speedFactor, maxOffsetPx: 140 });

  return (
    <section
      data-testid={testId}
      className={`hero-cinematic relative overflow-hidden ${className}`}
    >
      {backgroundImageUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-24 inset-x-0 z-0 bg-cover bg-center will-change-transform"
          style={{
            backgroundImage: `url("${backgroundImageUrl}")`,
            transform: bgParallax.transformStyle,
          }}
        />
      )}

      {backgroundImageUrl && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-0 ${overlayClassName}`}
        />
      )}

      <div className="relative z-10">{children}</div>
    </section>
  );
};

export interface ParallaxLayerProps {
  speedFactor?: number;
  direction?: 'vertical' | 'horizontal';
  className?: string;
  testId?: string;
  children: React.ReactNode;
}

export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  speedFactor = -0.12,
  direction = 'vertical',
  className = '',
  testId,
  children,
}) => {
  const { transformStyle } = useParallax({ speedFactor, direction });

  return (
    <div
      data-testid={testId}
      style={{ transform: transformStyle }}
      className={`will-change-transform transition-transform duration-75 ease-out ${className}`}
    >
      {children}
    </div>
  );
};

export interface ParallaxTiltCardProps {
  className?: string;
  maxTiltDeg?: number;
  testId?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

export const ParallaxTiltCard: React.FC<ParallaxTiltCardProps> = ({
  className = '',
  maxTiltDeg = 7,
  testId,
  children,
  onClick,
}) => {
  const [transformStyle, setTransformStyle] = useState<string>(
    resetCardTilt().transformStyle
  );

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const tilt = calculateCardTilt(
      event.clientX,
      event.clientY,
      rect,
      maxTiltDeg
    );
    setTransformStyle(tilt.transformStyle);
  };

  const handleMouseLeave = () => {
    setTransformStyle(resetCardTilt().transformStyle);
  };

  return (
    <div
      data-testid={testId}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform: transformStyle }}
      className={`transition-transform duration-200 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
};
