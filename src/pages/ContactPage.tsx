import React from 'react';
import { Link } from 'react-router-dom';
import { BRANCHES, BRAND_INFO } from '../data/branches.data';
import { BARS } from '../data/bars.data';
import { SITE_PAGES } from '../data/site-pages.data';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { OpeningHours } from '../components/common/OpeningHours';

export const ContactPage: React.FC = () => {
  const page = SITE_PAGES.contact;
  useDocumentMeta({
    title: page.metaTitle,
    description: page.metaDescription,
  });

  return (
    <div>
      <section className="pb-16 pt-20 lg:pb-24 lg:pt-28">
        <div className="container-narrow hero-copy text-center">
          <span className="eyebrow">{page.eyebrow}</span>
          <h1 className="mt-6 font-serif text-[44px] leading-[1.05] text-[#F3EDE2] sm:text-6xl">
            {page.title}
          </h1>
          <span className="rule mx-auto mt-8" />
          <p className="mx-auto mt-8 max-w-xl text-[15px] leading-[1.85] text-[#F3EDE2]/65">
            {page.intro}
          </p>
        </div>
      </section>

      <section className="section !pt-0">
        <div className="container-wide grid grid-cols-1 gap-20 md:grid-cols-2 md:gap-12">
          {BRANCHES.map((branch) => (
            <article key={branch.id}>
              <div className="h-80 overflow-hidden bg-[#141E1A]">
                <iframe
                  title={`Bản đồ ${branch.name}`}
                  src={branch.mapEmbedUrl}
                  className="h-full w-full border-0 grayscale-[0.85] contrast-[1.05]"
                  loading="lazy"
                />
              </div>
              <h2 className="mt-10 font-serif text-3xl text-[#F3EDE2]">{branch.name}</h2>
              <dl className="mt-8 border-b border-[#F3EDE2]/12">
                <div className="info-row">
                  <dt>Địa chỉ</dt>
                  <dd className="text-[#F3EDE2]/80">
                    {branch.address} ({branch.legacyContactAddress})
                  </dd>
                </div>
                <div className="info-row">
                  <dt>Điện thoại</dt>
                  <dd>
                    <a href={`tel:${branch.hotlineTel}`} className="text-[#F3EDE2] hover:text-[#C9A96E]">
                      {branch.hotline}
                    </a>
                  </dd>
                </div>
                <div className="info-row">
                  <dt>Giờ mở cửa</dt>
                  <dd className="text-[#F3EDE2]/80">
                    <OpeningHours schedule={branch.openingSchedule} />
                  </dd>
                </div>
                <div className="info-row">
                  <dt>Email</dt>
                  <dd className="text-[#F3EDE2]/80">{BRAND_INFO.email}</dd>
                </div>
              </dl>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link to={`/dat-ban?chi-nhanh=${branch.id}`} className="btn-gold">
                  Đặt bàn tại chi nhánh này
                </Link>
                <Link to={branch.menuRoute} className="btn-line">
                  Xem Thực đơn
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="container-wide mt-24 grid grid-cols-1 gap-16 md:grid-cols-2 md:gap-12">
          {BARS.map((bar) => (
            <article key={bar.id}>
              <h2 className="font-serif text-3xl text-[#F3EDE2]">{bar.name}</h2>
              <dl className="mt-8 border-b border-[#F3EDE2]/12">
                <div className="info-row">
                  <dt>Địa chỉ</dt>
                  <dd className="text-[#F3EDE2]/80">{bar.address}</dd>
                </div>
                <div className="info-row">
                  <dt>Điện thoại</dt>
                  <dd>
                    <a href={`tel:${bar.hotlineTel}`} className="text-[#F3EDE2] hover:text-[#C9A96E]">
                      {bar.hotline}
                    </a>
                  </dd>
                </div>
                <div className="info-row">
                  <dt>Giờ mở cửa</dt>
                  <dd className="text-[#F3EDE2]/80">
                    <OpeningHours schedule={bar.openingSchedule} />
                  </dd>
                </div>
              </dl>
              <div className="mt-10 flex flex-wrap gap-4">
                <a href={bar.mapUrl} target="_blank" rel="noreferrer" className="btn-gold">
                  Chỉ đường
                </a>
                {bar.menuRoute && (
                  <Link to={bar.menuRoute} className="btn-line">
                    Xem Thực đơn
                  </Link>
                )}
                {bar.websiteUrl && (
                  <a href={bar.websiteUrl} target="_blank" rel="noreferrer" className="btn-line">
                    Xem website
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
