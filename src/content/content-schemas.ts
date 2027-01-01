import { z } from 'zod';

/**
 * Rules every content file in src/content must follow. The /admin editor checks
 * them before saving, and src/content/__tests__ checks them on every deploy, so a
 * broken edit is caught before it reaches the website.
 */

const nonEmpty = z.string().trim().min(1, 'Không được để trống');
const imagePath = nonEmpty;
const dmy = z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/, 'Ngày phải có dạng DD/MM/YYYY');
const iso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày phải có dạng YYYY-MM-DD');
const branchId = z.enum(['mac-thi-buoi', 'xuan-thuy']);
const menuSection = z.enum(['food', 'drinks', 'promo', 'lost-art']);

export const blogBlockSchema = z
  .object({
    type: z.enum(['paragraph', 'image', 'heading', 'list']),
    text: z.string().optional(),
    items: z.array(z.string()).optional(),
    imageUrl: z.string().optional(),
    imageAlt: z.string().optional(),
  })
  .passthrough()
  .superRefine((block, ctx) => {
    if ((block.type === 'paragraph' || block.type === 'heading') && !block.text?.trim()) {
      ctx.addIssue({ code: 'custom', message: 'Đoạn văn / tiêu đề phụ không được để trống' });
    }
    if (block.type === 'image' && !block.imageUrl?.trim()) {
      ctx.addIssue({ code: 'custom', message: 'Khối ảnh chưa có ảnh' });
    }
    if (block.type === 'list' && !(block.items ?? []).some((i) => i.trim())) {
      ctx.addIssue({ code: 'custom', message: 'Danh sách chưa có dòng nào' });
    }
  });

export const blogPostSchema = z
  .object({
    id: nonEmpty,
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Đường dẫn chỉ gồm chữ thường không dấu, số và dấu -'),
    title: nonEmpty,
    publishedDate: dmy,
    publishedIso: iso,
    excerpt: nonEmpty,
    thumbnailUrl: imagePath,
    contentParagraphs: z.array(blogBlockSchema).min(1, 'Bài viết cần ít nhất một khối nội dung'),
    relatedKeywords: z.array(z.string()),
    seoMeta: z
      .object({ metaTitle: z.string(), metaDescription: z.string(), canonicalPath: z.string() })
      .optional(),
  })
  .passthrough();

const uniqueBy =
  <T>(key: (item: T) => string, label: string) =>
  (items: T[], ctx: z.RefinementCtx) => {
    const seen = new Set<string>();
    for (const item of items) {
      const k = key(item);
      if (seen.has(k)) ctx.addIssue({ code: 'custom', message: `${label} bị trùng: ${k}` });
      seen.add(k);
    }
  };

export const blogPostsSchema = z
  .array(blogPostSchema)
  .min(1)
  .superRefine(uniqueBy((p) => p.slug, 'Đường dẫn bài viết'))
  .superRefine(uniqueBy((p) => p.id, 'Mã bài viết'));

const openingSchedule = z
  .array(
    z.object({
      days: nonEmpty,
      weekdays: z.array(z.number().int().min(0).max(6)),
      slots: z.array(z.string().regex(/^\d{2}:\d{2} – \d{2}:\d{2}$/, 'Khung giờ có dạng 11:00 – 14:00')).min(1),
    })
  )
  .min(1);

export const branchesSchema = z
  .array(
    z
      .object({
        id: branchId,
        name: nonEmpty,
        shortName: nonEmpty,
        address: nonEmpty,
        legacyContactAddress: z.string(),
        reservationOptionValue: nonEmpty,
        hotline: nonEmpty,
        hotlineTel: z.string().regex(/^\+?\d{8,15}$/, 'Số gọi chỉ gồm chữ số, ví dụ 0906678283'),
        openingHours: nonEmpty,
        openingSchedule,
        mapEmbedUrl: z.string().url(),
        menuRoute: nonEmpty,
        spaceRoute: nonEmpty,
        highlights: z.array(z.string()),
      })
      .passthrough()
  )
  .length(2, 'Website có đúng 2 chi nhánh');

export const barsSchema = z
  .array(
    z
      .object({
        id: nonEmpty,
        name: nonEmpty,
        address: nonEmpty,
        hotline: nonEmpty,
        hotlineTel: z.string().regex(/^\+?\d{8,15}$/, 'Số gọi chỉ gồm chữ số, ví dụ 0906678283'),
        openingSchedule,
        mapUrl: z.string().url(),
        menuRoute: z.string().optional(),
        websiteUrl: z.string().url().optional(),
      })
      .passthrough()
  )
  .superRefine(uniqueBy((b) => b.id, 'Mã quán bar'));

export const galleriesSchema = z
  .array(
    z
      .object({
        id: nonEmpty,
        category: z.enum(['home-featured', 'space-mac-thi-buoi', 'space-xuan-thuy']),
        title: nonEmpty,
        caption: z.string().optional(),
        imageUrl: imagePath,
        thumbnailUrl: imagePath,
      })
      .passthrough()
  )
  .superRefine(uniqueBy((g) => g.id, 'Mã ảnh'))
  .superRefine((items, ctx) => {
    for (const cat of ['home-featured', 'space-mac-thi-buoi', 'space-xuan-thuy']) {
      if (!items.some((i) => i.category === cat)) {
        ctx.addIssue({ code: 'custom', message: `Nhóm ảnh ${cat} cần ít nhất 1 ảnh` });
      }
    }
  });

export const featuredMenuSchema = z
  .array(
    z
      .object({
        id: nonEmpty,
        category: z.enum(['signature', 'drinks']),
        nameVi: nonEmpty,
        nameEnOrThai: z.string().optional(),
        priceVnd: z.number().nonnegative(),
        priceFormatted: nonEmpty,
        description: z.string().optional(),
        imageUrl: z.string().optional(),
        isSpicy: z.boolean().optional(),
        isBestSeller: z.boolean().optional(),
      })
      .passthrough()
  )
  .superRefine(uniqueBy((i) => i.id, 'Mã món'));

const legalDoc = z.object({
  id: z.enum(['policy', 'terms']),
  route: z.enum(['/chinh-sach', '/quy-dinh']),
  title: nonEmpty,
  subtitle: z.string(),
  lastUpdated: z.string(),
  sections: z.array(z.object({ heading: nonEmpty, paragraphs: z.array(z.string()) })),
});
export const legalSchema = z.object({ policy: legalDoc, terms: legalDoc });

export const menuCategoriesSchema = z.partialRecord(
  branchId,
  z.array(
    z
      .object({
        id: z.string().regex(/^[a-z0-9-]+$/),
        title: nonEmpty,
        ctaLabel: nonEmpty,
        coverImageUrl: imagePath,
        coverAlt: z.string(),
        sections: z.array(menuSection).min(1),
        comingSoonNote: z.string().optional(),
      })
      .passthrough()
  )
);

const menuPage = z
  .object({
    id: nonEmpty,
    branchId,
    pageNumber: z.number().int().positive(),
    section: menuSection,
    title: nonEmpty,
    imageUrl: imagePath,
    thumbnailUrl: z.string().optional(),
    group: z.string().optional(),
    width: z.number().positive().optional(),
    height: z.number().positive().optional(),
  })
  .passthrough();
export const branchMenusSchema = z.object({
  'mac-thi-buoi': z.array(menuPage).superRefine(uniqueBy((p) => p.id, 'Mã trang thực đơn')),
  'xuan-thuy': z.array(menuPage).superRefine(uniqueBy((p) => p.id, 'Mã trang thực đơn')),
});

/**
 * brand.json and pages.json are read field by field by the page code, so every field
 * of the reference copy must still be there, with the same kind of value.
 * Lists may change length (e.g. add a third statistic on the home page).
 */
export function sameShapeIssues(value: unknown, reference: unknown, path = ''): string[] {
  const where = path || '(gốc)';
  if (Array.isArray(reference)) {
    if (!Array.isArray(value)) return [`${where}: phải là danh sách`];
    if (reference.length === 0) return [];
    return value.flatMap((v, i) => sameShapeIssues(v, reference[0], `${path}[${i}]`));
  }
  if (reference && typeof reference === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return [`${where}: sai kiểu dữ liệu`];
    return Object.entries(reference).flatMap(([k, ref]) =>
      k in (value as object)
        ? sameShapeIssues((value as Record<string, unknown>)[k], ref, path ? `${path}.${k}` : k)
        : [`${path ? `${path}.` : ''}${k}: bị thiếu`]
    );
  }
  if (typeof value !== typeof reference) return [`${where}: phải là ${typeof reference}`];
  if (typeof value === 'string' && typeof reference === 'string' && reference.trim() && !value.trim()) {
    return [`${where}: không được để trống`];
  }
  return [];
}

export const brandSchema = z
  .object({
    name: nonEmpty,
    taglineVi: nonEmpty,
    taglineEn: z.string(),
    establishedYear: z.number().int(),
    primaryHotline: nonEmpty,
    primaryHotlineTel: nonEmpty,
    facebookUrl: z.string().url(),
    instagramUrl: z.string().url(),
    email: z.string().email('Email không hợp lệ'),
    aboutParagraphs: z.array(z.string()).min(2, 'Cần ít nhất 2 đoạn giới thiệu'),
  })
  .passthrough();

export type ContentKey =
  | 'blog-posts'
  | 'pages'
  | 'brand'
  | 'branches'
  | 'bars'
  | 'galleries'
  | 'featured-menu'
  | 'branch-menus'
  | 'branch-menu-categories'
  | 'legal';

export interface ContentFileSpec {
  key: ContentKey;
  path: string;
  label: string;
  description: string;
  schema?: z.ZodTypeAny;
  /** Checked with sameShapeIssues against the copy shipped with the code. */
  keepShape?: boolean;
}

export const CONTENT_FILES: ContentFileSpec[] = [
  { key: 'blog-posts', path: 'src/content/blog-posts.json', label: 'Tạp chí', description: 'Bài viết Blog & Tin tức', schema: blogPostsSchema },
  { key: 'pages', path: 'src/content/pages.json', label: 'Nội dung trang', description: 'Tiêu đề, lời giới thiệu, ảnh bìa và tiêu đề SEO của từng trang', keepShape: true },
  { key: 'brand', path: 'src/content/brand.json', label: 'Thương hiệu', description: 'Khẩu hiệu, hotline, email, mạng xã hội, đoạn giới thiệu', schema: brandSchema, keepShape: true },
  { key: 'branches', path: 'src/content/branches.json', label: 'Chi nhánh', description: 'Địa chỉ, hotline, giờ mở cửa, bản đồ, điểm nhấn', schema: branchesSchema },
  { key: 'bars', path: 'src/content/bars.json', label: 'Quán bar', description: 'Lost - Drink & Chill và by The Lost Art ở chân trang: địa chỉ, hotline, giờ mở cửa', schema: barsSchema },
  { key: 'galleries', path: 'src/content/galleries.json', label: 'Thư viện ảnh', description: 'Ảnh trang chủ và ảnh không gian từng chi nhánh', schema: galleriesSchema },
  { key: 'featured-menu', path: 'src/content/featured-menu.json', label: 'Món nổi bật', description: 'Món đặc sắc & thức uống ở trang Thực đơn', schema: featuredMenuSchema },
  { key: 'branch-menus', path: 'src/content/branch-menus.json', label: 'Trang thực đơn', description: 'Ảnh từng trang cuốn thực đơn của 2 chi nhánh', schema: branchMenusSchema },
  { key: 'branch-menu-categories', path: 'src/content/branch-menu-categories.json', label: 'Bìa thực đơn', description: 'Các cuốn thực đơn (Món Thái, Drink List…) và ảnh bìa', schema: menuCategoriesSchema },
  { key: 'legal', path: 'src/content/legal.json', label: 'Chính sách & Quy định', description: 'Trang Chính sách và Quy định chung', schema: legalSchema },
];

/** Problems found in one content file, as readable Vietnamese lines. Empty means valid. */
export function validateContent(spec: ContentFileSpec, value: unknown, reference?: unknown): string[] {
  const issues: string[] = [];
  if (spec.schema) {
    const result = spec.schema.safeParse(value);
    if (!result.success) {
      for (const issue of result.error.issues) {
        issues.push(issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message);
      }
    }
  }
  if (spec.keepShape && reference !== undefined) {
    issues.push(...sameShapeIssues(value, reference));
  }
  return issues;
}
