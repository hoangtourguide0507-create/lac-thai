import React, { useRef, useState } from 'react';
import { useAdmin } from '../AdminContext';
import { ImagePreset, processImage, thumbnailPathFor, uploadPath } from '../lib/images';

export interface ImageFieldProps {
  label: string;
  value: string;
  preset: ImagePreset;
  /** `thumbnail` is set when the preset also made a small preview copy. */
  onChange: (path: string, thumbnail?: string) => void;
}

/** Shows a photo with a button to replace it from the computer or phone. */
export const ImageField: React.FC<ImageFieldProps> = ({ label, value, preset, onChange }) => {
  const { addUpload, previewUrl } = useAdmin();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const { main, thumb } = await processImage(file, preset);
      const path = uploadPath(file.name);
      addUpload(path, main);
      if (thumb) addUpload(thumbnailPathFor(path), thumb);
      onChange(path, thumb ? thumbnailPathFor(path) : undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="adm-field">
      <span className="adm-label">{label}</span>
      <div className="flex items-start gap-4">
        <div className="flex h-24 w-32 shrink-0 items-center justify-center overflow-hidden rounded-md border border-stone-200 bg-stone-100">
          {value ? (
            <img src={previewUrl(value)} alt={label} className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-stone-400">Chưa có ảnh</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" className="adm-btn" disabled={busy} onClick={() => inputRef.current?.click()}>
            {busy ? 'Đang xử lý ảnh…' : value ? 'Đổi ảnh' : 'Chọn ảnh'}
          </button>
          <span className="text-xs text-stone-500">
            Ảnh sẽ được tự thu gọn ({preset.label.toLowerCase()}) và lưu dạng WebP.
          </span>
          {error && <span className="text-xs text-red-700">{error}</span>}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          aria-label={`Chọn tệp cho ${label}`}
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
};
