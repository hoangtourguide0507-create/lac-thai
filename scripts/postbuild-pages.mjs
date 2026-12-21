#!/usr/bin/env node
/**
 * After `vite build`, for GitHub Pages:
 *
 * 1. Writes one HTML file per page (e.g. dist/thuc-don.html, dist/tin-tuc/<slug>.html).
 *    GitHub Pages serves /thuc-don from thuc-don.html with status 200. Without these
 *    files every page except the home page is answered by 404.html with status 404,
 *    which tells Google the page does not exist.
 *    Each copy gets its own <title> and og:title / og:url, so links shared on
 *    Facebook or Zalo show the right page name.
 * 2. Writes robots.txt and sitemap.xml.
 *
 * Usage: node scripts/postbuild-pages.mjs <distDir> <siteUrl>
 *   siteUrl: the site's public address, e.g. https://lacthai.vn or
 *            https://hoangtourguide0507-create.github.io/lac-thai
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , distArg = 'dist', siteArg = 'https://lacthai.vn'] = process.argv;
const dist = distArg;
const site = siteArg.replace(/\/+$/, '');
const here = dirname(fileURLToPath(import.meta.url));

const BRAND = 'Nhà hàng Lạc Thái';
const STATIC_PAGES = [
  ['', `${BRAND} | Best Thai food in Viet Nam`],
  ['ve-chung-toi', `Về Chúng Tôi | ${BRAND}`],
  ['thuc-don', `Thực Đơn | ${BRAND}`],
  ['thuc-don-lac-thai-mac-thi-buoi', `Thực đơn Chi nhánh Mạc Thị Bưởi | ${BRAND}`],
  ['thuc-don-lac-thai-xuan-thuy', `Thực đơn Chi nhánh Xuân Thủy | ${BRAND}`],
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
if (blogPages.length === 0) {
  console.error('postbuild-pages: no blog posts found — check src/content/blog-posts.json.');
  process.exit(1);
}

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const template = readFileSync(join(dist, 'index.html'), 'utf8');
const pageHtml = (path, title) => {
  const url = path ? `${site}/${path}` : `${site}/`;
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escapeHtml(title)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${site}/og-image.jpg$2`)
    .replace('</head>', `  <link rel="canonical" href="${url}" />\n  </head>`);
};

const pages = [...STATIC_PAGES, ...blogPages];
for (const [path, title] of pages) {
  const file = path ? join(dist, `${path}.html`) : join(dist, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, pageHtml(path, title));
}

// The content admin (/admin): served with status 200, kept out of search engines.
writeFileSync(
  join(dist, 'admin.html'),
  pageHtml('admin', `Quản trị nội dung | ${BRAND}`).replace(
    '</head>',
    '  <meta name="robots" content="noindex, nofollow" />\n  </head>'
  )
);

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(([path]) => `  <url><loc>${path ? `${site}/${path}` : `${site}/`}</loc><lastmod>${today}</lastmod></url>`)
  .join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${site}/sitemap.xml\n`);

console.log(`postbuild-pages: ${pages.length} pages, sitemap.xml and robots.txt written for ${site}`);
