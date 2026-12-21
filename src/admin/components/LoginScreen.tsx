import React, { useState } from 'react';
import { REMEMBER_DAYS } from '../lib/tokenStore';

const NEW_TOKEN_URL =
  'https://github.com/settings/personal-access-tokens/new?name=Quan+tri+lacthai.vn&description=Trang+quan+tri+noi+dung+lacthai.vn&contents=write&actions=read';

export const LoginScreen: React.FC<{ error: string; checking: boolean; onSubmit: (token: string, remember: boolean) => void }> = ({ error, checking, onSubmit }) => {
  const [token, setToken] = useState('');
  const [remember, setRemember] = useState(false);
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-3xl font-semibold text-stone-900">Quản trị nội dung Lạc Thái</h1>
      <p className="mt-3 text-stone-600">
        Đăng nhập bằng mã truy cập GitHub của kho website. Mã chỉ được lưu trên trình duyệt này và tự xoá khi đóng trình duyệt, trừ khi anh chọn ghi nhớ.
      </p>
      <form
        className="mt-8 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (token.trim()) onSubmit(token.trim(), remember);
        }}
      >
        <label className="adm-field">
          <span className="adm-label">Mã truy cập (bắt đầu bằng github_pat_)</span>
          <input
            type="password"
            autoComplete="current-password"
            className="adm-input font-mono"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </label>
        <label className="flex items-start gap-2 text-sm text-stone-700">
          <input type="checkbox" className="mt-1" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>Ghi nhớ {REMEMBER_DAYS} ngày trên máy này (chỉ chọn trên máy riêng của anh)</span>
        </label>
        {error && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
        <button type="submit" className="adm-btn-primary w-full" disabled={checking || !token.trim()}>
          {checking ? 'Đang kiểm tra…' : 'Đăng nhập'}
        </button>
      </form>
      <details className="mt-10 rounded-md border border-stone-200 bg-white p-4 text-sm text-stone-700">
        <summary className="cursor-pointer font-medium">Lần đầu? Cách tạo mã truy cập (2 phút)</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>
            Mở{' '}
            <a className="text-emerald-800 underline" href={NEW_TOKEN_URL} target="_blank" rel="noreferrer">
              trang tạo mã của GitHub
            </a>{' '}
            (đăng nhập tài khoản chủ kho website).
          </li>
          <li>Expiration: chọn 90 ngày. Khi hết hạn, tạo mã mới theo đúng các bước này.</li>
          <li>Repository access: chọn “Only select repositories” rồi chọn kho lac-thai.</li>
          <li>Permissions → Repository: Contents = Read and write; Actions = Read-only.</li>
          <li>Bấm “Generate token”, sao chép mã và dán vào ô ở trên.</li>
        </ol>
        <p className="mt-3">
          Không gửi mã qua tin nhắn hay email. Nếu nghi bị lộ, xoá mã ngay ở{' '}
          <a className="text-emerald-800 underline" href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noreferrer">
            danh sách mã của GitHub
          </a>{' '}
          rồi tạo mã mới.
        </p>
      </details>
    </div>
  );
};
