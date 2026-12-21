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

/**
 * Content files in src/content/*.json (edited from the /admin page) store
 * site images as paths relative to the site root, e.g. "media/uploads/x.jpg".
 * This turns such a path into a URL under the current base path.
 * Full URLs (https://...) are left as they are.
 */
export function assetUrl(path: string): string {
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  return `${base}${path.replace(/^\/+/, '')}`;
}

/** Deep copy of a content value with every "media/..." string turned into a URL. */
export function resolveAssets<T>(value: T): T {
  if (typeof value === 'string') {
    return (value.startsWith('media/') ? assetUrl(value) : value) as T;
  }
  if (Array.isArray(value)) return value.map((v) => resolveAssets(v)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, resolveAssets(v)])
    ) as T;
  }
  return value;
}
