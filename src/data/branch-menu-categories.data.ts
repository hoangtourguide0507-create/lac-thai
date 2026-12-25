import { BranchId, BranchMenuCategory } from '../domain/models';
import categories from '../content/branch-menu-categories.json';
import { resolveAssets } from './media';

/**
 * Branches listed here show their menu as photo cards (one card per menu book)
 * instead of the plain "Tất cả / Món ăn / Thức uống" filter.
 * Branches not listed keep the plain filter.
 *
 * Edited from /admin (Thực đơn) or src/content/branch-menu-categories.json.
 * To fill a category, add pages with its section to src/content/branch-menus.json.
 */
export const BRANCH_MENU_CATEGORIES: Partial<Record<BranchId, BranchMenuCategory[]>> =
  resolveAssets(categories as Partial<Record<BranchId, BranchMenuCategory[]>>);

export function getBranchMenuCategories(branchId: BranchId): BranchMenuCategory[] {
  return BRANCH_MENU_CATEGORIES[branchId] ?? [];
}

/**
 * Menu books with an address of their own, by category id. Facebook and Zalo read a
 * link's picture and title from the page's HTML file, and the hosting serves the same
 * file whatever follows the "?" — so ?muc=<id> links cannot have their own preview.
 * Pictures and titles for these addresses are set in scripts/postbuild-pages.mjs.
 */
export const MENU_BOOK_ROUTES: Record<string, string> = {
  'lost-art': '/menu-by-the-lost-art',
  'drink-list': '/menu-drink-list',
};
