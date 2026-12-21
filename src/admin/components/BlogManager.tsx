import React, { useMemo, useState } from 'react';
import { BlogContentBlock, BlogPost } from '../../domain/models';
import { CONTENT_FILES } from '../../content/content-schemas';
import { useContentFile } from '../useContentFile';
import { useAdmin } from '../AdminContext';
import { ImageField } from './ImageField';
import { SaveBar } from './SaveBar';
import { IMAGE_PRESETS } from '../lib/images';
import {
  buildAutoExcerpt,
  ensureUniqueSlug,
  parseRawBlogContent,
  slugifyVietnamese,
} from '../../services/blog-ingestion.service';
import { removeVietnameseTones } from '../../services/menu.service';

const spec = CONTENT_FILES.find((s) => s.key === 'blog-posts')!;

const todayIso = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const newPost = (): BlogPost => ({
  id: `post-${Date.now()}`,
  slug: '',
  title: '',
  publishedDate: '',
  publishedIso: todayIso(),
  excerpt: '',
  thumbnailUrl: '',
  contentParagraphs: [{ type: 'paragraph', text: '' }],
  relatedKeywords: [],
});

/** Fills in what the writer left empty, the way the site expects it. */
export function finishPost(post: BlogPost, otherSlugs: string[]): BlogPost {
  const title = post.title.trim();
  const blocks = post.contentParagraphs
    .map((b) => (b.type === 'list' ? { ...b, items: (b.items ?? []).map((i) => i.trim()).filter(Boolean) } : b))
    .filter((b) => !(b.type === 'paragraph' && !b.text?.trim()));
  const slug = ensureUniqueSlug(slugifyVietnamese(post.slug || title), otherSlugs);
  return {
    ...post,
    title,
    slug,
    contentParagraphs: blocks,
    excerpt: post.excerpt.trim() || buildAutoExcerpt(blocks, title),
    thumbnailUrl: post.thumbnailUrl || blocks.find((b) => b.type === 'image' && b.imageUrl)?.imageUrl || '',
    relatedKeywords: post.relatedKeywords.map((k) => k.trim()).filter(Boolean),
    ...(post.seoMeta ? { seoMeta: { ...post.seoMeta, canonicalPath: `/tin-tuc/${slug}` } } : {}),
  };
}

const BLOCK_LABELS: Record<BlogContentBlock['type'], string> = {
  paragraph: 'Đoạn văn',
  heading: 'Tiêu đề phụ',
  image: 'Ảnh',
  list: 'Danh sách',
};

const BlockEditor: React.FC<{
  block: BlogContentBlock;
  index: number;
  onChange: (b: BlogContentBlock) => void;
}> = ({ block, index, onChange }) => {
  const label = `${BLOCK_LABELS[block.type]} ${index + 1}`;
  if (block.type === 'image') {
    return (
      <div className="space-y-3">
        <ImageField label={label} value={block.imageUrl ?? ''} preset={IMAGE_PRESETS.blog} onChange={(p) => onChange({ ...block, imageUrl: p })} />
        <label className="adm-field">
          <span className="adm-label">Chú thích ảnh</span>
          <input className="adm-input" value={block.imageAlt ?? ''} onChange={(e) => onChange({ ...block, imageAlt: e.target.value })} />
        </label>
      </div>
    );
  }
  if (block.type === 'list') {
    return (
      <label className="adm-field">
        <span className="adm-label">{label} (mỗi dòng một ý)</span>
        <textarea
          className="adm-input min-h-[96px]"
          value={(block.items ?? []).join('\n')}
          onChange={(e) => onChange({ ...block, items: e.target.value.split('\n') })}
        />
      </label>
    );
  }
  if (block.type === 'heading') {
    return (
      <label className="adm-field">
        <span className="adm-label">{label}</span>
        <input className="adm-input text-lg font-semibold" value={block.text ?? ''} onChange={(e) => onChange({ ...block, text: e.target.value })} />
      </label>
    );
  }
  return (
    <label className="adm-field">
      <span className="adm-label">{label}</span>
      <textarea
        className="adm-input min-h-[120px]"
        rows={Math.min(14, Math.max(4, Math.ceil((block.text ?? '').length / 80)))}
        value={block.text ?? ''}
        onChange={(e) => onChange({ ...block, text: e.target.value })}
      />
    </label>
  );
};

const PostEditor: React.FC<{
  post: BlogPost;
  isNew: boolean;
  otherSlugs: string[];
  onChange: (p: BlogPost) => void;
  onDelete: () => void;
}> = ({ post, isNew, otherSlugs, onChange, onDelete }) => {
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [paste, setPaste] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = (patch: Partial<BlogPost>) => onChange({ ...post, ...patch });
  const blocks = post.contentParagraphs;
  const setBlocks = (next: BlogContentBlock[]) => set({ contentParagraphs: next });

  const setTitle = (title: string) =>
    set(slugTouched ? { title } : { title, slug: ensureUniqueSlug(slugifyVietnamese(title), otherSlugs) });

  const moveBlock = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    setBlocks(next);
  };

  return (
    <div className="space-y-6">
      <label className="adm-field">
        <span className="adm-label">Tiêu đề bài viết</span>
        <input className="adm-input text-xl font-semibold" value={post.title} onChange={(e) => setTitle(e.target.value)} />
      </label>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="adm-field">
          <span className="adm-label">Ngày đăng</span>
          <input type="date" className="adm-input" value={post.publishedIso} onChange={(e) => set({ publishedIso: e.target.value })} />
        </label>
        <div className="adm-field">
          <label className="adm-label" htmlFor="post-slug">
            Đường dẫn bài viết
          </label>
          <input
            id="post-slug"
            className="adm-input font-mono text-sm"
            value={post.slug}
            onChange={(e) => {
              setSlugTouched(true);
              set({ slug: e.target.value });
            }}
          />
          <span className="text-xs text-stone-500">lacthai.vn/tin-tuc/{slugifyVietnamese(post.slug || post.title) || '…'}</span>
        </div>
      </div>

      <ImageField label="Ảnh đại diện" value={post.thumbnailUrl} preset={IMAGE_PRESETS.blog} onChange={(p) => set({ thumbnailUrl: p })} />

      <label className="adm-field">
        <span className="adm-label">Tóm tắt (để trống sẽ tự lấy từ đoạn đầu)</span>
        <textarea className="adm-input min-h-[80px]" value={post.excerpt} onChange={(e) => set({ excerpt: e.target.value })} />
      </label>

      <fieldset className="adm-group">
        <legend className="adm-legend">Nội dung bài viết</legend>
        <ol className="space-y-4">
          {blocks.map((block, i) => (
            <li key={i} className="rounded-md border border-stone-200 bg-white p-4">
              <BlockEditor block={block} index={i} onChange={(b) => setBlocks(blocks.map((x, j) => (j === i ? b : x)))} />
              <div className="mt-3 flex gap-2">
                <button type="button" className="adm-icon" aria-label={`Đưa khối ${i + 1} lên`} disabled={i === 0} onClick={() => moveBlock(i, -1)}>
                  ↑
                </button>
                <button type="button" className="adm-icon" aria-label={`Đưa khối ${i + 1} xuống`} disabled={i === blocks.length - 1} onClick={() => moveBlock(i, 1)}>
                  ↓
                </button>
                <button type="button" className="adm-icon text-red-700" aria-label={`Xóa khối ${i + 1}`} onClick={() => setBlocks(blocks.filter((_, j) => j !== i))}>
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(BLOCK_LABELS) as Array<BlogContentBlock['type']>).map((type) => (
            <button
              key={type}
              type="button"
              className="adm-btn"
              onClick={() => setBlocks([...blocks, type === 'list' ? { type, items: [''] } : type === 'image' ? { type, imageUrl: '', imageAlt: '' } : { type, text: '' }])}
            >
              + {BLOCK_LABELS[type]}
            </button>
          ))}
        </div>
        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-medium text-stone-700">Dán nhanh cả bài từ Word / Facebook</summary>
          <p className="mt-2 text-xs text-stone-500">
            Mỗi đoạn cách nhau một dòng trống. Dòng bắt đầu bằng # sẽ thành tiêu đề phụ.
          </p>
          <textarea aria-label="Văn bản dán vào" className="adm-input mt-2 min-h-[140px]" value={paste} onChange={(e) => setPaste(e.target.value)} />
          <button
            type="button"
            className="adm-btn mt-2"
            disabled={!paste.trim()}
            onClick={() => {
              const parsed = parseRawBlogContent(paste, post.title).map(({ imageMeta: _m, ...b }) => b);
              setBlocks([...blocks.filter((b) => b.type !== 'paragraph' || b.text?.trim()), ...parsed]);
              setPaste('');
            }}
          >
            Thêm vào nội dung
          </button>
        </details>
      </fieldset>

      <label className="adm-field">
        <span className="adm-label">Từ khóa (cách nhau bằng dấu phẩy)</span>
        <input
          className="adm-input"
          value={post.relatedKeywords.join(', ')}
          onChange={(e) => set({ relatedKeywords: e.target.value.split(',') })}
        />
      </label>

      {!isNew && (
        <div className="border-t border-stone-200 pt-4">
          {confirmDelete ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-red-800">Xóa bài này khỏi website?</span>
              <button type="button" className="adm-btn text-red-700" onClick={onDelete}>
                Xóa bài viết
              </button>
              <button type="button" className="adm-btn" onClick={() => setConfirmDelete(false)}>
                Không xóa
              </button>
            </div>
          ) : (
            <button type="button" className="adm-btn text-red-700" onClick={() => setConfirmDelete(true)}>
              Xóa bài này…
            </button>
          )}
        </div>
      )}
    </div>
  );
};

/** Tạp chí: list of posts, writing a new one, editing or removing one. */
export const BlogManager: React.FC = () => {
  const file = useContentFile(spec);
  const { previewUrl } = useAdmin();
  const posts = (file.value ?? []) as BlogPost[];
  const [editing, setEditing] = useState<{ post: BlogPost; isNew: boolean } | null>(null);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');

  const filtered = useMemo(() => {
    const q = removeVietnameseTones(query.trim());
    return q ? posts.filter((p) => removeVietnameseTones(p.title).includes(q)) : posts;
  }, [posts, query]);

  if (file.state === 'loading') return <p className="text-stone-600">Đang tải bài viết…</p>;
  if (file.state === 'error') {
    return (
      <div role="alert" className="rounded-md bg-red-50 p-4 text-red-800">
        <p>{file.error}</p>
        <button type="button" className="adm-btn mt-3" onClick={() => void file.reload()}>
          Thử lại
        </button>
      </div>
    );
  }

  if (editing) {
    const otherSlugs = posts.filter((p) => p.id !== editing.post.id).map((p) => p.slug);
    const publish = async () => {
      const done = finishPost(editing.post, otherSlugs);
      const next = editing.isNew ? [done, ...posts] : posts.map((p) => (p.id === done.id ? done : p));
      const ok = await file.save(`${editing.isNew ? 'Đăng bài' : 'Sửa bài'}: ${done.title}`, next);
      if (ok) {
        setNotice(`Đã lưu bài “${done.title}”. Bài sẽ hiện trên website sau khoảng 2–3 phút tại /tin-tuc/${done.slug}.`);
        setEditing(null);
      }
    };
    const remove = async () => {
      const ok = await file.save(`Xóa bài: ${editing.post.title}`, posts.filter((p) => p.id !== editing.post.id));
      if (ok) {
        setNotice(`Đã xóa bài “${editing.post.title}”.`);
        setEditing(null);
      }
    };
    return (
      <div>
        <button type="button" className="mb-4 text-sm text-stone-600 hover:text-stone-900" onClick={() => setEditing(null)}>
          ← Tất cả bài viết
        </button>
        <h1 className="mb-6 text-2xl font-semibold text-stone-900">{editing.isNew ? 'Viết bài mới' : 'Sửa bài viết'}</h1>
        <PostEditor
          post={editing.post}
          isNew={editing.isNew}
          otherSlugs={otherSlugs}
          onChange={(post) => setEditing({ ...editing, post })}
          onDelete={() => void remove()}
        />
        <SaveBar
          dirty
          saving={file.saving}
          error={file.error}
          issues={file.issues}
          savedAt={null}
          saveLabel={editing.isNew ? 'Đăng bài lên website' : 'Lưu & đăng lên website'}
          onSave={() => void publish()}
          onDiscard={() => setEditing(null)}
        />
      </div>
    );
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Tạp chí</h1>
          <p className="mt-1 text-sm text-stone-600">{posts.length} bài viết, bài mới nhất ở đầu.</p>
        </div>
        <button type="button" className="adm-btn-primary" onClick={() => { setNotice(''); setEditing({ post: newPost(), isNew: true }); }}>
          + Viết bài mới
        </button>
      </header>
      {notice && (
        <p role="status" className="mb-4 rounded-md bg-emerald-50 p-3 text-sm text-emerald-900">
          {notice}
        </p>
      )}
      <input
        type="search"
        aria-label="Tìm bài viết"
        placeholder="Tìm theo tiêu đề…"
        className="adm-input mb-4 max-w-sm"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul className="divide-y divide-stone-200 rounded-md border border-stone-200 bg-white">
        {filtered.map((post) => (
          <li key={post.id}>
            <button
              type="button"
              className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-stone-50"
              onClick={() => { setNotice(''); setEditing({ post: structuredClone(post), isNew: false }); }}
            >
              <img src={previewUrl(post.thumbnailUrl)} alt="" className="h-14 w-20 shrink-0 rounded object-cover" />
              <span className="flex-1">
                <span className="block font-medium text-stone-900">{post.title}</span>
                <span className="text-xs text-stone-500">{post.publishedDate}</span>
              </span>
              <span className="text-sm text-stone-500">Sửa</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
