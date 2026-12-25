import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, Phone, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface MenuBookPage {
  id: string;
  imageUrl: string;
  width?: number;
  height?: number;
  /** Dish group, e.g. "Khai vị"; menus that have them get a bar to jump between groups. */
  group?: string;
}

export interface MenuBookViewerProps {
  /** Name of the menu, e.g. "Món Thái". */
  title: string;
  pages: MenuBookPage[];
  onClose: () => void;
  /** Page to open at (0 = first). */
  initialPage?: number;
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
 * The counter and the progress bar follow the page being read.
 */
export const MenuBookViewer: React.FC<MenuBookViewerProps> = ({
  title,
  pages,
  onClose,
  initialPage = 0,
  nextBook,
  hotline,
  hotlineTel,
  bookingPath,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Array<HTMLElement | null>>([]);
  const [current, setCurrent] = useState(initialPage);
  const [progress, setProgress] = useState(0);
  const [wide, setWide] = useState(false);
  /** Enlarged page, and the point (0–1) of it to start at. */
  const [zoom, setZoom] = useState<{ index: number; x: number; y: number } | null>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const lastTap = useRef({ time: 0, x: 0, y: 0 });
  const total = pages.length;
  const groups = [...new Set(pages.flatMap((p) => (p.group ? [p.group] : [])))];
  const currentGroup = pages[current]?.group;
  const groupBarRef = useRef<HTMLDivElement>(null);

  // Keep the group being read in view in the bar.
  useEffect(() => {
    const bar = groupBarRef.current;
    const active = bar?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!bar) return;
    const left = active ? active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2 : 0;
    bar.scrollTo?.({ left, behavior: 'smooth' });
  }, [currentGroup]);

  // Keep the page behind still while the menu is open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    scrollRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Start at the page that was tapped in the grid.
  useLayoutEffect(() => {
    if (initialPage > 0) pageRefs.current[initialPage]?.scrollIntoView?.({ block: 'start' });
  }, [initialPage]);

  // Centre the enlarged page on the spot that was tapped.
  useLayoutEffect(() => {
    const el = zoomRef.current;
    if (!zoom || !el) return;
    el.scrollLeft = zoom.x * el.scrollWidth - el.clientWidth / 2;
    el.scrollTop = zoom.y * el.scrollHeight - el.clientHeight / 2;
  }, [zoom]);

  /** Runs `action` on the second of two quick taps on the same spot. */
  const onDoubleTap = (e: React.MouseEvent, action: () => void) => {
    const now = Date.now();
    const last = lastTap.current;
    const isDouble =
      now - last.time < 350 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 40;
    lastTap.current = { time: isDouble ? 0 : now, x: e.clientX, y: e.clientY };
    if (isDouble) action();
  };

  const zoomAt = (e: React.MouseEvent<HTMLImageElement>, index: number) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = box.width ? (e.clientX - box.left) / box.width : 0.5;
    const y = box.height ? (e.clientY - box.top) / box.height : 0.5;
    onDoubleTap(e, () => setZoom({ index, x, y }));
  };

  // Which page is being read: the one crossing the upper part of the screen.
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
      { root, rootMargin: '-25% 0px -70% 0px', threshold: 0 }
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

  /** Straight to the group's first page, without scrolling past everything in between. */
  const goToGroup = (group: string) => {
    const index = pages.findIndex((p) => p.group === group);
    pageRefs.current[index]?.scrollIntoView?.({ block: 'start' });
    setCurrent(index);
  };

  const backToTop = () => {
    scrollRef.current?.scrollTo?.({ top: 0, behavior: 'smooth' });
    setCurrent(0);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoom) setZoom(null);
        else onClose();
      } else if (zoom) {
        return; // arrows scroll the enlarged page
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
  }, [current, goToPage, onClose, zoom]);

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
            onClick={() => setZoom({ index: current, x: 0.5, y: 0 })}
            aria-label="Phóng to để đọc chữ nhỏ"
            className="inline-flex h-10 w-10 items-center justify-center text-[#F3EDE2]/80 transition hover:text-[#C9A96E] md:hidden"
          >
            <ZoomIn className="h-5 w-5" />
          </button>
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
          className={`mx-auto flex flex-col gap-6 px-0 py-4 transition-[max-width] duration-300 md:gap-10 md:px-6 md:py-10 ${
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
                onClick={(e) => zoomAt(e, index)}
                className="block h-auto w-full touch-manipulation bg-[#141E1A] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]"
                style={{ aspectRatio: page.width && page.height ? `auto ${page.width} / ${page.height}` : 'auto 1000 / 1414' }}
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

      {groups.length > 1 && (
        <nav
          aria-label="Chuyển nhanh tới nhóm món"
          className="shrink-0 border-t border-[#F3EDE2]/10 bg-[#0B110F] pb-[env(safe-area-inset-bottom)]"
        >
          <div ref={groupBarRef} className="menu-groups relative flex overflow-x-auto px-2 lg:[justify-content:safe_center]">
            {groups.map((group) => (
              <button
                key={group}
                type="button"
                aria-current={group === currentGroup ? 'true' : undefined}
                onClick={() => goToGroup(group)}
                className={`h-12 shrink-0 whitespace-nowrap border-t-2 px-3.5 text-[13px] font-semibold transition-colors ${
                  group === currentGroup
                    ? 'border-[#C9A96E] text-[#C9A96E]'
                    : 'border-transparent text-[#F3EDE2]/75 hover:text-[#F3EDE2]'
                }`}
              >
                {group}
              </button>
            ))}
          </div>
        </nav>
      )}

      {zoom && pages[zoom.index] && (
        <div className="absolute inset-0 z-10 bg-[#0B110F]" data-testid="book-zoom">
          <div ref={zoomRef} className="h-full w-full overflow-auto overscroll-contain">
            <img
              src={pages[zoom.index].imageUrl}
              alt={`${title} — Trang ${zoom.index + 1} (phóng to)`}
              onClick={(e) => onDoubleTap(e, () => setZoom(null))}
              className="mx-auto block h-auto w-[220vw] max-w-none touch-manipulation md:w-[max(100vw,1500px)]"
              style={
                pages[zoom.index].width && pages[zoom.index].height
                  ? { aspectRatio: `auto ${pages[zoom.index].width} / ${pages[zoom.index].height}` }
                  : undefined
              }
            />
          </div>
          <button
            type="button"
            onClick={() => setZoom(null)}
            className="absolute bottom-6 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#C9A96E] px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#0B110F] shadow-lg"
          >
            <ZoomOut className="h-4 w-4" />
            Thu nhỏ
          </button>
        </div>
      )}
    </div>,
    document.body
  );
};
