import React from 'react';
import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const NotFoundPage: React.FC = () => {
  useDocumentMeta({
    title: '404 — Không tìm thấy trang | Nhà hàng Lạc Thái',
  });

  return (
    <section className="container-narrow py-32 text-center lg:py-44">
      <span className="eyebrow">Lỗi 404</span>
      <h1 className="mt-6 font-serif text-4xl text-[#F3EDE2] sm:text-5xl">
        Trang bạn tìm kiếm không tồn tại
      </h1>
      <span className="rule mx-auto mt-8" />
      <p className="mx-auto mt-8 max-w-md text-[15px] leading-[1.85] text-[#F3EDE2]/60">
        Đường dẫn có thể đã thay đổi. Quý khách có thể quay về Trang chủ hoặc Đặt bàn trực tuyến bên dưới.
      </p>
      <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <Link to="/" className="btn-line">
          Về Trang chủ
        </Link>
        <Link to="/dat-ban" className="btn-gold">
          Đặt bàn trực tuyến
        </Link>
      </div>
    </section>
  );
};
