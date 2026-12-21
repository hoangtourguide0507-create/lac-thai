import { BranchId, BranchMenuPageItem, StandardizedImageMeta } from '../domain/models';
import menus from '../content/branch-menus.json';
import { resolveAssets } from './media';

export const STANDARD_MENU_IMAGE_SPEC: StandardizedImageMeta = {
  format: 'webp',
  quality: 85,
  aspectRatio: '3:4',
  aspectRatioNumeric: 0.75,
  width: 1600,
  height: 2133,
  thumbnailWidth: 600,
  thumbnailHeight: 800,
  fitMode: 'contain',
  backgroundHex: '#0B1F17',
};

type StoredMenuPage = Omit<BranchMenuPageItem, 'imageMeta'>;

/**
 * Menu pages of each branch, in reading order.
 * Edited from /admin (Thực đơn) or src/content/branch-menus.json.
 */
export const INITIAL_BRANCH_MENUS: Record<BranchId, BranchMenuPageItem[]> = Object.fromEntries(
  Object.entries(resolveAssets(menus as Record<BranchId, StoredMenuPage[]>)).map(
    ([branchId, pages]) => [
      branchId,
      pages.map((page) => ({ ...page, imageMeta: { ...STANDARD_MENU_IMAGE_SPEC } })),
    ]
  )
) as Record<BranchId, BranchMenuPageItem[]>;
