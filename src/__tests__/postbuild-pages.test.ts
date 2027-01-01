import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import sharp from 'sharp';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const TEMPLATE = `<!DOCTYPE html><html><head>
<meta name="description" content="Nhà hàng chuyên phục vụ các món ăn Thái Lan." />
<meta property="og:url" content="https://lacthai.vn/" />
<meta property="og:type" content="website" />
<meta property="og:description" content="Nhà hàng chuyên phục vụ các món ăn Thái Lan." />
<meta property="og:title" content="Nhà hàng Lạc Thái | Best Thai food in Viet Nam" />
<meta property="og:image" content="https://lacthai.vn/og-image.jpg" />
<title>Nhà hàng Lạc Thái | Best Thai food in Viet Nam</title>
</head><body><div id="root"></div></body></html>`;

describe('scripts/postbuild-pages.mjs (GitHub Pages: one HTML file per page)', () => {
  it('gives each blog post its own 1200x630 JPG share picture and description', async () => {
    const dist = mkdtempSync(join(tmpdir(), 'lac-thai-dist-'));
    writeFileSync(join(dist, 'index.html'), TEMPLATE);
    const posts: Array<{ slug: string; excerpt: string; thumbnailUrl: string }> = JSON.parse(
      readFileSync('src/content/blog-posts.json', 'utf8')
    );
    const [withCover, withoutCover] = posts;
    const coverPath = decodeURIComponent(withCover.thumbnailUrl);
    mkdirSync(join(dist, coverPath, '..'), { recursive: true });
    copyFileSync(join('public', coverPath), join(dist, coverPath));

    execFileSync('node', ['scripts/postbuild-pages.mjs', dist, 'https://lacthai.vn']);

    const html = readFileSync(join(dist, `tin-tuc/${withCover.slug}.html`), 'utf8');
    const image = `https://lacthai.vn/og/tin-tuc/${withCover.slug}.jpg`;
    expect(html).toContain(`<meta property="og:image" content="${image}" />`);
    expect(html).toContain('<meta property="og:image:width" content="1200" />');
    expect(html).toContain('<meta property="og:image:height" content="630" />');
    expect(html).toContain('<meta property="og:type" content="article" />');
    const excerpt = withCover.excerpt.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    expect(html).toContain(`<meta property="og:description" content="${excerpt}" />`);
    expect(html).toContain(`<meta name="description" content="${excerpt}" />`);

    const meta = await sharp(join(dist, `og/tin-tuc/${withCover.slug}.jpg`)).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(['jpeg', 1200, 630]);

    // A post whose cover is not in the build keeps the site-wide picture.
    const fallback = readFileSync(join(dist, `tin-tuc/${withoutCover.slug}.html`), 'utf8');
    expect(fallback).toContain('<meta property="og:image" content="https://lacthai.vn/og-image.jpg" />');
  });

  it('gives the by The Lost Art menus their own title and share picture', async () => {
    const dist = mkdtempSync(join(tmpdir(), 'lac-thai-dist-'));
    writeFileSync(join(dist, 'index.html'), TEMPLATE);
    execFileSync('node', ['scripts/postbuild-pages.mjs', dist, 'https://lacthai.vn']);

    for (const page of ['menu-by-the-lost-art', 'menu-drink-list']) {
      const html = readFileSync(join(dist, `${page}.html`), 'utf8');
      expect(html).toContain('<meta property="og:title" content="by The Lost Art | Menu Bar" />');
      expect(html).toContain('<meta property="og:image" content="https://lacthai.vn/og-by-the-lost-art.jpg" />');
      expect(html).toContain(`<meta property="og:url" content="https://lacthai.vn/${page}" />`);
    }
    const meta = await sharp('public/og-by-the-lost-art.jpg').metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(['jpeg', 1200, 630]);
  });

  it('describes the restaurants and each blog post to Google as structured data', () => {
    const dist = mkdtempSync(join(tmpdir(), 'lac-thai-dist-'));
    writeFileSync(join(dist, 'index.html'), TEMPLATE);
    execFileSync('node', ['scripts/postbuild-pages.mjs', dist, 'https://lacthai.vn']);
    const graphOf = (file: string) => {
      const html = readFileSync(join(dist, file), 'utf8');
      const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
      return JSON.parse(json ?? 'null')['@graph'];
    };

    const home = graphOf('index.html');
    expect(home.map((item: { '@type': string }) => item['@type'])).toEqual(['Restaurant', 'Restaurant']);
    for (const restaurant of home) {
      expect(restaurant.telephone).toMatch(/^\+84\d{9}$/);
      for (const hours of restaurant.openingHoursSpecification) {
        expect([hours.opens, hours.closes].join()).toMatch(/^\d{2}:\d{2},\d{2}:\d{2}$/);
      }
    }

    const posts: Array<{ slug: string; title: string; publishedIso: string }> = JSON.parse(
      readFileSync('src/content/blog-posts.json', 'utf8')
    );
    const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
    for (const { slug, title, publishedIso } of posts) {
      const [article, breadcrumb] = graphOf(`tin-tuc/${slug}.html`);
      expect(article).toMatchObject({ '@type': 'BlogPosting', headline: title, datePublished: publishedIso });
      expect(breadcrumb.itemListElement).toHaveLength(3);
      expect(sitemap).toContain(`<loc>https://lacthai.vn/tin-tuc/${slug}</loc><lastmod>${publishedIso}</lastmod>`);
    }
  });

  it('always publishes https addresses, even when GitHub reports the site as http', () => {
    const dist = mkdtempSync(join(tmpdir(), 'lac-thai-dist-'));
    writeFileSync(join(dist, 'index.html'), TEMPLATE);
    execFileSync('node', ['scripts/postbuild-pages.mjs', dist, 'http://lacthai.vn']);

    for (const file of ['index.html', 'dat-ban.html', 'sitemap.xml', 'robots.txt']) {
      const text = readFileSync(join(dist, file), 'utf8');
      expect(text).toContain('https://lacthai.vn/');
      expect(text).not.toContain('http://lacthai.vn');
    }
  });

  it('writes a 200-status HTML file per page with its own title, plus sitemap and robots', () => {
    const dist = mkdtempSync(join(tmpdir(), 'lac-thai-dist-'));
    writeFileSync(join(dist, 'index.html'), TEMPLATE);
    execFileSync('node', [
      'scripts/postbuild-pages.mjs',
      dist,
      'https://hoangtourguide0507-create.github.io/lac-thai/',
    ]);

    const menu = readFileSync(join(dist, 'thuc-don-lac-thai-xuan-thuy.html'), 'utf8');
    expect(menu).toContain('<title>Thực đơn Chi nhánh Xuân Thủy | Nhà hàng Lạc Thái</title>');
    expect(menu).toContain(
      '<meta property="og:url" content="https://hoangtourguide0507-create.github.io/lac-thai/thuc-don-lac-thai-xuan-thuy" />'
    );
    expect(menu).toContain(
      '<link rel="canonical" href="https://hoangtourguide0507-create.github.io/lac-thai/thuc-don-lac-thai-xuan-thuy" />'
    );
    expect(menu).toContain(
      'content="https://hoangtourguide0507-create.github.io/lac-thai/og-image.jpg"'
    );

    // Posts come from the live content file, which is edited from /admin.
    const posts: Array<{ slug: string; title: string }> = JSON.parse(
      readFileSync('src/content/blog-posts.json', 'utf8')
    );
    for (const { slug, title } of posts) {
      const post = readFileSync(join(dist, `tin-tuc/${slug}.html`), 'utf8');
      const escaped = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      expect(post).toContain(`<title>${escaped} | Blog Nhà hàng Lạc Thái</title>`);
    }

    const admin = readFileSync(join(dist, 'admin.html'), 'utf8');
    expect(admin).toContain('<meta name="robots" content="noindex, nofollow" />');

    for (const page of ['ve-chung-toi', 'thuc-don', 'dat-ban', 'blog', 'lien-he', 'quy-dinh']) {
      expect(existsSync(join(dist, `${page}.html`))).toBe(true);
    }

    const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
    expect(sitemap.match(/<url>/g)).toHaveLength(14 + posts.length);
    expect(sitemap).toContain('<loc>https://hoangtourguide0507-create.github.io/lac-thai/</loc>');
    expect(readFileSync(join(dist, 'robots.txt'), 'utf8')).toContain(
      'Sitemap: https://hoangtourguide0507-create.github.io/lac-thai/sitemap.xml'
    );
  });
});
