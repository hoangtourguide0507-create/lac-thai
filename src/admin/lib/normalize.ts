import type { ContentKey } from '../../content/content-schemas';
import { normalizeBlogDates } from '../../services/blog-ingestion.service';

/**
 * Fields the editor fills in by itself, so the person editing only types each fact
 * once (e.g. the price "220.000 đ" is written from 220000).
 */

type Json = any; // content files are plain JSON

export const formatVnd = (n: number): string => `${Math.round(n).toLocaleString('vi-VN').replace(/,/g, '.')} đ`;

export const telFromHotline = (hotline: string): string => hotline.replace(/[^\d+]/g, '');

export const openingSummary = (schedule: Array<{ days: string; slots: string[] }>): string =>
  schedule.map((p) => `${p.days}: ${p.slots.join(' & ')}`).join(' | ');

/** Field names that are filled in automatically, per file: hidden in the editor. */
export const DERIVED_FIELDS: Partial<Record<ContentKey, string[]>> = {
  'featured-menu': ['priceFormatted'],
  branches: ['hotlineTel', 'openingHours'],
  bars: ['hotlineTel'],
  galleries: ['thumbnailUrl', 'branchId'],
  'branch-menus': ['pageNumber', 'branchId', 'width', 'height'],
  'blog-posts': ['publishedDate'],
};

export function normalizeContent(key: ContentKey, value: Json): Json {
  const v = structuredClone(value);
  switch (key) {
    case 'featured-menu':
      for (const item of v) item.priceFormatted = formatVnd(Number(item.priceVnd) || 0);
      break;
    case 'branches':
      for (const b of v) {
        b.hotlineTel = telFromHotline(b.hotline);
        b.openingHours = openingSummary(b.openingSchedule);
      }
      break;
    case 'bars':
      for (const b of v) b.hotlineTel = telFromHotline(b.hotline);
      break;
    case 'galleries':
      for (const img of v) {
        img.thumbnailUrl = img.imageUrl;
        const branch = /^space-(.+)$/.exec(img.category)?.[1];
        if (branch) img.branchId = branch;
        else delete img.branchId;
      }
      break;
    case 'branch-menus':
      for (const [branchId, pages] of Object.entries(v) as Array<[string, Json[]]>) {
        pages.forEach((p, i) => {
          p.pageNumber = i + 1;
          p.branchId = branchId;
          // New pages have no size yet; the site then uses the picture's own.
          if (!p.width || !p.height) {
            delete p.width;
            delete p.height;
          }
          if (!p.thumbnailUrl) p.thumbnailUrl = p.imageUrl;
        });
      }
      break;
    case 'blog-posts':
      for (const post of v) {
        // The editor's date picker sets publishedIso; the site shows publishedDate.
        const dates = normalizeBlogDates(post.publishedIso || post.publishedDate);
        post.publishedDate = dates.publishedDate;
        post.publishedIso = dates.publishedIso;
      }
      break;
  }
  return v;
}

/** A blank copy of an item, used when adding a new entry to a list. */
export function blankLike(
  template: Json,
  newId: () => string = () => `moi-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
): Json {
  if (Array.isArray(template)) return [];
  if (template && typeof template === 'object') {
    const out: Record<string, Json> = {};
    for (const [k, val] of Object.entries(template)) {
      if (k === 'id') out[k] = newId();
      else if (['category', 'section', 'type', 'branchId', 'route', 'menuRoute', 'spaceRoute'].includes(k)) out[k] = val;
      else out[k] = blankLike(val, newId);
    }
    return out;
  }
  if (typeof template === 'number') return 0;
  if (typeof template === 'boolean') return false;
  return '';
}
