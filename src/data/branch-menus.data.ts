import { BranchId, BranchMenuPageItem, StandardizedImageMeta } from '../domain/models';
import { mediaUrl } from './media';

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

const MAC_THI_BUOI_RAW_URLS: Array<{ url: string; section: 'food' | 'drinks' | 'promo'; title: string }> = [
  ...Array.from({ length: 36 }, (_, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const suffix = [18, 33, 34, 35, 36].includes(idx + 1) ? '(1)' : '(2)';
    return {
      url: mediaUrl(`uploads/images/Art-${num}${suffix}.png`),
      section: 'food' as const,
      title: `Thực đơn Món ăn Mạc Thị Bưởi - Trang ${idx + 1}`,
    };
  }),
  {
    url: mediaUrl('uploads/images/Drink-01(2).png'),
    section: 'drinks',
    title: 'Thực đơn Thức uống Mạc Thị Bưởi - Trang 1',
  },
  {
    url: mediaUrl('uploads/images/Drink-02(1).png'),
    section: 'drinks',
    title: 'Thực đơn Thức uống Mạc Thị Bưởi - Trang 2',
  },
  {
    url: mediaUrl('uploads/images/Drink-03(2).png'),
    section: 'drinks',
    title: 'Thực đơn Thức uống Mạc Thị Bưởi - Trang 3',
  },
  {
    url: mediaUrl('uploads/images/Drink-04(1).png'),
    section: 'drinks',
    title: 'Thực đơn Thức uống Mạc Thị Bưởi - Trang 4',
  },
  {
    url: mediaUrl('uploads/images/Drink-06(1).png'),
    section: 'drinks',
    title: 'Thực đơn Thức uống Mạc Thị Bưởi - Trang 5',
  },
  {
    url: mediaUrl('uploads/images/image-20260330213727-1.png'),
    section: 'promo',
    title: 'Thực đơn Đặc biệt & Ưu đãi Mạc Thị Bưởi',
  },
];

type RawMenuEntry = {
  url: string;
  thumbnailUrl?: string;
  section: 'food' | 'drinks' | 'promo' | 'lost-art';
  title: string;
};

/** Page order of the Xuân Thủy DRINK LIST (files menu/xuan-thuy/drink-list/01..11.webp). */
const XUAN_THUY_DRINK_LIST_TITLES = [
  'Cocktails & Refreshments',
  'Cocktails & Refreshments (tiếp)',
  'Spirits Collection',
  'Spirits Collection (tiếp)',
  'Whisky Collection',
  'Whisky Collection (tiếp 1)',
  'Whisky Collection (tiếp 2)',
  'Whisky Collection (tiếp 3)',
  'Wine Collection',
  'Wine Collection (tiếp)',
  'Wine, Softdrink & Beer',
];

/** Page order of the Xuân Thủy BY THE LOST ART menu (files menu/xuan-thuy/lost-art/01..03-v2.webp). */
const XUAN_THUY_LOST_ART_TITLES = [
  'Dinner Menu · Starter',
  'Dinner Menu · Starter (tiếp)',
  'Dinner Menu · Main Course & Dessert',
];

const XUAN_THUY_RAW_URLS: RawMenuEntry[] = [
  // MÓN THÁI, updated on lacthai.vn 2026-12-17 (A-01..A-30 + B, files menu/xuan-thuy/mon-thai/01..31.webp)
  ...Array.from({ length: 30 }, (_, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    return {
      url: mediaUrl(`menu/xuan-thuy/mon-thai/${num}.webp`),
      thumbnailUrl: mediaUrl(`menu/xuan-thuy/mon-thai/${num}-thumb.webp`),
      section: 'food' as const,
      title: `Thực đơn Món Thái Xuân Thủy - Trang ${idx + 1}`,
    };
  }),
  {
    url: mediaUrl('menu/xuan-thuy/mon-thai/31.webp'),
    thumbnailUrl: mediaUrl('menu/xuan-thuy/mon-thai/31-thumb.webp'),
    section: 'promo',
    title: 'Thực đơn Thuần Chay Xuân Thủy',
  },
  // BY THE LOST ART dinner menu, updated 2026-12-17 (Wagyu MB5 steak)
  ...XUAN_THUY_LOST_ART_TITLES.map((title, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    return {
      url: mediaUrl(`menu/xuan-thuy/lost-art/${num}-v2.webp`),
      thumbnailUrl: mediaUrl(`menu/xuan-thuy/lost-art/${num}-v2-thumb.webp`),
      section: 'lost-art' as const,
      title: `By The Lost Art Xuân Thủy - ${title}`,
    };
  }),
  // DRINK LIST (By The Lost Art beverage menu), sent 2026-12-17
  ...XUAN_THUY_DRINK_LIST_TITLES.map((title, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    return {
      url: mediaUrl(`menu/xuan-thuy/drink-list/${num}.webp`),
      thumbnailUrl: mediaUrl(`menu/xuan-thuy/drink-list/${num}-thumb.webp`),
      section: 'drinks' as const,
      title: `Drink List Xuân Thủy - ${title}`,
    };
  }),
];

export const INITIAL_BRANCH_MENUS: Record<BranchId, BranchMenuPageItem[]> = {
  'mac-thi-buoi': MAC_THI_BUOI_RAW_URLS.map((entry, idx) => ({
    id: `mtb-page-${idx + 1}`,
    branchId: 'mac-thi-buoi',
    pageNumber: idx + 1,
    section: entry.section,
    title: entry.title,
    imageUrl: entry.url,
    thumbnailUrl: entry.url,
    imageMeta: { ...STANDARD_MENU_IMAGE_SPEC },
  })),
  'xuan-thuy': XUAN_THUY_RAW_URLS.map((entry, idx) => ({
    id: `xt-page-${idx + 1}`,
    branchId: 'xuan-thuy',
    pageNumber: idx + 1,
    section: entry.section,
    title: entry.title,
    imageUrl: entry.url,
    thumbnailUrl: entry.thumbnailUrl ?? entry.url,
    imageMeta: { ...STANDARD_MENU_IMAGE_SPEC },
  })),
};
