/**
 * Images copied from the old lacthai.vn server live in public/media/
 * (same folder layout as the old https://lacthai.vn/www/...).
 * Serving them from this site keeps every photo working after the
 * lacthai.vn domain is pointed at GitHub Pages, and under any base path.
 *
 * mediaUrl('uploads/images/Pad%20Thai.jpg') -> '/media/uploads/images/Pad%20Thai.jpg'
 */
const base: string = import.meta.env?.BASE_URL ?? '/';

export function mediaUrl(path: string): string {
  return `${base}media/${path.replace(/^\/+/, '')}`;
}
