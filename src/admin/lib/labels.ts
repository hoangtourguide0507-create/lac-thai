/** Vietnamese names shown in the editor for each content field. */
export const FIELD_LABELS: Record<string, string> = {
  // common
  title: 'Tiêu đề',
  caption: 'Chú thích',
  description: 'Mô tả',
  imageUrl: 'Ảnh',
  coverImageUrl: 'Ảnh bìa',
  coverAlt: 'Mô tả ảnh bìa',
  category: 'Nhóm',
  section: 'Phần thực đơn',
  sections: 'Gồm các phần',
  aspectRatio: 'Tỷ lệ khung ảnh',
  // pages
  home: 'Trang chủ',
  about: 'Về chúng tôi',
  menu: 'Thực đơn',
  blog: 'Blog / Tạp chí',
  contact: 'Liên hệ',
  reservation: 'Đặt bàn',
  space: 'Không gian chi nhánh',
  metaTitle: 'Tiêu đề SEO (tab trình duyệt, Google)',
  metaDescription: 'Mô tả SEO (Google, Facebook)',
  heroImage: 'Ảnh bìa đầu trang',
  heroEyebrow: 'Dòng chữ nhỏ trên tiêu đề',
  heroTitle: 'Tiêu đề lớn',
  heroIntro: 'Lời giới thiệu',
  heroPrimaryCta: 'Nút chính',
  heroSecondaryCta: 'Nút phụ',
  eyebrow: 'Dòng chữ nhỏ trên tiêu đề',
  intro: 'Lời giới thiệu',
  storyEyebrow: 'Câu chuyện – chữ nhỏ',
  storyTitle: 'Câu chuyện – tiêu đề',
  storyLinkLabel: 'Câu chuyện – chữ trên liên kết',
  stats: 'Con số nổi bật',
  value: 'Con số',
  label: 'Giải thích',
  spacesEyebrow: 'Không gian – chữ nhỏ',
  spacesTitle: 'Không gian – tiêu đề',
  spacesLinkLabel: 'Không gian – chữ trên liên kết',
  galleryEyebrow: 'Hình ảnh – chữ nhỏ',
  galleryTitle: 'Hình ảnh – tiêu đề',
  journalEyebrow: 'Tạp chí – chữ nhỏ',
  journalTitle: 'Tạp chí – tiêu đề',
  journalLinkLabel: 'Tạp chí – chữ trên liên kết',
  pillars: 'Điểm nổi bật',
  text: 'Nội dung',
  branchesEyebrow: 'Chi nhánh – chữ nhỏ',
  branchesTitle: 'Chi nhánh – tiêu đề',
  searchEyebrow: 'Tra cứu – chữ nhỏ',
  searchTitle: 'Tra cứu – tiêu đề',
  searchHint: 'Tra cứu – gợi ý',
  formEyebrow: 'Biểu mẫu – chữ nhỏ',
  formTitle: 'Biểu mẫu – tiêu đề',
  highlightsEyebrow: 'Điểm nhấn – chữ nhỏ',
  // brand
  name: 'Tên',
  taglineVi: 'Khẩu hiệu (tiếng Việt)',
  taglineEn: 'Khẩu hiệu (tiếng Anh)',
  establishedYear: 'Năm thành lập',
  heritageBadge: 'Dòng chữ "Since 1999"',
  philosophyQuote: 'Câu triết lý',
  heroQuoteVi: 'Lời giới thiệu trang chủ (tiếng Việt)',
  heroQuoteEn: 'Lời giới thiệu trang chủ (tiếng Anh)',
  primaryHotline: 'Hotline chính',
  primaryHotlineTel: 'Hotline chính (số gọi, chỉ gồm chữ số)',
  facebookUrl: 'Trang Facebook',
  instagramUrl: 'Trang Instagram',
  facebookPageId: 'Mã trang Facebook (Messenger)',
  gtmId: 'Mã Google Tag Manager',
  googleAdsId: 'Mã Google Ads',
  googleAdsConversionSendTo: 'Mã chuyển đổi Google Ads',
  email: 'Email',
  aboutParagraphs: 'Đoạn giới thiệu',
  // branches
  shortName: 'Tên ngắn',
  address: 'Địa chỉ',
  legacyContactAddress: 'Địa chỉ cũ (trước sáp nhập)',
  reservationOptionValue: 'Tên chi nhánh trong phiếu đặt bàn',
  hotline: 'Hotline',
  openingSchedule: 'Giờ mở cửa',
  days: 'Ngày',
  weekdays: 'Áp dụng cho',
  slots: 'Khung giờ (ví dụ 11:00 – 14:00)',
  mapEmbedUrl: 'Đường dẫn bản đồ Google (nhúng)',
  highlights: 'Điểm nhấn',
  bars: 'Quán bar',
  mapUrl: 'Đường dẫn chỉ đường Google Maps',
  websiteUrl: 'Trang web',
  // menu
  nameVi: 'Tên món',
  nameEnOrThai: 'Tên tiếng Anh / Thái',
  priceVnd: 'Giá (đồng)',
  isSpicy: 'Món cay',
  isBestSeller: 'Bán chạy',
  ctaLabel: 'Chữ trên nút',
  group: 'Nhóm món (ví dụ Khai vị)',
  comingSoonNote: 'Ghi chú khi chưa có trang',
  'mac-thi-buoi': 'Chi nhánh Mạc Thị Bưởi',
  'xuan-thuy': 'Chi nhánh Xuân Thủy',
  thumbnailUrl: 'Ảnh thu nhỏ',
  galleries: 'Ảnh',
  'featured-menu': 'Món',
  branches: 'Chi nhánh',
  // legal
  policy: 'Chính sách bảo mật',
  terms: 'Quy định chung',
  subtitle: 'Phụ đề',
  lastUpdated: 'Cập nhật lần cuối',
  heading: 'Tiêu đề mục',
  paragraphs: 'Các đoạn',
};

export const ENUM_OPTIONS: Record<string, Array<[string, string]>> = {
  galleryCategory: [
    ['home-featured', 'Trang chủ'],
    ['space-mac-thi-buoi', 'Không gian Mạc Thị Bưởi'],
    ['space-xuan-thuy', 'Không gian Xuân Thủy'],
  ],
  featuredCategory: [
    ['signature', 'Món đặc sắc'],
    ['drinks', 'Thức uống'],
  ],
  section: [
    ['food', 'Món ăn'],
    ['drinks', 'Thức uống'],
    ['promo', 'Đặc biệt / Ưu đãi'],
    ['lost-art', 'By The Lost Art'],
  ],
};

export const WEEKDAY_NAMES = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/** Never shown: ids, links between pages and machine data. */
export const HIDDEN_FIELDS = new Set([
  'id',
  'route',
  'menuRoute',
  'spaceRoute',
  'imageMeta',
  'thumbnailMeta',
]);

export const labelFor = (key: string): string => FIELD_LABELS[key] ?? key;

const IMAGE_KEYS = /(^|[a-z])(imageUrl|ImageUrl|Image|thumbnailUrl)$|^heroImage$/;
export const isImageField = (key: string): boolean => IMAGE_KEYS.test(key);

const LONG_TEXT_KEYS = new Set([
  'description',
  'caption',
  'excerpt',
  'text',
  'intro',
  'heroIntro',
  'heroQuoteVi',
  'heroQuoteEn',
  'metaDescription',
  'comingSoonNote',
  'searchHint',
  'label',
]);
export const isLongText = (key: string, value: string): boolean =>
  LONG_TEXT_KEYS.has(key) || value.length > 90;

/** Short name for an item in a list, shown on its collapsed row. */
export function itemSummary(item: unknown, index: number): string {
  if (typeof item === 'string') return item || `Dòng ${index + 1}`;
  if (item && typeof item === 'object') {
    const o = item as Record<string, unknown>;
    for (const k of ['title', 'nameVi', 'heading', 'days', 'value', 'name']) {
      if (typeof o[k] === 'string' && (o[k] as string).trim()) return o[k] as string;
    }
  }
  return `Mục ${index + 1}`;
}
