import React from 'react';
import { Link } from 'react-router-dom';
import { Home, UtensilsCrossed } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export const NotFoundPage: React.FC = () => {
  useDocumentMeta({
    title: '404 — Không tìm thấy trang | Nhà hàng Lạc Thái',
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-28 text-center space-y-6">
      <span className="font-serif text-7xl font-normal text-[#C9A96E]">404</span>
      <h1 className="font-serif text-3xl font-normal text-[#F3EDE2]">
        Trang bạn tìm kiếm không tồn tại
      </h1>
      <p className="text-sm text-[#F3EDE2]/75">
        Đường dẫn có thể đã thay đổi. Quý khách có thể quay về Trang chủ hoặc Đặt bàn trực tuyến bên dưới.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-[3px] bg-[#C9A96E] px-6 py-3 text-xs font-bold text-[#0A100E]"
        >
          <Home className="h-4 w-4" />
          <span>Về Trang chủ</span>
        </Link>
        <Link
          to="/dat-ban"
          className="inline-flex items-center gap-2 rounded-[3px] border border-[#C9A96E] px-6 py-3 text-xs font-semibold text-[#C9A96E]"
        >
          <UtensilsCrossed className="h-4 w-4" />
          <span>Đặt bàn trực tuyến</span>
        </Link>
      </div>
    </div>
  );
};
