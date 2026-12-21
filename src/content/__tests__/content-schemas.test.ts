import fixturePosts from '../../test-fixtures/content/blog-posts.json';
import fixturePages from '../../test-fixtures/content/pages.json';
import { CONTENT_FILES, sameShapeIssues, validateContent } from '../content-schemas';

const spec = (key: string) => CONTENT_FILES.find((s) => s.key === key)!;

describe('content-schemas', () => {
  it('reports a missing title, a bad slug and a duplicate slug on blog posts', () => {
    const posts = structuredClone(fixturePosts);
    posts[0].title = ' ';
    posts[1].slug = 'Có Dấu';
    posts[2].slug = posts[3].slug;
    const issues = validateContent(spec('blog-posts'), posts);
    expect(issues.some((i) => i.startsWith('0.title'))).toBe(true);
    expect(issues.some((i) => i.startsWith('1.slug'))).toBe(true);
    expect(issues.some((i) => i.includes('bị trùng'))).toBe(true);
  });

  it('reports empty blocks by type', () => {
    const posts = structuredClone(fixturePosts);
    posts[0].contentParagraphs = [
      { type: 'paragraph', text: '' },
      { type: 'image' },
      { type: 'list', items: [' '] },
    ] as never;
    const issues = validateContent(spec('blog-posts'), posts);
    expect(issues).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Đoạn văn'),
        expect.stringContaining('chưa có ảnh'),
        expect.stringContaining('chưa có dòng'),
      ])
    );
  });

  it('keeps the shape of pages.json: missing fields, wrong kinds and emptied text', () => {
    const pages = structuredClone(fixturePages) as Record<string, any>;
    delete pages.home.storyTitle;
    pages.about.pillars = 'x';
    pages.menu.heroTitle = '';
    pages.home.stats[1] = { value: 2 };
    const issues = validateContent(spec('pages'), pages, fixturePages);
    expect(issues).toEqual(
      expect.arrayContaining([
        'home.storyTitle: bị thiếu',
        'about.pillars: phải là danh sách',
        'menu.heroTitle: không được để trống',
        'home.stats[1].value: phải là string',
        'home.stats[1].label: bị thiếu',
      ])
    );
    expect(validateContent(spec('pages'), fixturePages, fixturePages)).toEqual([]);
  });

  it('sameShapeIssues handles roots, empty reference lists and objects replaced by values', () => {
    expect(sameShapeIssues('x', {})).toEqual(['(gốc): sai kiểu dữ liệu']);
    expect(sameShapeIssues([1, 'a'], [])).toEqual([]);
    expect(sameShapeIssues({ a: [] }, { a: { b: 1 } })).toEqual(['a: sai kiểu dữ liệu']);
  });

  it('requires the three gallery groups and two branches', () => {
    expect(validateContent(spec('galleries'), [])).toEqual(
      expect.arrayContaining([expect.stringContaining('home-featured')])
    );
    expect(validateContent(spec('branches'), [])[0]).toContain('2 chi nhánh');
  });
});
