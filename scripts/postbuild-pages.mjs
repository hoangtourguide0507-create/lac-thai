#!/usr/bin/env node
/**
 * After `vite build`, for GitHub Pages:
 *
 * 1. Writes one HTML file per page (e.g. dist/thuc-don.html, dist/tin-tuc/<slug>.html).
 *    GitHub Pages serves /thuc-don from thuc-don.html with status 200. Without these
 *    files every page except the home page is answered by 404.html with status 404,
 *    which tells Google the page does not exist.
 *    Each copy gets its own <title> and og:title / og:url, so links shared on
 *    Facebook or Zalo show the right page name. Blog posts also get their own
 *    share picture (the post's cover, as a 1200x630 JPG in dist/og/) and description.
 *    Structured data (schema.org JSON-LD) tells Google about the two restaurants
 *    (home and space pages) and about each blog post (article, breadcrumb).
 * 2. Writes robots.txt and sitemap.xml.
 *
 * Usage: node scripts/postbuild-pages.mjs <distDir> <siteUrl>
 *   siteUrl: the site's public address, e.g. https://lacthai.vn or
 *            https://hoangtourguide0507-create.github.io/lac-thai
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const [, , distArg = 'dist', siteArg = 'https://lacthai.vn'] = process.argv;
const dist = distArg;
// GitHub reports an http:// address while it has no certificate of its own for the domain
// (HTTPS then comes from Cloudflare). Search engines and share previews must get https.
const site = siteArg.replace(/\/+$/, '').replace(/^http:\/\//i, 'https://');
const here = dirname(fileURLToPath(import.meta.url));

const BRAND = 'Nhà hàng Lạc Thái';
const STATIC_PAGES = [
  ['', `${BRAND} | Best Thai food in Viet Nam`],
  ['ve-chung-toi', `Về Chúng Tôi | ${BRAND}`],
  ['thuc-don', `Thực Đơn | ${BRAND}`],
  ['thuc-don-lac-thai-mac-thi-buoi', `Thực đơn Chi nhánh Mạc Thị Bưởi | ${BRAND}`],
  ['thuc-don-lac-thai-xuan-thuy', `Thực đơn Chi nhánh Xuân Thủy | ${BRAND}`],
  // Menu books with their own address (MENU_BOOK_ROUTES in src/data/branch-menu-categories.data.ts).
  ['menu-by-the-lost-art', 'by The Lost Art | Menu Bar'],
  ['menu-drink-list', 'by The Lost Art | Menu Bar'],
  ['khong-gian-lac-thai-mac-thi-buoi', `Không gian Chi nhánh Mạc Thị Bưởi | ${BRAND}`],
  ['khong-gian-lac-thai-xuan-thuy-thao-dien', `Không gian Chi nhánh Xuân Thủy | ${BRAND}`],
  ['dat-ban', `Đặt Bàn Trực Tuyến | ${BRAND}`],
  ['blog', `Blog & Cẩm Nang Ẩm Thực Thái Lan | ${BRAND}`],
  ['lien-he', `Liên Hệ | ${BRAND}`],
  ['chinh-sach', `Chính Sách Bảo Mật | ${BRAND}`],
  ['quy-dinh', `Quy Định Chung | ${BRAND}`],
];

// Blog posts: read slug + title pairs from the content file edited in /admin.
const blogPosts = JSON.parse(readFileSync(join(here, '../src/content/blog-posts.json'), 'utf8'));
const blogPages = blogPosts.map(({ slug, title }) => [`tin-tuc/${slug}`, `${title} | Blog ${BRAND}`]);

// Facebook and Zalo want a JPG or PNG of about 1200x630; covers are mostly WebP of other sizes.
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const shareImage = async ({ slug, thumbnailUrl }) => {
  if (!thumbnailUrl || /^https?:/i.test(thumbnailUrl)) return null;
  const source = join(dist, decodeURIComponent(thumbnailUrl.replace(/^\/+/, '').split(/[?#]/)[0]));
  if (!existsSync(source)) return null;
  const relative = `og/tin-tuc/${slug}.jpg`;
  mkdirSync(join(dist, 'og/tin-tuc'), { recursive: true });
  try {
    await sharp(source)
      .resize(OG_WIDTH, OG_HEIGHT, { fit: 'cover', position: 'attention' })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(join(dist, relative));
  } catch (error) {
    console.warn(`postbuild-pages: no share picture for ${slug} (${error.message})`);
    return null;
  }
  return relative;
};
const LOST_ART_PLACE = 'by The Lost Art, 48bis Xuân Thủy, Phường An Khánh, TP.HCM. Hotline: 0909 89 80 64';
const pageMeta = new Map([
  ['menu-by-the-lost-art', { image: 'og-by-the-lost-art.jpg', description: `Thực đơn món ăn tại ${LOST_ART_PLACE}` }],
  [
    'menu-drink-list',
    { image: 'og-by-the-lost-art.jpg', description: `Cocktail, rượu mạnh, whisky và rượu vang tại ${LOST_ART_PLACE}` },
  ],
]);
for (const post of blogPosts) {
  pageMeta.set(`tin-tuc/${post.slug}`, {
    description: post.excerpt,
    image: await shareImage(post),
    type: 'article',
  });
}
if (blogPages.length === 0) {
  console.error('postbuild-pages: no blog posts found — check src/content/blog-posts.json.');
  process.exit(1);
}

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Structured data, built from the same content files the pages show.
const readContent = (name) => JSON.parse(readFileSync(join(here, `../src/content/${name}.json`), 'utf8'));
const brand = readContent('brand');
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const assetUrl = (path) => (/^https?:/i.test(path) ? path : `${site}/${path.replace(/^\/+/, '')}`);
const restaurants = new Map(
  readContent('branches').map((branch) => [
    branch.spaceRoute.replace(/^\/+/, ''),
    {
      '@type': 'Restaurant',
      '@id': `${site}${branch.spaceRoute}#restaurant`,
      name: `${brand.name} - ${branch.shortName}`,
      url: `${site}${branch.spaceRoute}`,
      image: `${site}/og-image.jpg`,
      telephone: `+84${branch.hotlineTel.replace(/^0/, '')}`,
      servesCuisine: 'Thai',
      address: {
        '@type': 'PostalAddress',
        streetAddress: branch.address.split(',')[0].trim(),
        addressLocality: 'TP. Hồ Chí Minh',
        addressCountry: 'VN',
      },
      hasMenu: `${site}${branch.menuRoute}`,
      acceptsReservations: `${site}/dat-ban`,
      openingHoursSpecification: branch.openingSchedule.flatMap(({ weekdays, slots }) =>
        slots.map((slot) => {
          const [opens, closes] = slot.split(' – ');
          return {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: weekdays.map((day) => `https://schema.org/${WEEKDAYS[day]}`),
            opens,
            closes,
          };
        })
      ),
      sameAs: [brand.facebookUrl, brand.instagramUrl].filter(Boolean),
    },
  ])
);
const organization = { '@type': 'Organization', name: brand.name, url: `${site}/` };
const structuredData = new Map([['', [...restaurants.values()]]]);
for (const [path, restaurant] of restaurants) structuredData.set(path, [restaurant]);
for (const post of blogPosts) {
  const path = `tin-tuc/${post.slug}`;
  const crumbs = [
    ['Trang chủ', `${site}/`],
    ['Blog', `${site}/blog`],
    [post.title, `${site}/${path}`],
  ];
  structuredData.set(path, [
    {
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      image: [assetUrl(pageMeta.get(path)?.image ?? post.thumbnailUrl)],
      datePublished: post.publishedIso,
      inLanguage: 'vi',
      mainEntityOfPage: `${site}/${path}`,
      author: organization,
      publisher: organization,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([name, item], index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name,
        item,
      })),
    },
  ]);
}

const template = readFileSync(join(dist, 'index.html'), 'utf8');
const pageHtml = (path, title, meta = {}) => {
  const url = path ? `${site}/${path}` : `${site}/`;
  const image = `${site}/${meta.image ?? 'og-image.jpg'}`;
  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escapeHtml(title)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${image}$2`);
  if (meta.description) {
    const description = escapeHtml(meta.description);
    html = html
      .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${description}$2`)
      .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${description}$2`);
  }
  if (meta.type) {
    html = html.replace(/(<meta property="og:type" content=")[^"]*(")/, `$1${meta.type}$2`);
  }
  const extra = [
    `<meta property="og:image:secure_url" content="${image}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="${OG_WIDTH}" />`,
    `<meta property="og:image:height" content="${OG_HEIGHT}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<link rel="canonical" href="${url}" />`,
  ];
  const graph = structuredData.get(path);
  if (graph) {
    // "<" is escaped so text from /admin can never close the script tag.
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
    extra.push(`<script type="application/ld+json">${json}</script>`);
  }
  return html.replace('</head>', () => `  ${extra.join('\n    ')}\n  </head>`);
};

const pages = [...STATIC_PAGES, ...blogPages];
for (const [path, title] of pages) {
  const file = path ? join(dist, `${path}.html`) : join(dist, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, pageHtml(path, title, pageMeta.get(path)));
}

// The content admin (/admin): served with status 200, kept out of search engines.
writeFileSync(
  join(dist, 'admin.html'),
  pageHtml('admin', `Quản trị nội dung | ${BRAND}`).replace(
    '</head>',
    '  <meta name="robots" content="noindex, nofollow" />\n  </head>'
  )
);

// Only posts carry a date: stamping every page with the build day makes Google ignore lastmod.
const postDates = new Map(blogPosts.map((post) => [`tin-tuc/${post.slug}`, post.publishedIso]));
const lastmod = (path) => (postDates.has(path) ? `<lastmod>${postDates.get(path)}</lastmod>` : '');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(([path]) => `  <url><loc>${path ? `${site}/${path}` : `${site}/`}</loc>${lastmod(path)}</url>`)
  .join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${site}/sitemap.xml\n`);

console.log(`postbuild-pages: ${pages.length} pages, sitemap.xml and robots.txt written for ${site}`);
