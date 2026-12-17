import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BRANCHES } from '../data/branches.data';
import { GALLERY_IMAGES } from '../data/galleries.data';
import { defaultMenuService } from '../services/menu.service';
import { FeaturedItemCategory } from '../domain/models';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { PageHero } from '../components/common/PageHero';
import { mediaUrl } from '../data/media';

const filterClass = (active: boolean) => `filter-tab ${active ? 'is-active' : ''}`;

export const MenuHubPage: React.FC = () => {
  useDocumentMeta({
    title: 'Thực Đơn Nhà Hàng Lạc Thái | Mạc Thị Bưởi (Q.1) & Xuân Thủy (Thảo Điền)',
    description:
      `Khám phá các món ăn đặc sắc và trọn bộ thực đơn chi nhánh Mạc Thị Bưởi (${defaultMenuService.getBranchMenuPages('mac-thi-buoi').length} trang) & Xuân Thủy Thảo Điền (${defaultMenuService.getBranchMenuPages('xuan-thuy').length} trang) tại Nhà hàng Lạc Thái.`,
  });

  const [category, setCategory] = useState<FeaturedItemCategory | undefined>(
    undefined
  );
  const [searchQuery, setSearchQuery] = useState('');

  const items = defaultMenuService.getFeaturedItems(category, searchQuery);

  return (
    <div>
      <PageHero
        eyebrow="Royal Thai Cuisine"
        title="Thực Đơn Nhà Hàng Lạc Thái"
        imageUrl={mediaUrl('uploads/images/Goi%20Ca%20Tre.jpg')}
        intro={
          <p>
            Thưởng thức hơn 100 mỹ vị Thái Lan chính thống tại hai chi nhánh Quận 1 và Thảo Điền.
          </p>
        }
      />

      {/* Branch menu books */}
      <section className="section">
        <div className="container-wide grid grid-cols-1 gap-16 md:grid-cols-2 md:gap-10">
          {BRANCHES.map((branch) => {
            const pageCount =
              defaultMenuService.getBranchMenuPages(branch.id).length;
            const cover = GALLERY_IMAGES.filter(
              (img) => img.category === `space-${branch.id}`
            )[0];
            return (
              <Link key={branch.id} to={branch.menuRoute} className="group block">
                <div className="zoom-frame aspect-[16/10] bg-[#141E1A]">
                  <img
                    src={cover.imageUrl}
                    alt={branch.shortName}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-85"
                  />
                </div>
                <span className="eyebrow mt-8">{pageCount} trang thực đơn chuẩn HD</span>
                <h2 className="mt-4 font-serif text-3xl text-[#F3EDE2] sm:text-4xl">
                  Thực đơn {branch.name}
                </h2>
                <p className="mt-3 text-[14px] text-[#F3EDE2]/55">{branch.address}</p>
                <span className="link-line mt-8 text-[#F3EDE2] group-hover:text-[#C9A96E]">
                  Mở cuốn Thực đơn ({pageCount} trang)
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Searchable featured dishes & drinks */}
      <section className="section bg-[#F3EDE2] text-[#1A211D]">
        <div className="container-narrow">
          <div className="text-center">
            <span className="eyebrow !text-[#8A6D3B]">Tra cứu</span>
            <h2 className="mt-6 font-serif text-4xl text-[#0F1714] sm:text-5xl">
              Tra Cứu Nhanh Món Đặc Sắc & Thức Uống
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-[14px] leading-[1.8] text-[#1A211D]/55">
              Hỗ trợ tìm kiếm tiếng Việt có dấu hoặc không dấu (VD: “ca tre”, “tom yum”, “thai tea”)
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-md">
            <input
              type="search"
              aria-label="Tìm món"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm món đặc sắc hoặc thức uống..."
              className="field field-light text-center"
            />
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-[#0F1714]">
            <button
              type="button"
              onClick={() => setCategory(undefined)}
              className={filterClass(category === undefined)}
            >
              Tất cả
            </button>
            <button
              type="button"
              onClick={() => setCategory('signature')}
              className={filterClass(category === 'signature')}
            >
              Món đặc sắc
            </button>
            <button
              type="button"
              onClick={() => setCategory('drinks')}
              className={filterClass(category === 'drinks')}
            >
              Thức uống
            </button>
          </div>

          <ul className="mt-14 divide-y divide-[#1A211D]/10 border-y border-[#1A211D]/10">
            {items.map((item) => (
              <li key={item.id} className="py-7">
                <div className="flex items-baseline gap-4">
                  <h3 className="dish-name font-serif text-2xl text-[#0F1714]">{item.nameVi}</h3>
                  <span aria-hidden="true" className="menu-leader hidden sm:block" />
                  <span className="ml-auto shrink-0 text-[15px] tabular-nums text-[#0F1714] sm:ml-0">
                    {item.priceFormatted}
                  </span>
                </div>
                {item.nameEnOrThai && (
                  <p className="mt-1 font-serif text-base italic text-[#8A6D3B]">
                    {item.nameEnOrThai}
                  </p>
                )}
                {item.description && (
                  <p className="mt-3 max-w-2xl text-[14px] leading-[1.8] text-[#1A211D]/60">
                    {item.description}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
