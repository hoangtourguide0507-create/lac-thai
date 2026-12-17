import { BranchId, BranchMenuCategory } from '../domain/models';
import { mediaUrl } from './media';

/**
 * Branches listed here show their menu as photo cards (one card per menu book)
 * instead of the plain "Tất cả / Món ăn / Thức uống" filter.
 * Branches not listed keep the plain filter.
 *
 * To fill a category, add pages with its section to src/data/branch-menus.data.ts
 * (e.g. section 'lost-art' for BY THE LOST ART).
 */
export const BRANCH_MENU_CATEGORIES: Partial<Record<BranchId, BranchMenuCategory[]>> = {
  'xuan-thuy': [
    {
      id: 'mon-thai',
      title: 'Món Thái',
      ctaLabel: 'Xem thực đơn',
      coverImageUrl: mediaUrl('menu-cards/mon-thai.webp'),
      coverAlt: 'Bàn tiệc món Thái tại Lạc Thái',
      sections: ['food', 'promo'],
    },
    {
      id: 'lost-art',
      title: 'By The Lost Art',
      ctaLabel: 'Xem thực đơn',
      coverImageUrl: mediaUrl('menu-cards/lost-art.webp'),
      coverAlt: 'Quầy bar sân vườn Lạc Thái Xuân Thủy',
      sections: ['lost-art'],
      comingSoonNote:
        'Thực đơn By The Lost Art đang được hoàn thiện và sẽ sớm có mặt tại đây. Quý khách vui lòng liên hệ hotline để được giới thiệu trực tiếp.',
    },
    {
      id: 'drink-list',
      title: 'Drink List',
      ctaLabel: 'Xem thực đơn',
      coverImageUrl: mediaUrl('menu-cards/drink-list.webp'),
      coverAlt: 'Cocktail Tomyum đặc trưng của Lạc Thái',
      sections: ['drinks'],
      comingSoonNote:
        'Drink List đang được cập nhật và sẽ sớm có mặt tại đây. Quý khách vui lòng liên hệ hotline để được giới thiệu trực tiếp.',
    },
  ],
};

export function getBranchMenuCategories(branchId: BranchId): BranchMenuCategory[] {
  return BRANCH_MENU_CATEGORIES[branchId] ?? [];
}
