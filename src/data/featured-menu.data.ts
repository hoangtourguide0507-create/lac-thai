import { FeaturedMenuItem } from '../domain/models';
import items from '../content/featured-menu.json';
import { resolveAssets } from './media';

/** Edited from /admin (Món nổi bật) or src/content/featured-menu.json. */
export const FEATURED_MENU_ITEMS: FeaturedMenuItem[] = resolveAssets(items as FeaturedMenuItem[]);
