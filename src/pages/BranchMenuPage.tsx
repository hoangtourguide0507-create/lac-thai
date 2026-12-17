import React, { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BRANCHES } from '../data/branches.data';
import { defaultMenuService } from '../services/menu.service';
import { BranchId, BranchMenuPageItem, MenuBookSection } from '../domain/models';
import { getBranchMenuCategories } from '../data/branch-menu-categories.data';
import { useLightbox } from '../hooks/useLightbox';
import { LightboxModal } from '../components/common/LightboxModal';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export interface BranchMenuPageProps {
  branchId: BranchId;
}

const filterClass = (active: boolean) => `filter-tab ${active ? 'is-active' : ''}`;

const sectionLabel = (section: MenuBookSection): string =>
  section === 'food'
    ? 'Món ăn'
    : section === 'drinks'
      ? 'Thức uống'
      : section === 'lost-art'
        ? 'Lost Art'
        : 'Đặc biệt';

export const BranchMenuPage: React.FC<BranchMenuPageProps> = ({ branchId }) => {
  const branch =
    BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0];
  const allPages = defaultMenuService.getBranchMenuPages(branchId, 'all');

  const categories = getBranchMenuCategories(branchId);
  const hasCategories = categories.length > 0;
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = hasCategories
    ? (categories.find((c) => c.id === searchParams.get('muc')) ?? categories[0])
    : undefined;
  const gridRef = useRef<HTMLDivElement>(null);

  const [section, setSection] = useState<MenuBookSection | 'all'>('all');
  const filteredPages: BranchMenuPageItem[] = activeCategory
    ? allPages.filter((p) => activeCategory.sections.includes(p.section))
    : defaultMenuService.getBranchMenuPages(branchId, section);

  const chooseCategory = (id: string) => {
    setSearchParams({ muc: id }, { replace: true, preventScrollReset: true });
    gridRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  const pageLabel = (page: BranchMenuPageItem, index: number) =>
    activeCategory ? index + 1 : page.pageNumber;

  useDocumentMeta({
    title: `Thực đơn ${branch.name} (${allPages.length} trang) | Nhà hàng Lạc Thái`,
    description: `Xem chi tiết ${allPages.length} trang thực đơn món ăn và thức uống tại ${branch.name} (${branch.address}).`,
  });

  const lightboxItems = filteredPages.map((p, i) => ({
    id: p.id,
    imageUrl: p.imageUrl,
    title: activeCategory
      ? `${activeCategory.title} — Trang ${i + 1}`
      : `${branch.shortName} — Trang ${p.pageNumber}`,
    caption: p.title,
  }));

  const lightbox = useLightbox(lightboxItems);

  return (
    <div>
      <section className="border-b border-[#F3EDE2]/8 pb-16 pt-20 lg:pb-20 lg:pt-28">
        <div className="container-wide">
          <div className="hero-copy flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <span className="eyebrow">
                {allPages.length} trang thực đơn — Phiên bản {defaultMenuService.getMenuVersion(branchId)}
              </span>
              <h1 className="mt-6 font-serif text-[44px] leading-[1.05] text-[#F3EDE2] sm:text-6xl">
                Thực đơn {branch.name}
              </h1>
              <p className="mt-6 text-[14px] leading-[1.8] text-[#F3EDE2]/55">
                {branch.address} — {branch.hotline}
              </p>
            </div>
            <Link to="/dat-ban" className="btn-gold shrink-0 self-start lg:self-end">
              Đặt bàn tại chi nhánh này
            </Link>
          </div>

          <div className="mt-14 flex flex-wrap gap-x-10 gap-y-3 border-t border-[#F3EDE2]/10 pt-8 text-[#F3EDE2]">
            {BRANCHES.map((b) => (
              <Link
                key={b.id}
                to={b.menuRoute}
                className={`filter-tab ${b.id === branchId ? 'is-active text-[#C9A96E]' : ''}`}
              >
                {b.shortName}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {activeCategory && (
        <section className="section !pb-0 !pt-14" aria-label="Chọn thực đơn">
          <div className="container-wide">
            <div className="grid gap-5 md:grid-cols-3 md:gap-6 lg:gap-8">
              {categories.map((cat) => {
                const isActive = cat.id === activeCategory.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-testid="menu-category-card"
                    aria-pressed={isActive}
                    onClick={() => chooseCategory(cat.id)}
                    className={`menu-book-card group ${isActive ? 'is-active' : ''}`}
                  >
                    <img
                      src={cat.coverImageUrl}
                      alt={cat.coverAlt}
                      loading="lazy"
                      className="menu-book-card__image"
                    />
                    <span className="menu-book-card__shade" aria-hidden="true" />
                    <span className="menu-book-card__title">{cat.title}</span>
                    <span className="menu-book-card__cta">{cat.ctaLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="section !pt-14">
        <div ref={gridRef} className="container-wide scroll-mt-32">
          {activeCategory ? (
            <div className="flex flex-col gap-4 border-b border-[#F3EDE2]/10 pb-8 md:flex-row md:items-end md:justify-between">
              <div>
                <span className="eyebrow">{branch.shortName}</span>
                <h2 className="mt-4 font-serif text-[34px] uppercase leading-[1.1] tracking-[0.06em] text-[#F3EDE2] sm:text-[42px]">
                  {activeCategory.title}
                </h2>
              </div>
              {filteredPages.length > 0 && (
                <p className="text-[13px] text-[#F3EDE2]/45">
                  {filteredPages.length} trang — nhấn vào một trang để xem ảnh lớn, rõ nét.
                </p>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-x-10 gap-y-3 text-[#F3EDE2]">
                <button
                  type="button"
                  onClick={() => setSection('all')}
                  className={filterClass(section === 'all')}
                >
                  Tất cả ({allPages.length} trang)
                </button>
                <button
                  type="button"
                  onClick={() => setSection('food')}
                  className={filterClass(section === 'food')}
                >
                  Món ăn chính
                </button>
                <button
                  type="button"
                  onClick={() => setSection('drinks')}
                  className={filterClass(section === 'drinks')}
                >
                  Thức uống & Tráng miệng
                </button>
              </div>
              <p className="text-[13px] text-[#F3EDE2]/45">
                Nhấn vào một trang để xem ảnh lớn, rõ nét.
              </p>
            </div>
          )}

          {filteredPages.length === 0 ? (
            <div className="mx-auto max-w-xl py-20 text-center">
              <p className="font-serif text-2xl italic text-[#F3EDE2]/80">Sắp ra mắt</p>
              <p className="mt-5 text-[14px] leading-[1.8] text-[#F3EDE2]/55">
                {activeCategory?.comingSoonNote ?? 'Thực đơn đang được cập nhật.'}
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-4">
                <a href={`tel:${branch.hotlineTel}`} className="btn-line">
                  Gọi {branch.hotline}
                </a>
                <Link to="/dat-ban" className="btn-gold">
                  Đặt bàn
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-14">
              {filteredPages.map((page, index) => (
                <button
                  key={page.id}
                  type="button"
                  data-testid="menu-page-card"
                  onClick={() => lightbox.openAt(index)}
                  className="group text-left"
                >
                  <div className="zoom-frame aspect-[3/4] bg-[#141E1A] ring-1 ring-[#F3EDE2]/8 transition group-hover:ring-[#C9A96E]/60">
                    <img
                      src={page.thumbnailUrl}
                      alt={page.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between text-[11px] font-semibold uppercase tracking-[0.22em]">
                    <span className="text-[#F3EDE2]">Trang {pageLabel(page, index)}</span>
                    <span className="text-[#F3EDE2]/40">{sectionLabel(page.section)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <LightboxModal
        isOpen={lightbox.isOpen}
        items={lightboxItems}
        currentIndex={lightbox.currentIndex}
        isZoomed={lightbox.isZoomed}
        onClose={lightbox.close}
        onNext={lightbox.next}
        onPrev={lightbox.prev}
        onToggleZoom={lightbox.toggleZoom}
      />
    </div>
  );
};
