import { GitHubClient, GitHubError, base64ToUtf8, utf8ToBase64 } from '../lib/github';
import { fileBaseName, planDraw, thumbnailPathFor, uploadPath } from '../lib/images';
import { blankLike, formatVnd, normalizeContent, openingSummary, telFromHotline } from '../lib/normalize';
import { isImageField, isLongText, itemSummary, labelFor } from '../lib/labels';

type Call = { url: string; init: RequestInit };

function fakeFetch(routes: Record<string, unknown | ((init: RequestInit) => unknown)>, status: Record<string, number> = {}) {
  const calls: Call[] = [];
  const impl = vi.fn(async (url: string, init: RequestInit = {}) => {
    calls.push({ url, init });
    const key = Object.keys(routes).find((k) => url.includes(k));
    const code = key ? (status[key] ?? 200) : 404;
    const body = key ? routes[key] : {};
    const value = typeof body === 'function' ? (body as (i: RequestInit) => unknown)(init) : body;
    return { ok: code < 300, status: code, json: async () => value } as Response;
  });
  return { impl: impl as unknown as typeof fetch, calls };
}

describe('github client', () => {
  it('round-trips Vietnamese text through base64', () => {
    expect(base64ToUtf8(utf8ToBase64('Lạc Thái – Món ngon'))).toBe('Lạc Thái – Món ngon');
  });

  it('verifies the token and returns the login', async () => {
    const { impl, calls } = fakeFetch({ '/user': { login: 'hoang' }, '/repos/hoangtourguide0507-create/lac-thai': { permissions: { push: true } } });
    await expect(new GitHubClient('t', undefined, impl).verify()).resolves.toBe('hoang');
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBe('Bearer t');
  });

  it('refuses a token without write access, and explains HTTP errors in Vietnamese', async () => {
    const readOnly = fakeFetch({ '/user': { login: 'x' }, '/repos/': { permissions: { push: false } } });
    await expect(new GitHubClient('t', undefined, readOnly.impl).verify()).rejects.toThrow('Contents');
    const bad = fakeFetch({ '/user': {} }, { '/user': 401 });
    await expect(new GitHubClient('t', undefined, bad.impl).verify()).rejects.toBeInstanceOf(GitHubError);
    const odd = fakeFetch({ '/contents/': {} }, { '/contents/': 500 });
    await expect(new GitHubClient('t', undefined, odd.impl).readFile('a.json')).rejects.toThrow('Lỗi GitHub (500)');
  });

  it('reads a file from the branch', async () => {
    const { impl, calls } = fakeFetch({ '/contents/src/content/pages.json': { content: utf8ToBase64('{"a":"ạ"}'), sha: 's1' } });
    const file = await new GitHubClient('t', undefined, impl).readFile('src/content/pages.json');
    expect(file).toEqual({ path: 'src/content/pages.json', text: '{"a":"ạ"}', sha: 's1' });
    expect(calls[0].url).toContain('?ref=main');
  });

  it('commits text and images in one commit after checking the file was not changed elsewhere', async () => {
    const posted: Array<{ url: string; body: unknown }> = [];
    const record = (sha: string) => (init: RequestInit) => {
      posted.push({ url: '', body: JSON.parse(String(init.body)) });
      return { sha };
    };
    const { impl, calls } = fakeFetch({
      '/git/ref/heads/main': { object: { sha: 'head' } },
      '/git/commits/head': { tree: { sha: 'tree0' } },
      '/contents/': { content: '', sha: 'loaded' },
      '/git/blobs': record('blob'),
      '/git/trees': record('tree1'),
      '/git/commits': record('commit1'),
      '/git/refs/heads/main': {},
    });
    const sha = await new GitHubClient('t', undefined, impl).commit(
      'msg',
      [
        { path: 'a.json', content: '{}' },
        { path: 'public/x.webp', content: 'AAAA', encoding: 'base64' },
      ],
      { 'a.json': 'loaded' }
    );
    expect(sha).toBe('commit1');
    expect(posted.map((p) => p.body)).toEqual(
      expect.arrayContaining([
        { content: '{}', encoding: 'utf-8' },
        { content: 'AAAA', encoding: 'base64' },
        { message: 'msg', tree: 'tree1', parents: ['head'] },
      ])
    );
    expect(calls.at(-1)!.init.method).toBe('PATCH');
  });

  it('stops with a clear message when the file changed since it was loaded', async () => {
    const { impl } = fakeFetch({
      '/git/ref/heads/main': { object: { sha: 'head' } },
      '/git/commits/head': { tree: { sha: 'tree0' } },
      '/contents/': { content: '', sha: 'newer' },
    });
    await expect(new GitHubClient('t', undefined, impl).commit('m', [], { 'a.json': 'loaded' })).rejects.toThrow('tải lại');
  });

  it('reads the latest deploy run, or null', async () => {
    const run = { status: 'completed', conclusion: 'success', html_url: 'u', created_at: 'c', head_sha: 'h' };
    const ok = fakeFetch({ '/actions/workflows/deploy.yml/runs': { workflow_runs: [run] } });
    await expect(new GitHubClient('t', undefined, ok.impl).latestDeploy()).resolves.toEqual({
      status: 'completed',
      conclusion: 'success',
      htmlUrl: 'u',
      createdAt: 'c',
      headSha: 'h',
    });
    const none = fakeFetch({ '/actions/': { workflow_runs: [] } });
    await expect(new GitHubClient('t', undefined, none.impl).latestDeploy()).resolves.toBeNull();
    const denied = fakeFetch({ '/actions/': {} }, { '/actions/': 403 });
    await expect(new GitHubClient('t', undefined, denied.impl).latestDeploy()).resolves.toBeNull();
  });

  it('uses the global fetch by default', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 200, json: async () => ({ workflow_runs: [] }) } as Response);
    await new GitHubClient('t').latestDeploy();
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe('image helpers', () => {
  it('fits inside without enlarging', () => {
    expect(planDraw(4000, 3000, { width: 2000, height: 2000, fit: 'inside' })).toEqual({ canvasWidth: 2000, canvasHeight: 1500, dx: 0, dy: 0, dw: 2000, dh: 1500 });
    expect(planDraw(800, 600, { width: 2000, height: 2000, fit: 'inside' }).canvasWidth).toBe(800);
  });

  it('letterboxes a menu page (contain) and crops for cover', () => {
    expect(planDraw(1000, 1000, { width: 1600, height: 2133, fit: 'contain' })).toEqual({ canvasWidth: 1600, canvasHeight: 2133, dx: 0, dy: 267, dw: 1600, dh: 1600 });
    expect(planDraw(2000, 1000, { width: 1200, height: 675, fit: 'cover' })).toEqual({ canvasWidth: 1200, canvasHeight: 675, dx: -75, dy: 0, dw: 1350, dh: 675 });
  });

  it('names uploads by month with a readable file name', () => {
    expect(fileBaseName('Ảnh Món Gà (1).JPG')).toBe('anh-mon-ga-1');
    expect(fileBaseName('Đặc biệt.png')).toBe('dac-biet');
    expect(fileBaseName('???.png')).toBe('anh');
    expect(uploadPath('Gỏi.jpg', new Date(2026, 11, 21), 'ab12')).toBe('media/uploads/admin/2026-12/goi-ab12.webp');
    expect(uploadPath('x.jpg')).toMatch(/^media\/uploads\/admin\/\d{4}-\d{2}\/x-[a-z0-9]+\.webp$/);
    expect(thumbnailPathFor('media/a.webp')).toBe('media/a-thumb.webp');
  });
});

describe('normalize', () => {
  it('derives prices, phone numbers and opening summaries', () => {
    expect(formatVnd(220000)).toBe('220.000 đ');
    expect(telFromHotline('0906 67 82 83')).toBe('0906678283');
    expect(openingSummary([{ days: 'T2', slots: ['a', 'b'] }, { days: 'T7', slots: ['c'] }])).toBe('T2: a & b | T7: c');
  });

  it('fills derived fields per file', () => {
    expect(normalizeContent('featured-menu', [{ priceVnd: 95000 }, { priceVnd: 'x' }]).map((i: any) => i.priceFormatted)).toEqual(['95.000 đ', '0 đ']);
    expect(normalizeContent('bars', [{ hotline: '0787 655 688' }])[0].hotlineTel).toBe('0787655688');
    const [b] = normalizeContent('branches', [{ hotline: '09 09', openingSchedule: [{ days: 'CN', slots: ['10:00 – 22:00'] }] }]);
    expect(b).toMatchObject({ hotlineTel: '0909', openingHours: 'CN: 10:00 – 22:00' });
    const g = normalizeContent('galleries', [
      { category: 'space-xuan-thuy', imageUrl: 'a' },
      { category: 'home-featured', imageUrl: 'b', branchId: 'x' },
    ]);
    expect(g).toEqual([
      { category: 'space-xuan-thuy', imageUrl: 'a', thumbnailUrl: 'a', branchId: 'xuan-thuy' },
      { category: 'home-featured', imageUrl: 'b', thumbnailUrl: 'b' },
    ]);
    const m = normalizeContent('branch-menus', { 'xuan-thuy': [{ imageUrl: 'p' }, { imageUrl: 'q', thumbnailUrl: 'qt' }] });
    expect(m['xuan-thuy']).toEqual([
      { imageUrl: 'p', thumbnailUrl: 'p', pageNumber: 1, branchId: 'xuan-thuy' },
      { imageUrl: 'q', thumbnailUrl: 'qt', pageNumber: 2, branchId: 'xuan-thuy' },
    ]);
    expect(normalizeContent('blog-posts', [{ publishedIso: '2026-12-24', publishedDate: '' }])[0]).toMatchObject({ publishedDate: '24/12/2026' });
    expect(normalizeContent('blog-posts', [{ publishedIso: '', publishedDate: '01/02/2025' }])[0]).toMatchObject({ publishedIso: '2025-02-01' });
    expect(normalizeContent('legal', { a: 1 })).toEqual({ a: 1 });
  });

  it('makes blank list items that keep their kind', () => {
    expect(blankLike({ id: 'x', category: 'drinks', name: 'a', n: 2, on: true, tags: ['a'], o: { t: 'b' } }, () => 'new')).toEqual({
      id: 'new',
      category: 'drinks',
      name: '',
      n: 0,
      on: false,
      tags: [],
      o: { t: '' },
    });
    expect(blankLike({ id: 'x' }).id).toMatch(/^moi-/);
  });
});

describe('labels', () => {
  it('recognises photo fields and long text', () => {
    expect(['imageUrl', 'coverImageUrl', 'heroImage', 'thumbnailUrl'].every(isImageField)).toBe(true);
    expect(['mapEmbedUrl', 'facebookUrl', 'title'].some(isImageField)).toBe(false);
    expect(isLongText('caption', '')).toBe(true);
    expect(isLongText('title', 'x'.repeat(100))).toBe(true);
    expect(isLongText('title', 'short')).toBe(false);
    expect(labelFor('hotline')).toBe('Hotline');
    expect(labelFor('unknownKey')).toBe('unknownKey');
  });

  it('summarises list items', () => {
    expect(itemSummary('abc', 0)).toBe('abc');
    expect(itemSummary('', 1)).toBe('Dòng 2');
    expect(itemSummary({ nameVi: 'Gỏi' }, 0)).toBe('Gỏi');
    expect(itemSummary({ title: ' ' }, 2)).toBe('Mục 3');
    expect(itemSummary(null, 0)).toBe('Mục 1');
  });
});
