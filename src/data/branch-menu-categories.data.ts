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
