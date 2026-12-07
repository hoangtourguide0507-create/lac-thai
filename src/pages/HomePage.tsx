import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND_INFO, BRANCHES } from '../data/branches.data';
import { defaultMenuService } from '../services/menu.service';
import { defaultBlogService } from '../services/blog.service';
import { GALLERY_IMAGES } from '../data/galleries.data';
import { FeaturedItemCategory } from '../domain/models';
import { ParallaxSection } from '../components/parallax/ParallaxSection';
import { useLightbox } from '../hooks/useLightbox';
import { LightboxModal } from '../components/common/LightboxModal';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { mediaUrl } from '../data/media';

const tabClass = (active: boolean) => `filter-tab ${active ? 'is-active' : ''}`;

export const HomePage: React.FC = () => {
  useDocumentMeta({
    title: 'Nhà hàng Lạc Thái | Vị Thái Chuẩn Cho Người Sành - Ẩm Thực Thái Lan Từ 1999',
    description:
      'Nhà hàng Lạc Thái phục vụ ẩm thực Thái Lan chính thống tại TP.HCM. Khám phá thực đơn đặc sắc và đặt bàn trực tuyến tại Quận 1 & Thảo Điền.',
  });

  const [activeCategory, setActiveCategory] =
    useState<FeaturedItemCategory>('signature');
  const featuredItems = defaultMenuService.getFeaturedItems(activeCategory);
  const latestPosts = defaultBlogService.getPaginatedPosts(1, 3).items;
  const homeGalleryItems = GALLERY_IMAGES.filter(
    (img) => img.category === 'home-featured'
  );
  const lightbox = useLightbox(homeGalleryItems);
  const branchCovers = BRANCHES.map((branch) => ({
    branch,
    cover: GALLERY_IMAGES.filter((img) => img.category === `space-${branch.id}`)[0],
  }));

  return (
    <div>
      {/* 1. Hero */}
      <ParallaxSection
        backgroundImageUrl={mediaUrl('uploads/images/Cover%20website.jpg')}
        speedFactor={0.18}
        overlayClassName="bg-gradient-to-b from-[#0A100E]/70 via-[#0A100E]/45 to-[#0F1714]"
        className="flex min-h-[calc(100svh-81px)] items-center"
      >
        <div className="container-narrow py-32 text-center">
          <div className="hero-copy flex flex-col items-center">
            <span className="eyebrow">{BRAND_INFO.heritageBadge}</span>
            <h1 className="mt-8 font-serif text-[48px] leading-[1.02] text-[#F3EDE2] sm:text-7xl lg:text-[104px]">
              {BRAND_INFO.taglineVi}
            </h1>
            <p className="mt-8 max-w-xl text-base leading-[1.85] text-[#F3EDE2]/75">
              {BRAND_INFO.heroQuoteVi}
            </p>
            <div className="mt-12 flex w-full max-w-xs flex-col gap-4 sm:w-auto sm:max-w-none sm:flex-row">
              <Link to="/dat-ban" className="btn-gold">
                Đặt bàn ngay
              </Link>
              <Link to="/thuc-don" className="btn-line">
                Khám phá Thực đơn
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2" aria-hidden="true">
          <span className="scroll-cue block" />
        </div>
      </ParallaxSection>

      {/* 2. Philosophy */}
      <section className="section">
        <div className="container-wide grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="zoom-frame aspect-[4/5]">
              <img
                src={homeGalleryItems[0].imageUrl}
                alt={homeGalleryItems[0].title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <span className="eyebrow">Câu chuyện</span>
            <p className="mt-8 font-serif text-5xl italic leading-[1.05] text-[#C9A96E] sm:text-6xl">
              {BRAND_INFO.philosophyQuote}
            </p>
            <h2 className="mt-10 font-serif text-3xl text-[#F3EDE2] sm:text-4xl">
              Đánh thức ngũ vị Thái Lan giữa lòng Sài Gòn
            </h2>
            <div className="mt-8 space-y-5">
              {BRAND_INFO.aboutParagraphs.slice(0, 2).map((paragraph, idx) => (
                <p key={idx} className="text-[15px] leading-[1.9] text-[#F3EDE2]/70">
                  {paragraph}
                </p>
              ))}
            </div>

            <dl className="mt-12 grid grid-cols-2 gap-8 border-t border-[#F3EDE2]/12 pt-8">
              <div>
                <dt className="font-serif text-4xl text-[#F3EDE2]">1999</dt>
                <dd className="mt-2 text-[13px] leading-relaxed text-[#F3EDE2]/55">
                  Năm Lạc Thái đón những thực khách đầu tiên
                </dd>
              </div>
              <div>
                <dt className="font-serif text-4xl text-[#F3EDE2]">25+</dt>
                <dd className="mt-2 text-[13px] leading-relaxed text-[#F3EDE2]/55">
                  Năm danh tiếng, cùng đầu bếp Thái bản xứ — Best Thai food in Viet Nam
                </dd>
              </div>
            </dl>

            <Link to="/ve-chung-toi" className="link-line mt-12 text-[#F3EDE2]">
              Câu chuyện Lạc Thái
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Featured menu — set like a printed menu card */}
      <section className="section bg-[#F3EDE2] text-[#1A211D]">
        <div className="container-narrow">
          <div className="text-center">
            <span className="eyebrow !text-[#8A6D3B]">Thực đơn</span>
            <h2 className="mt-6 font-serif text-4xl text-[#0F1714] sm:text-6xl">
              Món Ngon Đặc Sắc & Thức Uống
            </h2>
            <p className="mx-auto mt-6 max-w-md text-[15px] leading-[1.8] text-[#1A211D]/60">
              Chua thanh, cay nồng, mặn đậm và ngọt dịu — năm vị cân bằng trong từng món.
            </p>

            <div className="mt-12 flex items-center justify-center gap-12 text-[#0F1714]">
              <button
                type="button"
                aria-pressed={activeCategory === 'signature'}
                onClick={() => setActiveCategory('signature')}
                className={tabClass(activeCategory === 'signature')}
              >
                Món đặc sắc
              </button>
              <button
                type="button"
                aria-pressed={activeCategory === 'drinks'}
                onClick={() => setActiveCategory('drinks')}
                className={tabClass(activeCategory === 'drinks')}
              >
                Thức uống
              </button>
            </div>
          </div>

          <ul className="mt-16 divide-y divide-[#1A211D]/10 border-y border-[#1A211D]/10">
            {featuredItems.map((item) => (
              <li key={item.id} className="py-8">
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
                <p className="mt-3 max-w-2xl text-[14px] leading-[1.8] text-[#1A211D]/60">
                  {item.description}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-14 flex flex-col items-center gap-6 text-[#0F1714] sm:flex-row sm:justify-center sm:gap-14">
            <Link to="/thuc-don-lac-thai-mac-thi-buoi" className="link-line">
              Xem 42 trang Thực đơn Quận 1
            </Link>
            <Link to="/thuc-don-lac-thai-xuan-thuy" className="link-line">
              Xem 53 trang Thực đơn Thảo Điền
            </Link>
          </div>
        </div>
      </section>

      {/* 4. The two houses */}
      <section className="section">
        <div className="container-wide">
          <div className="max-w-2xl">
            <span className="eyebrow">Không gian</span>
            <h2 className="mt-6 font-serif text-4xl text-[#F3EDE2] sm:text-6xl">
              Hai Điểm Đến Sang Trọng Tại Sài Gòn
            </h2>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-16 md:grid-cols-2 md:gap-10">
            {branchCovers.map(({ branch, cover }) => (
              <Link key={branch.id} to={branch.spaceRoute} className="group block">
                <div className="zoom-frame aspect-[4/3] bg-[#141E1A]">
                  <img
                    src={cover.imageUrl}
                    alt={branch.shortName}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <h3 className="mt-8 font-serif text-3xl text-[#F3EDE2]">{branch.shortName}</h3>
                <p className="mt-3 text-[14px] text-[#F3EDE2]/55">{branch.address}</p>
                <span className="link-line mt-6 text-[#F3EDE2] group-hover:text-[#C9A96E]">
                  Xem không gian
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Gallery */}
      <section className="section border-t border-[#F3EDE2]/8 bg-[#0A100E]">
        <div className="container-wide">
          <span className="eyebrow">Hình ảnh</span>
          <h2 className="mt-6 font-serif text-4xl text-[#F3EDE2] sm:text-5xl">
            Từ gian bếp Lạc Thái
          </h2>

          <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8 md:gap-y-14">
            {homeGalleryItems.map((item, index) => (
              <button
                key={item.id}
                type="button"
                data-testid="home-gallery-item"
                onClick={() => lightbox.openAt(index)}
                className="group text-left"
              >
                <div className="zoom-frame aspect-[4/5]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <h3 className="mt-5 font-serif text-lg text-[#F3EDE2] transition-colors group-hover:text-[#C9A96E] sm:text-xl">
                  {item.title}
                </h3>
                <p className="mt-1.5 hidden text-[13px] leading-relaxed text-[#F3EDE2]/50 sm:block">
                  {item.caption}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Journal */}
      <section className="section">
        <div className="container-wide">
          <div className="flex items-end justify-between gap-6">
            <div>
              <span className="eyebrow">Tạp chí</span>
              <h2 className="mt-6 font-serif text-4xl text-[#F3EDE2] sm:text-5xl">
                Tin Tức & Văn Hóa Ẩm Thực Thái
              </h2>
            </div>
            <Link to="/blog" className="link-line hidden shrink-0 text-[#F3EDE2] sm:inline-block">
              Tất cả bài viết
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-14 md:grid-cols-3 md:gap-8">
            {latestPosts.map((post) => (
              <Link key={post.id} to={`/tin-tuc/${post.slug}`} className="group block">
                <div className="zoom-frame aspect-[4/3]">
                  <img
                    src={post.thumbnailUrl}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C9A96E]">
                  {post.publishedDate}
                </p>
                <h3 className="mt-3 font-serif text-2xl leading-snug text-[#F3EDE2] transition-colors group-hover:text-[#C9A96E] line-clamp-2">
                  {post.title}
                </h3>
                <p className="mt-3 text-[14px] leading-[1.8] text-[#F3EDE2]/55 line-clamp-3">
                  {post.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <LightboxModal
        isOpen={lightbox.isOpen}
        items={homeGalleryItems}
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
