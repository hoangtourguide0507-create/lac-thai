import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { defaultBlogService } from '../services/blog.service';
import { SITE_PAGES } from '../data/site-pages.data';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { PageHero } from '../components/common/PageHero';

export const BlogListPage: React.FC = () => {
  const copy = SITE_PAGES.blog;
  useDocumentMeta({
    title: copy.metaTitle,
    description: copy.metaDescription,
  });

  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  const paginated = defaultBlogService.getPaginatedPosts(page, 6, searchQuery);

  // The next page is about as tall as this one, so without this the guest stays at the bottom.
  const listRef = useRef<HTMLElement>(null);
  const goToPage = (next: number) => {
    setPage(next);
    listRef.current?.scrollIntoView?.({ behavior: 'instant' as ScrollBehavior });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  return (
    <div>
      <PageHero
        eyebrow={copy.heroEyebrow}
        title={copy.heroTitle}
        imageUrl={copy.heroImage}
        intro={<p>{copy.heroIntro}</p>}
      />

      <section ref={listRef} className="section !pt-16">
        <div className="container-wide">
          <div className="flex flex-col justify-between gap-6 border-b border-[#F3EDE2]/10 pb-8 sm:flex-row sm:items-end">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F3EDE2]/50">
              Hiển thị {paginated.items.length} / {paginated.totalItems} bài viết
            </p>
            <input
              type="search"
              aria-label="Tìm bài viết"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Tìm kiếm bài viết..."
              className="field sm:max-w-xs"
            />
          </div>

          <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
            {paginated.items.map((post) => (
              <Link
                key={post.id}
                to={`/tin-tuc/${post.slug}`}
                data-testid="blog-post-card"
                className="group block"
              >
                <div className="zoom-frame aspect-[4/3] bg-[#141E1A]">
                  <img
                    src={post.thumbnailUrl}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C9A96E]">
                  {post.publishedDate}
                </p>
                <h2 className="mt-3 font-serif text-2xl leading-snug text-[#F3EDE2] transition-colors group-hover:text-[#C9A96E] line-clamp-2">
                  {post.title}
                </h2>
                <p className="mt-3 text-[14px] leading-[1.8] text-[#F3EDE2]/55 line-clamp-3">
                  {post.excerpt}
                </p>
                <span className="link-line mt-6 text-[#F3EDE2]">Đọc chi tiết</span>
              </Link>
            ))}
          </div>

          {paginated.totalPages > 1 && (
            <div className="mt-20 flex items-center justify-center gap-10 border-t border-[#F3EDE2]/10 pt-10 text-[11px] font-semibold uppercase tracking-[0.22em]">
              <button
                type="button"
                disabled={!paginated.hasPreviousPage}
                onClick={() => goToPage(Math.max(1, page - 1))}
                className="text-[#F3EDE2] transition-colors hover:text-[#C9A96E] disabled:opacity-30"
              >
                Trang trước
              </button>

              <span className="text-[#F3EDE2]/50">
                Trang {paginated.currentPage} / {paginated.totalPages}
              </span>

              <button
                type="button"
                disabled={!paginated.hasNextPage}
                onClick={() => goToPage(Math.min(paginated.totalPages, page + 1))}
                className="text-[#F3EDE2] transition-colors hover:text-[#C9A96E] disabled:opacity-30"
              >
                Trang sau
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
