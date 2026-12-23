import type { ContentKey } from '../content/content-schemas';
import blogPosts from '../content/blog-posts.json';
import pages from '../content/pages.json';
import brand from '../content/brand.json';
import branches from '../content/branches.json';
import bars from '../content/bars.json';
import galleries from '../content/galleries.json';
import featuredMenu from '../content/featured-menu.json';
import branchMenus from '../content/branch-menus.json';
import branchMenuCategories from '../content/branch-menu-categories.json';
import legal from '../content/legal.json';

/**
 * The content as it was when this version of the site was built. Used to check that
 * page texts keep every field the code reads, and as the model for new list items.
 */
export const REFERENCE_CONTENT: Record<ContentKey, unknown> = {
  'blog-posts': blogPosts,
  pages,
  brand,
  branches,
  bars,
  galleries,
  'featured-menu': featuredMenu,
  'branch-menus': branchMenus,
  'branch-menu-categories': branchMenuCategories,
  legal,
};
