import pages from '../content/pages.json';
import { resolveAssets } from './media';

/**
 * Headings, intros, photos and SEO titles of each page.
 * Edited from /admin (Nội dung trang) or src/content/pages.json.
 */
export const SITE_PAGES = resolveAssets(pages);
export type SitePages = typeof pages;
