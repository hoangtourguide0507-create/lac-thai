import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND_INFO, BRANCHES } from '../data/branches.data';
import { defaultMenuService } from '../services/menu.service';
import { defaultBlogService } from '../services/blog.service';
import { GALLERY_IMAGES } from '../data/galleries.data';
import { FeaturedItemCategory } from '../domain/models';
import { ParallaxSection, ParallaxLayer } from '../components/parallax/ParallaxSection';
import { SunburstMotif } from '../components/decor/SunburstMotif';
import { Marquee } from '../components/decor/Marquee';
import { BRAND_ASSETS } from '../data/brand-assets.data';
import { useLightbox } from '../hooks/useLightbox';
import { LightboxModal } from '../components/common/LightboxModal';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const tabClass = (active: boolean) =>
  `rounded-full px-7 py-2.5 font-serif text-xl italic sm:text-2xl transition-colors duration-300 ${
    active
      ? 'bg-[#0F1714] text-[#F3EDE2]'
      : 'text-[#0F1714]/55 hover:text-[#0F1714]'
  }`;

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
  const ribbonDishes = [
    ...defaultMenuService.getFeaturedItems('signature'),
    ...defaultMenuService.getFeaturedItems('drinks'),
  ].map((item) => item.nameVi);

  return (
    <div>
      {/* 1. Hero — full-bleed photograph, headline set low and left */}
      <ParallaxSection
        backgroundImageUrl="https://lacthai.vn/www/uploads/images/Cover%20website.jpg"
        speedFactor={0.22}
        overlayClassName="bg-gradient-to-t from-[#0A100E] via-[#0A100E]/55 to-[#0A100E]/30"
        className="hero-cinematic flex min-h-[calc(100svh-84px)] items-end"
        showThaiLeaves
      >
        <div className="mx-auto w-full max-w-[1320px] px-6 pb-16 pt-40 lg:px-10 lg:pb-24">
          <div className="hero-reveal max-w-4xl">
            <p className="text-[13px] tracking-wide text-[#C9A96E]">
              {BRAND_INFO.heritageBadge}
            </p>
            <h1 className="mt-6 font-serif text-[52px] leading-[0.98] sm:text-7xl lg:text-[112px] text-[#F3EDE2]">
              {BRAND_INFO.taglineVi}
            </h1>
            <p className="mt-8 max-w-xl text-base leading-[1.75] text-[#F3EDE2]/75 sm:text-lg">
              {BRAND_INFO.heroQuoteVi}
            </p>
            <div className="mt-11 flex flex-wrap items-center gap-x-10 gap-y-5">
              <Link
                to="/dat-ban"
                className="rounded-full bg-[#C9A96E] px-9 py-4 text-[14px] tracking-wide text-[#0A100E] transition-colors duration-300 hover:bg-[#DCC497]"
              >
                Đặt bàn ngay
              </Link>
              <Link
                to="/thuc-don"
                className="border-b border-[#F3EDE2]/40 pb-1 text-[13px] tracking-wide text-[#F3EDE2] transition-colors duration-300 hover:border-[#C9A96E] hover:text-[#C9A96E]"
              >
                Khám phá Thực đơn
              </Link>
            </div>
          </div>
          <div className="absolute bottom-10 right-6 hidden flex-col items-center gap-3 lg:right-10 lg:flex" aria-hidden="true">
            <span className="text-[11px] tracking-[0.3em] text-[#F3EDE2]/50 [writing-mode:vertical-rl]">CUỘN XUỐNG</span>
            <span className="scroll-cue" />
          </div>
        </div>
      </ParallaxSection>

      <Marquee items={ribbonDishes} separatorSrc={BRAND_ASSETS.logoMark} />

      {/* 2. Philosophy & story */}
      <section className="mx-auto max-w-[1320px] px-6 py-24 lg:px-10 lg:py-36">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <p className="font-serif italic text-[56px] leading-[0.95] text-[#C9A96E] sm:text-7xl lg:text-[88px]">
              {BRAND_INFO.philosophyQuote}
            </p>
            <div className="mt-12 max-w-lg space-y-5">
              <h2 className="font-serif text-3xl text-[#F3EDE2] sm:text-[40px]">
                Đánh thức ngũ vị Thái Lan giữa lòng Sài Gòn
              </h2>
              {BRAND_INFO.aboutParagraphs.slice(0, 2).map((paragraph, idx) => (
                <p key={idx} className="text-[15px] leading-[1.85] text-[#F3EDE2]/68">
                  {paragraph}
                </p>
              ))}
            </div>

            <dl className="mt-12 grid max-w-lg grid-cols-2 border-t border-[#C9A96E]/20">
              <div className="border-r border-[#C9A96E]/20 py-6 pr-6">
                <dt className="font-serif text-5xl text-[#F3EDE2]">1999</dt>
                <dd className="mt-2 text-[13px] leading-relaxed text-[#F3EDE2]/60">
                  Năm Lạc Thái đón những thực khách đầu tiên
                </dd>
              </div>
              <div className="py-6 pl-6">
                <dt className="font-serif text-5xl text-[#F3EDE2]">25+</dt>
                <dd className="mt-2 text-[13px] leading-relaxed text-[#F3EDE2]/60">
                  Năm danh tiếng, cùng đầu bếp Thái bản xứ — Best Thai food in Viet Nam
                </dd>
              </div>
            </dl>

            <Link
              to="/ve-chung-toi"
              className="mt-8 inline-block border-b border-[#C9A96E]/50 pb-1 text-[13px] tracking-wide text-[#C9A96E] transition-colors hover:border-[#C9A96E]"
            >
              Câu chuyện Lạc Thái
            </Link>
          </div>

          <ParallaxLayer speedFactor={-0.06} className="relative lg:col-span-5 lg:col-start-8">
            <img
              src={homeGalleryItems[0].imageUrl}
              alt={homeGalleryItems[0].title}
              loading="lazy"
              data-curtain
              className="aspect-[4/5] w-full rounded-t-full object-cover"
            />
            <div className="octa-frame relative -mt-28 ml-auto w-[58%] sm:-ml-14 lg:-ml-24">
              <img
                src={homeGalleryItems[1].imageUrl}
                alt={homeGalleryItems[1].title}
                loading="lazy"
                data-curtain
                className="octagon aspect-[4/3] w-full object-cover"
              />
            </div>
            <SunburstMotif className="absolute -left-10 -top-10 w-48 text-[#C9A96E]/25" />
          </ParallaxLayer>
        </div>
      </section>

      {/* 3. Featured menu — set like a printed menu card */}
      <section className="dome-top relative bg-[#F3EDE2] pb-24 pt-32 text-[#1F2622] lg:pb-32 lg:pt-44">
        <div className="mx-auto max-w-[1160px] px-6 lg:px-10">
          <div className="text-center">
            <SunburstMotif className="mx-auto mb-6 w-28 text-[#8E3B2E]/45" />
            <h2 className="font-serif text-4xl text-[#0F1714] sm:text-6xl">
              Món Ngon Đặc Sắc & Thức Uống
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-[15px] leading-[1.8] text-[#1F2622]/65">
              Chua thanh, cay nồng, mặn đậm và ngọt dịu — năm vị cân bằng trong từng món.
            </p>
            <div className="draw-rule mx-auto mt-8 w-48" aria-hidden="true" />

            <div className="mt-12 inline-flex items-center gap-1 rounded-full border border-[#0F1714]/15 p-1.5">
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

          <ul className="mt-16 grid grid-cols-1 gap-x-16 gap-y-12 md:grid-cols-2">
            {featuredItems.map((item) => (
              <li key={item.id} className="flex gap-6">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.nameVi}
                    loading="lazy"
                    className="plate h-20 w-20 shrink-0 rounded-full object-cover ring-1 ring-[#C9A96E]/50 ring-offset-4 ring-offset-[#F3EDE2] sm:h-28 sm:w-28"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
                    <h3 className="dish-name font-serif text-[21px] leading-snug text-[#0F1714] sm:text-[23px]">
                      {item.nameVi}
                    </h3>
                    <span aria-hidden="true" className="menu-leader hidden sm:block" />
                    <span className="shrink-0 text-[14px] tabular-nums text-[#0F1714]">
                      {item.priceFormatted}
                    </span>
                  </div>
                  {item.nameEnOrThai && (
                    <p className="mt-1 font-serif italic text-[17px] text-[#8E3B2E]">
                      {item.nameEnOrThai}
                    </p>
                  )}
                  <p className="mt-2 text-[14px] leading-[1.75] text-[#1F2622]/65">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-20 flex flex-col items-center gap-4 border-t border-[#0F1714]/12 pt-12 sm:flex-row sm:justify-center sm:gap-12">
            <Link
              to="/thuc-don-lac-thai-mac-thi-buoi"
              className="border-b border-[#0F1714]/40 pb-1 text-[13px] tracking-wide text-[#0F1714] transition-colors hover:border-[#8E3B2E] hover:text-[#8E3B2E]"
            >
              Xem 42 trang Thực đơn Quận 1
            </Link>
            <Link
              to="/thuc-don-lac-thai-xuan-thuy"
              className="border-b border-[#0F1714]/40 pb-1 text-[13px] tracking-wide text-[#0F1714] transition-colors hover:border-[#8E3B2E] hover:text-[#8E3B2E]"
            >
              Xem 53 trang Thực đơn Thảo Điền
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Two houses & gallery */}
      <section className="mx-auto max-w-[1320px] px-6 py-24 lg:px-10 lg:py-36">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <h2 className="font-serif text-4xl text-[#F3EDE2] sm:text-6xl lg:col-span-7">
            Hai Điểm Đến Sang Trọng Tại Sài Gòn
          </h2>
          <div className="grid grid-cols-2 gap-8 lg:col-span-5">
            {BRANCHES.map((b) => (
              <Link
                key={b.id}
                to={b.spaceRoute}
                className="octa-frame group block text-center"
              >
                <span className="block px-3 pt-3 font-serif text-lg text-[#F3EDE2] transition-colors group-hover:text-[#C9A96E]">
                  {b.shortName}
                </span>
                <span className="block pb-3 pt-1 text-[12px] text-[#C9A96E]/80">Xem không gian</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:auto-rows-[320px]">
          {homeGalleryItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              data-testid="home-gallery-item"
              onClick={() => lightbox.openAt(index)}
              className={`frame-glow group relative overflow-hidden text-left ${
                index === 0
                  ? 'col-span-2 aspect-[4/3] rounded-t-[999px] rounded-b-[28px] lg:row-span-2 lg:aspect-auto'
                  : 'aspect-square rounded-[28px] lg:aspect-auto'
              }`}
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0A100E]/85 via-transparent to-transparent p-5 opacity-90 transition-opacity group-hover:opacity-100">
                <h3 className="font-serif text-xl text-[#F3EDE2]">{item.title}</h3>
                <p className="mt-1 text-[12px] text-[#F3EDE2]/65">{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Journal */}
      <section className="border-t border-[#C9A96E]/12 bg-[#0A100E] py-24 lg:py-32">
        <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
          <div className="flex items-end justify-between gap-6">
            <h2 className="font-serif text-4xl text-[#F3EDE2] sm:text-5xl">
              Tin Tức & Văn Hóa Ẩm Thực Thái
            </h2>
            <Link
              to="/blog"
              className="hidden shrink-0 border-b border-[#C9A96E]/50 pb-1 text-[13px] tracking-wide text-[#C9A96E] sm:inline-block"
            >
              Tất cả bài viết
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-8">
            {latestPosts.map((post) => (
              <Link key={post.id} to={`/tin-tuc/${post.slug}`} className="group block">
                <div className="aspect-[4/3] overflow-hidden rounded-[28px]">
                  <img
                    src={post.thumbnailUrl}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <p className="mt-5 text-[12px] text-[#C9A96E]">{post.publishedDate}</p>
                <h3 className="mt-2 font-serif text-2xl leading-snug text-[#F3EDE2] transition-colors group-hover:text-[#C9A96E] line-clamp-2">
                  {post.title}
                </h3>
                <p className="mt-3 text-[14px] leading-[1.75] text-[#F3EDE2]/55 line-clamp-3">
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
