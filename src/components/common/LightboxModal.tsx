import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { LightboxItem } from '../../hooks/useLightbox';

export interface LightboxModalProps {
  isOpen: boolean;
  items: LightboxItem[];
  currentIndex: number;
  isZoomed: boolean;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onToggleZoom: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  isOpen,
  items,
  currentIndex,
  isZoomed,
  onClose,
  onNext,
  onPrev,
  onToggleZoom,
}) => {
  // Swipe left / right on phones to turn the page (not while zoomed in).
  const touchStartX = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null || isZoomed) return;
    const dx = (e.changedTouches[0]?.clientX ?? start) - start;
    if (dx <= -50) onNext();
    else if (dx >= 50) onPrev();
  };

  if (!isOpen || items.length === 0) {
    return null;
  }

  const current = items[currentIndex] ?? items[0];

  // Rendered on <body> so no page section (animations, sticky header) can sit on top of it.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#0A100E]/97 px-4 py-5 text-[#F3EDE2] backdrop-blur-sm sm:px-8"
    >
      <div className="flex w-full max-w-6xl items-start justify-between gap-6 border-b border-[#F3EDE2]/10 pb-4">
        <div>
          <h3 className="font-serif text-xl text-[#F3EDE2]">{current.title}</h3>
          {current.caption && (
            <p className="mt-1 text-[13px] text-[#F3EDE2]/55">{current.caption}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="mr-3 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F3EDE2]/50">
            {currentIndex + 1} / {items.length}
          </span>
          <button
            type="button"
            aria-label={isZoomed ? 'Thu nhỏ' : 'Phóng to'}
            onClick={onToggleZoom}
            className="p-2 text-[#F3EDE2]/70 transition hover:text-[#C9A96E]"
          >
            {isZoomed ? (
              <ZoomOut className="h-5 w-5" strokeWidth={1.25} />
            ) : (
              <ZoomIn className="h-5 w-5" strokeWidth={1.25} />
            )}
          </button>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="p-2 text-[#F3EDE2]/70 transition hover:text-[#C9A96E]"
          >
            <X className="h-6 w-6" strokeWidth={1.25} />
          </button>
        </div>
      </div>

      <div
        data-testid="lightbox-stage"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative flex w-full max-w-6xl flex-1 items-center justify-center overflow-auto py-6"
      >
        <button
          type="button"
          aria-label="Ảnh trước"
          onClick={onPrev}
          className="absolute left-0 z-20 p-3 text-[#F3EDE2]/70 transition hover:text-[#C9A96E]"
        >
          <ChevronLeft className="h-8 w-8" strokeWidth={1} />
        </button>

        <img
          src={current.imageUrl}
          alt={current.title}
          onClick={onToggleZoom}
          className={`max-h-[78vh] object-contain transition-transform duration-500 ${
            isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
          }`}
        />

        <button
          type="button"
          aria-label="Ảnh tiếp theo"
          onClick={onNext}
          className="absolute right-0 z-20 p-3 text-[#F3EDE2]/70 transition hover:text-[#C9A96E]"
        >
          <ChevronRight className="h-8 w-8" strokeWidth={1} />
        </button>
      </div>
    </div>,
    document.body
  );
};
