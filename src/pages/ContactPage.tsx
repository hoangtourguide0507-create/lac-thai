import React from 'react';
import { Link } from 'react-router-dom';
import { BRANCHES, BRAND_INFO } from '../data/branches.data';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { OpeningHours } from '../components/common/OpeningHours';

export const ContactPage: React.FC = () => {
  useDocumentMeta({
    title: 'Liên Hệ & Hệ Thống Chi Nhánh | Nhà hàng Lạc Thái',
    description:
      'Thông tin liên hệ, địa chỉ, bản đồ và hotline đặt bàn của hệ thống Nhà hàng Lạc Thái tại Quận 1 và Thảo Điền TP.HCM.',
  });

  return (
    <div>
      <section className="pb-16 pt-20 lg:pb-24 lg:pt-28">
        <div className="container-narrow hero-copy text-center">
          <span className="eyebrow">Contact & Locations</span>
          <h1 className="mt-6 font-serif text-[44px] leading-[1.05] text-[#F3EDE2] sm:text-6xl">
            Liên Hệ & Hệ Thống Chi Nhánh
          </h1>
          <span className="rule mx-auto mt-8" />
          <p className="mx-auto mt-8 max-w-xl text-[15px] leading-[1.85] text-[#F3EDE2]/65">
            {BRAND_INFO.name} luôn sẵn sàng lắng nghe và đón tiếp Quý thực khách tại 2 chi nhánh TP. Hồ Chí Minh.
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
                  <dd className="text-[#F3EDE2]/80">info@lacthai.com.vn</dd>
                </div>
              </dl>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link to="/dat-ban" className="btn-gold">
                  Đặt bàn tại chi nhánh này
                </Link>
                <Link to={branch.menuRoute} className="btn-line">
                  Xem Thực đơn
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
