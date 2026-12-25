import React, { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { BRANCHES } from '../data/branches.data';
import { defaultMenuService } from '../services/menu.service';
import { BranchId, MenuBookSection } from '../domain/models';
import { getBranchMenuCategories, MENU_BOOK_ROUTES } from '../data/branch-menu-categories.data';
import { MenuPageGrid } from '../components/common/MenuPageGrid';
import { MenuBookViewer } from '../components/common/MenuBookViewer';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export interface BranchMenuPageProps {
  branchId: BranchId;
}

export const BranchMenuPage: React.FC<BranchMenuPageProps> = ({ branchId }) => {
  const branch =
    BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0];
  const allPages = defaultMenuService.getBranchMenuPages(branchId, 'all');

  const categories = getBranchMenuCategories(branchId);
  const hasCategories = categories.length > 0;
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const pagesOf = (sections: MenuBookSection[]) =>
    allPages.filter((p) => sections.includes(p.section));

  // Menu book being read: named by its own address or by ?muc=<id> (e.g. from a Facebook post).
  const mucId = searchParams.get('muc');
  const openCategory = categories.find(
    (c) => MENU_BOOK_ROUTES[c.id] === location.pathname || c.id === mucId
  );

  // Older ?muc= links move to the book's own address, so sharing the page again
  // shows that book's picture and title.
  const ownRoute = mucId && openCategory ? MENU_BOOK_ROUTES[openCategory.id] : undefined;
  useEffect(() => {
    if (ownRoute) navigate(ownRoute, { replace: true });
  }, [ownRoute, navigate]);

  const bookPages = openCategory ? pagesOf(openCategory.sections) : [];
  const readyCategories = categories.filter((c) => pagesOf(c.sections).length > 0);
  const nextCategory = openCategory
    ? readyCategories[
        (readyCategories.findIndex((c) => c.id === openCategory.id) + 1) % readyCategories.length
      ]
    : undefined;

  // Opening a book adds a history step, so the phone's Back button closes it.
  const state = location.state as { menuBook?: boolean; readPage?: string } | null;
  const openedHere = state?.menuBook === true;

  // Menus with dish groups show a page grid first; the reader then opens on the tapped
  // page. The bar's own books (MENU_BOOK_ROUTES) open straight in the reader.
  const gridPages = hasCategories ? bookPages : allPages;
  const showGrid =
    !(openCategory && MENU_BOOK_ROUTES[openCategory.id]) && gridPages.some((p) => p.group);
  const readIndex = gridPages.findIndex((p) => p.id === state?.readPage);
  const readFrom = (index: number) =>
    navigate(`${location.pathname}${location.search}`, {
      state: { ...state, readPage: gridPages[index].id },
      preventScrollReset: true,
    });

  const openBook = (id: string) => {
    navigate(MENU_BOOK_ROUTES[id] ?? `${branch.menuRoute}?muc=${id}`, {
      replace: openedHere,
      state: { menuBook: true },
      preventScrollReset: true,
    });
  };

  const closeBook = () => {
    if (openedHere) {
      navigate(-1);
    } else if (!mucId) {
      navigate(branch.menuRoute, { replace: true });
    } else {
      setSearchParams({}, { replace: true, preventScrollReset: true });
    }
  };

  useDocumentMeta({
    title:
      openCategory && MENU_BOOK_ROUTES[openCategory.id]
        ? 'by The Lost Art | Menu Bar'
        : `Thực đơn ${branch.name} (${allPages.length} trang) | Nhà hàng Lạc Thái`,
    description: `Xem chi tiết ${allPages.length} trang thực đơn món ăn và thức uống tại ${branch.name} (${branch.address}).`,
  });

  return (
    <div>
      <section className="border-b border-[#F3EDE2]/8 pb-16 pt-20 lg:pb-20 lg:pt-28">
        <div className="container-wide">
          <div className="hero-copy flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <span className="eyebrow">
                {allPages.length} trang thực đơn
              </span>
              <h1 className="mt-6 font-serif text-[44px] leading-[1.05] text-[#F3EDE2] sm:text-6xl">
                Thực đơn {branch.name}
              </h1>
              <p className="mt-6 text-[14px] leading-[1.8] text-[#F3EDE2]/55">
                {branch.address} — {branch.hotline}
              </p>
            </div>
            <Link to={`/dat-ban?chi-nhanh=${branch.id}`} className="btn-gold shrink-0 self-start lg:self-end">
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

      {hasCategories && !(openCategory && showGrid) ? (
        <section className="section !pt-14" aria-label="Chọn thực đơn">
          <div className="container-wide">
            <div className="grid gap-5 md:grid-cols-3 md:gap-6 lg:gap-8">
              {categories.map((cat) => {
                const pageCount = pagesOf(cat.sections).length;
                const ready = pageCount > 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-testid="menu-category-card"
                    disabled={!ready}
                    onClick={() => openBook(cat.id)}
                    className="menu-book-card group"
                  >
                    <img
                      src={cat.coverImageUrl}
                      alt=""
                      loading="lazy"
                      className="menu-book-card__image"
                    />
                    <span className="menu-book-card__shade" aria-hidden="true" />
                    <span className="menu-book-card__title">{cat.title}</span>
                    <span className="menu-book-card__cta">
                      {ready ? cat.ctaLabel : 'Sắp ra mắt'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        <section className="section !pt-14">
          <div className="container-wide">
            {openCategory && (
              <div className="mb-8">
                <button
                  type="button"
                  onClick={closeBook}
                  className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#C9A96E]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Tất cả thực đơn
                </button>
                <h2 className="mt-5 font-serif text-4xl text-[#F3EDE2]">{openCategory.title}</h2>
              </div>
            )}
            <MenuPageGrid pages={gridPages} onOpen={readFrom} />
          </div>
        </section>
      )}

      {gridPages.length > 0 && (showGrid ? readIndex >= 0 : openCategory) && (
        <MenuBookViewer
          key={openCategory?.id ?? branchId}
          title={openCategory?.title ?? 'Lạc Thái'}
          pages={gridPages}
          initialPage={Math.max(0, readIndex)}
          onClose={showGrid ? () => navigate(-1) : closeBook}
          nextBook={
            openCategory && nextCategory && nextCategory.id !== openCategory.id
              ? { title: nextCategory.title, onOpen: () => openBook(nextCategory.id) }
              : undefined
          }
          hotline={branch.hotline}
          hotlineTel={branch.hotlineTel}
          bookingPath={`/dat-ban?chi-nhanh=${branch.id}`}
        />
      )}
    </div>
  );
};
