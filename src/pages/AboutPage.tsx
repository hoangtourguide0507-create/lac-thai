import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND_INFO, BRANCHES } from '../data/branches.data';
import { GALLERY_IMAGES } from '../data/galleries.data';
import { SITE_PAGES } from '../data/site-pages.data';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { OpeningHours } from '../components/common/OpeningHours';
import { PageHero } from '../components/common/PageHero';

export const AboutPage: React.FC = () => {
  const page = SITE_PAGES.about;
  useDocumentMeta({
    title: page.metaTitle,
    description: page.metaDescription,
  });

  const highlightPhotos = GALLERY_IMAGES.slice(0, 4);

  return (
    <div>
      <PageHero
        eyebrow={BRAND_INFO.heritageBadge}
        title={page.heroTitle}
        imageUrl={page.heroImage}
        intro={
          <p>
            “{BRAND_INFO.philosophyQuote}” — {BRAND_INFO.taglineVi} ({BRAND_INFO.taglineEn})
          </p>
        }
      />

      {/* Story */}
      <section className="section">
        <div className="container-wide grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <span className="eyebrow">{page.storyEyebrow}</span>
            <h2 className="mt-6 font-serif text-4xl text-[#F3EDE2] sm:text-5xl">
              {page.storyTitle}
            </h2>
            <div className="mt-10 space-y-6">
              {BRAND_INFO.aboutParagraphs.map((para, index) => (
                <p key={index} className="text-[15px] leading-[1.95] text-[#F3EDE2]/70">
                  {para}
                </p>
              ))}
            </div>

            <dl className="mt-14 grid grid-cols-1 gap-10 border-t border-[#F3EDE2]/12 pt-10 sm:grid-cols-2">
              {page.pillars.map((pillar) => (
                <div key={pillar.title}>
                  <dt className="font-serif text-2xl text-[#F3EDE2]">{pillar.title}</dt>
                  <dd className="mt-3 text-[14px] leading-[1.8] text-[#F3EDE2]/55">
                    {pillar.text}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="grid grid-cols-2 gap-4 self-start lg:col-span-5 lg:col-start-8 lg:sticky lg:top-32">
            {highlightPhotos.map((img, i) => (
              <div
                key={img.id}
                className={`zoom-frame aspect-[3/4] ${i % 2 === 1 ? 'mt-12' : ''}`}
              >
                <img
                  src={img.imageUrl}
                  alt={img.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two branches */}
      <section className="section border-t border-[#F3EDE2]/8 bg-[#0A100E]">
        <div className="container-wide">
          <div className="max-w-2xl">
            <span className="eyebrow">{page.branchesEyebrow}</span>
            <h2 className="mt-6 font-serif text-4xl text-[#F3EDE2] sm:text-5xl">
              {page.branchesTitle}
            </h2>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-16 md:grid-cols-2 md:gap-12">
            {BRANCHES.map((branch) => (
              <article key={branch.id}>
                <h3 className="font-serif text-3xl text-[#F3EDE2]">{branch.name}</h3>
                <dl className="mt-8 border-b border-[#F3EDE2]/12">
                  <div className="info-row">
                    <dt>Địa chỉ</dt>
                    <dd className="text-[#F3EDE2]/80">{branch.address}</dd>
                  </div>
                  <div className="info-row">
                    <dt>Điện thoại</dt>
                    <dd className="text-[#F3EDE2]/80">{branch.hotline}</dd>
                  </div>
                  <div className="info-row">
                    <dt>Giờ mở cửa</dt>
                    <dd className="text-[#F3EDE2]/80">
                      <OpeningHours schedule={branch.openingSchedule} />
                    </dd>
                  </div>
                </dl>

                <ul className="mt-8 space-y-3 text-[14px] leading-[1.75] text-[#F3EDE2]/60">
                  {branch.highlights.map((hl) => (
                    <li key={hl} className="border-l border-[#C9A96E]/50 pl-4">
                      {hl}
                    </li>
                  ))}
                </ul>

                <div className="mt-10 flex flex-wrap gap-4">
                  <Link to={branch.spaceRoute} className="btn-line">
                    Khám phá Không gian
                  </Link>
                  <Link to={branch.menuRoute} className="btn-line">
                    Xem Thực đơn
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
