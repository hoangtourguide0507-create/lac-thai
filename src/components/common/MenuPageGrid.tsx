import React, { useRef, useState } from 'react';
import { BranchMenuPageItem } from '../../domain/models';

export interface MenuPageGridProps {
  pages: BranchMenuPageItem[];
  /** Opens the reader at this page (index within `pages`). */
  onOpen: (index: number) => void;
}

/** Dish groups in menu order. Pages without one (covers) only show under "Tất cả". */
const groupsOf = (pages: BranchMenuPageItem[]): string[] => [
  ...new Set(pages.flatMap((p) => (p.group ? [p.group] : []))),
];

/**
 * Menu pages as a grid of small pictures with a row of dish groups above it:
 * find the page here, tap it to read it full width.
 */
export const MenuPageGrid: React.FC<MenuPageGridProps> = ({ pages, onOpen }) => {
  const [group, setGroup] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const groups = groupsOf(pages);

  const choose = (next: string | null, button: HTMLElement) => {
    setGroup(next);
    button.scrollIntoView?.({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    // Far down a long list, the shorter group would start above the screen.
    if ((topRef.current?.getBoundingClientRect().top ?? 0) < 0) {
      topRef.current?.scrollIntoView?.({ block: 'start' });
    }
  };

  return (
    <div>
      <div ref={topRef} className="scroll-mt-[80px] lg:scroll-mt-[74px]" />
      {groups.length > 1 && (
        <div
          role="group"
          aria-label="Nhóm món"
          className="menu-groups sticky top-[80px] z-30 -mx-6 flex gap-7 overflow-x-auto border-b border-[#F3EDE2]/10 bg-[#0F1714]/95 px-6 py-3 text-[#F3EDE2] backdrop-blur-md lg:top-[74px] lg:mx-0 lg:flex-wrap lg:gap-x-5 lg:gap-y-1 lg:px-0"
        >
          {[null, ...groups].map((name) => (
            <button
              key={name ?? 'all'}
              type="button"
              aria-pressed={group === name}
              onClick={(e) => choose(name, e.currentTarget)}
              className={`filter-tab shrink-0 whitespace-nowrap ${
                group === name ? 'is-active text-[#C9A96E]' : ''
              }`}
            >
              {name ?? 'Tất cả'}
            </button>
          ))}
        </div>
      )}
      <p className="mt-6 text-[13px] text-[#F3EDE2]/55">Chạm vào một trang để đọc rõ tên món và giá.</p>
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-14">
        {pages.map((page, index) => {
          if (group && page.group !== group) return null;
          const landscape = (page.width ?? 0) > (page.height ?? 0);
          return (
            <button
              key={page.id}
              type="button"
              data-testid="menu-page-card"
              onClick={() => onOpen(index)}
              className={`group text-left ${landscape ? 'col-span-2' : ''}`}
            >
              <div
                className={`zoom-frame bg-[#141E1A] ring-1 ring-[#F3EDE2]/8 transition group-hover:ring-[#C9A96E]/60 ${
                  landscape ? 'aspect-[1600/1132]' : 'aspect-[1063/1479]'
                }`}
              >
                <img
                  src={page.thumbnailUrl ?? page.imageUrl}
                  alt={page.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 text-[11px] font-semibold uppercase tracking-[0.18em]">
                <span className="text-[#F3EDE2]">Trang {index + 1}</span>
                {page.group && <span className="text-[#F3EDE2]/45">{page.group}</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
