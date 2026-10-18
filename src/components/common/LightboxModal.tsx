import React from 'react';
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
  if (!isOpen || items.length === 0) {
    return null;
  }

  const current = items[currentIndex] ?? items[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#0A100E]/95 p-4 text-[#F3EDE2] backdrop-blur-md"
    >
      {/* Top Bar */}
      <div className="flex w-full max-w-6xl items-center justify-between border-b border-[#C9A96E]/20 pb-3">
        <div>
          <h3 className="font-serif text-lg font-normal text-[#C9A96E]">
            {current.title}
          </h3>
          {current.caption && (
            <p className="text-xs text-[#F3EDE2]/75">{current.caption}</p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-[3px] border border-[#C9A96E]/40 bg-[#18241F] px-3 py-1 text-xs font-medium text-[#C9A96E]">
            {currentIndex + 1} / {items.length}
          </span>

          <button
            type="button"
            aria-label={isZoomed ? 'Thu nhỏ' : 'Phóng to'}
            onClick={onToggleZoom}
            className="rounded-full border border-[#C9A96E]/30 bg-[#18241F]/80 p-2 text-[#F3EDE2] transition hover:border-[#C9A96E] hover:text-[#C9A96E]"
          >
            {isZoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
          </button>

          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="rounded-full border border-[#C9A96E]/30 bg-[#18241F]/80 p-2 text-[#F3EDE2] transition hover:border-[#C9A96E] hover:text-[#C9A96E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Image Viewer */}
      <div className="relative flex flex-1 w-full max-w-6xl items-center justify-center overflow-auto py-4">
        <button
          type="button"
          aria-label="Ảnh trước"
          onClick={onPrev}
          className="absolute left-2 z-20 rounded-full border border-[#C9A96E]/40 bg-[#0F1714]/90 p-3 text-[#C9A96E] shadow-none transition hover:bg-[#C9A96E] hover:text-[#0F1714]"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <img
          src={current.imageUrl}
          alt={current.title}
          onClick={onToggleZoom}
          className={`max-h-[78vh] rounded-[3px] border border-[#C9A96E]/30 object-contain shadow-none transition-transform duration-300 ${
            isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
          }`}
        />

        <button
          type="button"
          aria-label="Ảnh tiếp theo"
          onClick={onNext}
          className="absolute right-2 z-20 rounded-full border border-[#C9A96E]/40 bg-[#0F1714]/90 p-3 text-[#C9A96E] shadow-none transition hover:bg-[#C9A96E] hover:text-[#0F1714]"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};
