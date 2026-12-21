import React from 'react';

export interface SaveBarProps {
  dirty: boolean;
  saving: boolean;
  error: string;
  issues: string[];
  savedAt: Date | null;
  onSave: () => void;
  onDiscard: () => void;
  saveLabel?: string;
}

/** Sticky bar with the save button, problems to fix and the result of the last save. */
export const SaveBar: React.FC<SaveBarProps> = ({ dirty, saving, error, issues, savedAt, onSave, onDiscard, saveLabel = 'Lưu & đăng lên website' }) => (
  <div className="sticky bottom-0 z-10 -mx-4 mt-8 border-t border-stone-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
    {issues.length > 0 && (
      <div role="alert" className="mb-3 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
        <p className="font-semibold">Cần sửa trước khi lưu:</p>
        <ul className="mt-1 list-disc pl-5">
          {issues.slice(0, 8).map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>
    )}
    {error && (
      <p role="alert" className="mb-3 rounded-md bg-red-50 p-3 text-sm text-red-800">
        {error}
      </p>
    )}
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className="adm-btn-primary" disabled={!dirty || saving} onClick={onSave}>
        {saving ? 'Đang lưu…' : saveLabel}
      </button>
      {dirty && !saving && (
        <button type="button" className="adm-btn" onClick={onDiscard}>
          Hủy thay đổi
        </button>
      )}
      <span className="text-sm text-stone-600" aria-live="polite">
        {saving
          ? ''
          : dirty
            ? 'Có thay đổi chưa lưu.'
            : savedAt
              ? `Đã lưu lúc ${savedAt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}. Website sẽ cập nhật sau khoảng 2–3 phút.`
              : 'Không có thay đổi.'}
      </span>
    </div>
  </div>
);
