import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, Phone, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface MenuBookPage {
  id: string;
  imageUrl: string;
}

export interface MenuBookViewerProps {
  /** Name of the menu, e.g. "Món Thái". */
  title: string;
  pages: MenuBookPage[];
  onClose: () => void;
  /** The next menu book, offered at the end of this one. */
  nextBook?: { title: string; onOpen: () => void };
  hotline: string;
  hotlineTel: string;
  /** Booking page address, with the branch already chosen. */
  bookingPath: string;
}

/**
 * Full-screen menu reader: every page is stacked top to bottom, so readers
 * simply scroll (mouse wheel, trackpad, swipe up) from one page to the next.
 * The counter and the progress bar follow the page in the middle of the screen.
 */
export const MenuBookViewer: React.FC<MenuBookViewerProps> = ({
  title,
  pages,
  onClose,
  nextBook,
  hotline,
  hotlineTel,
  bookingPath,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Array<HTMLElement | null>>([]);
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const [wide, setWide] = useState(false);
  const total = pages.length;

  // Keep the page behind still while the menu is open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    scrollRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Which page is in the middle of the screen.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root || typeof window.IntersectionObserver !== 'function') return;
    const observer = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number((entry.target as HTMLElement).dataset.pageIndex);
            if (!Number.isNaN(index)) setCurrent(index);
          }
        });
      },
      { root, rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );
    pageRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [pages]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
  };

  const goToPage = useCallback(
    (index: number) => {
      const target = Math.max(0, Math.min(total - 1, index));
      pageRefs.current[target]?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
      setCurrent(target);
    },
    [total]
  );

  const backToTop = () => {
    scrollRef.current?.scrollTo?.({ top: 0, behavior: 'smooth' });
    setCurrent(0);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goToPage(current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goToPage(current - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, goToPage, onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Thực đơn ${title}`}
      className="fixed inset-0 z-[60] flex flex-col bg-[#0B110F]"
    >
      <header className="relative flex shrink-0 items-center justify-between gap-4 border-b border-[#F3EDE2]/10 px-4 py-3 md:px-8 md:py-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#C9A96E]">
            Thực đơn
          </p>
          <h2 className="truncate font-serif text-[22px] uppercase leading-tight tracking-[0.06em] text-[#F3EDE2] md:text-[26px]">
            {title}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2 md:gap-4">
          <span
            data-testid="book-counter"
            aria-live="polite"
            className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F3EDE2]/60"
          >
            Trang {current + 1} / {total}
          </span>
          <button
            type="button"
            onClick={() => setWide((w) => !w)}
            aria-label={wide ? 'Thu nhỏ trang' : 'Phóng to trang'}
            className="hidden h-10 w-10 items-center justify-center text-[#F3EDE2]/70 transition hover:text-[#C9A96E] md:inline-flex"
          >
            {wide ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
          </button>
          <Link
            to={bookingPath}
            className="hidden h-10 items-center border border-[#C9A96E]/70 px-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A96E] transition hover:bg-[#C9A96E] hover:text-[#0B110F] sm:inline-flex"
          >
            Đặt bàn
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thực đơn"
            className="inline-flex h-10 w-10 items-center justify-center text-[#F3EDE2]/80 transition hover:text-[#C9A96E]"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <span
          aria-hidden="true"
          data-testid="book-progress"
          className="absolute bottom-[-1px] left-0 h-[2px] bg-[#C9A96E] transition-[width] duration-150"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </header>

      <div
        ref={scrollRef}
        data-testid="book-scroll"
        tabIndex={-1}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto overscroll-contain outline-none"
      >
        <div
          className={`mx-auto flex flex-col gap-6 px-3 py-6 transition-[max-width] duration-300 md:gap-10 md:px-6 md:py-10 ${
            wide ? 'max-w-[1400px]' : 'max-w-[860px]'
          }`}
        >
          {pages.map((page, index) => (
            <figure
              key={page.id}
              data-page-index={index}
              ref={(el) => {
                pageRefs.current[index] = el;
              }}
              className="scroll-mt-4"
            >
              <img
                src={page.imageUrl}
                alt={`${title} — Trang ${index + 1}`}
                loading={index < 2 ? 'eager' : 'lazy'}
                decoding="async"
                className="block h-auto w-full bg-[#141E1A] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]"
                style={{ aspectRatio: 'auto 1000 / 1414' }}
              />
              <figcaption className="mt-3 text-center text-[10px] font-semibold uppercase tracking-[0.3em] text-[#F3EDE2]/35">
                Trang {index + 1} / {total}
              </figcaption>
            </figure>
          ))}

          <footer className="border-t border-[#F3EDE2]/10 pb-10 pt-10 text-center">
            <p className="font-serif text-[26px] italic text-[#F3EDE2]/85">
              Cảm ơn quý khách đã xem thực đơn
            </p>
            <p className="mt-3 text-[13px] leading-[1.8] text-[#F3EDE2]/50">
              Giữ chỗ trước để Lạc Thái chuẩn bị chu đáo nhất cho buổi hẹn của quý khách.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {nextBook && (
                <button type="button" onClick={nextBook.onOpen} className="btn-gold">
                  Xem tiếp: {nextBook.title}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <Link to={bookingPath} className={nextBook ? 'btn-line' : 'btn-gold'}>
                Đặt bàn
              </Link>
              <a href={`tel:${hotlineTel}`} className="btn-line">
                <Phone className="h-4 w-4" />
                {hotline}
              </a>
            </div>
            <button
              type="button"
              onClick={backToTop}
              className="mt-8 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F3EDE2]/50 transition hover:text-[#C9A96E]"
            >
              <ArrowUp className="h-4 w-4" />
              Về trang đầu
            </button>
          </footer>
        </div>
      </div>
    </div>,
    document.body
  );
};
