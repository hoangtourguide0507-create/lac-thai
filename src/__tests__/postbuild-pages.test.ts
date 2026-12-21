import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const TEMPLATE = `<!DOCTYPE html><html><head>
<meta property="og:url" content="https://lacthai.vn/" />
<meta property="og:title" content="Nhà hàng Lạc Thái | Best Thai food in Viet Nam" />
<meta property="og:image" content="https://lacthai.vn/og-image.jpg" />
<title>Nhà hàng Lạc Thái | Best Thai food in Viet Nam</title>
</head><body><div id="root"></div></body></html>`;

describe('scripts/postbuild-pages.mjs (GitHub Pages: one HTML file per page)', () => {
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
    expect(sitemap.match(/<url>/g)).toHaveLength(12 + posts.length);
    expect(sitemap).toContain('<loc>https://hoangtourguide0507-create.github.io/lac-thai/</loc>');
    expect(readFileSync(join(dist, 'robots.txt'), 'utf8')).toContain(
      'Sitemap: https://hoangtourguide0507-create.github.io/lac-thai/sitemap.xml'
    );
  });
});
