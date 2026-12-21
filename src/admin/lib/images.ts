/**
 * Photos chosen in /admin are resized and converted to WebP in the browser before
 * they are saved, so the website stays fast whatever the camera size.
 */

export interface ImagePreset {
  label: string;
  /** Output box. With fit 'inside' the photo keeps its ratio and fits within it. */
  width: number;
  height: number;
  fit: 'cover' | 'contain' | 'inside';
  quality: number;
  background?: string;
  thumbnail?: { width: number; height: number };
}

export const IMAGE_PRESETS = {
  /** Blog cover and photos inside articles. */
  blog: { label: 'Ảnh bài viết', width: 1600, height: 1600, fit: 'inside', quality: 0.82 },
  /** Gallery, page covers, dishes. */
  photo: { label: 'Ảnh', width: 2000, height: 2000, fit: 'inside', quality: 0.82 },
  /** One page of a printed menu: 3:4, text kept sharp, with a small preview. */
  menu: {
    label: 'Trang thực đơn',
    width: 1600,
    height: 2133,
    fit: 'contain',
    quality: 0.85,
    background: '#0B1F17',
    thumbnail: { width: 600, height: 800 },
  },
} satisfies Record<string, ImagePreset>;

export type PresetName = keyof typeof IMAGE_PRESETS;

export interface DrawPlan {
  canvasWidth: number;
  canvasHeight: number;
  /** Where the photo is drawn on the canvas. */
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

/** Works out canvas size and placement for a photo of srcW × srcH. Never enlarges. */
export function planDraw(srcW: number, srcH: number, box: { width: number; height: number; fit: ImagePreset['fit'] }): DrawPlan {
  if (box.fit === 'inside') {
    const scale = Math.min(1, box.width / srcW, box.height / srcH);
    const w = Math.round(srcW * scale);
    const h = Math.round(srcH * scale);
    return { canvasWidth: w, canvasHeight: h, dx: 0, dy: 0, dw: w, dh: h };
  }
  const scale =
    box.fit === 'cover'
      ? Math.max(box.width / srcW, box.height / srcH)
      : Math.min(box.width / srcW, box.height / srcH);
  const dw = Math.round(srcW * scale);
  const dh = Math.round(srcH * scale);
  return {
    canvasWidth: box.width,
    canvasHeight: box.height,
    dx: Math.round((box.width - dw) / 2),
    dy: Math.round((box.height - dh) / 2),
    dw,
    dh,
  };
}

/** "Ảnh Món Gà (1).JPG" -> "anh-mon-ga-1" */
export function fileBaseName(fileName: string): string {
  const base = fileName
    .replace(/\.[^.]+$/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return base || 'anh';
}

/** Where a new photo is stored, e.g. media/uploads/admin/2026-12/anh-mon-ga-k3x9.webp */
export function uploadPath(fileName: string, now: Date = new Date(), suffix: string = Math.random().toString(36).slice(2, 6)): string {
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return `media/uploads/admin/${month}/${fileBaseName(fileName)}-${suffix}.webp`;
}

export function thumbnailPathFor(path: string): string {
  return path.replace(/\.webp$/, '-thumb.webp');
}

export interface ProcessedImage {
  base64: string;
  dataUrl: string;
  width: number;
  height: number;
}

/* c8 ignore start -- needs a real browser canvas; covered by the manual check in the PR */
async function render(bitmap: ImageBitmap, box: ImagePreset, quality: number): Promise<ProcessedImage> {
  const plan = planDraw(bitmap.width, bitmap.height, box);
  const canvas = document.createElement('canvas');
  canvas.width = plan.canvasWidth;
  canvas.height = plan.canvasHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');
  if (box.background) {
    ctx.fillStyle = box.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, plan.dx, plan.dy, plan.dw, plan.dh);
  const dataUrl = canvas.toDataURL('image/webp', quality);
  if (!dataUrl.startsWith('data:image/webp')) {
    throw new Error('Trình duyệt này không lưu được ảnh WebP. Vui lòng dùng Chrome, Edge hoặc Safari mới.');
  }
  return { dataUrl, base64: dataUrl.split(',')[1], width: canvas.width, height: canvas.height };
}

export async function processImage(file: File, preset: ImagePreset): Promise<{ main: ProcessedImage; thumb?: ProcessedImage }> {
  if (!file.type.startsWith('image/')) throw new Error('Tệp được chọn không phải là ảnh.');
  const bitmap = await createImageBitmap(file);
  try {
    if (Math.max(bitmap.width, bitmap.height) < 400) {
      throw new Error('Ảnh quá nhỏ (cạnh dài dưới 400px), sẽ bị mờ trên website.');
    }
    const main = await render(bitmap, preset, preset.quality);
    const thumb = preset.thumbnail
      ? await render(bitmap, { ...preset, ...preset.thumbnail }, preset.quality)
      : undefined;
    return { main, thumb };
  } finally {
    bitmap.close();
  }
}
/* c8 ignore stop */
