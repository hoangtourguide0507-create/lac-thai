import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { defaultBlogService } from '../services/blog.service';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

/**
 * Turns `[chữ](đường-dẫn)` inside a paragraph or list item into a link.
 * Paths starting with "/" stay inside the site; other addresses open in a new tab.
 */
const INLINE_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const linkClass = 'text-[#C9A96E] underline decoration-[#C9A96E]/40 underline-offset-4 hover:decoration-[#C9A96E]';

export const renderInlineLinks = (text: string): React.ReactNode[] => {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_LINK)) {
    const [whole, label, href] = match;
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    nodes.push(
      href.startsWith('/') ? (
        <Link key={start} to={href} className={linkClass}>
          {label}
        </Link>
      ) : (
        <a key={start} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {label}
        </a>
      )
    );
    last = start + whole.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
};

export const BlogDetailPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const post = defaultBlogService.getPostBySlug(slug);

  useDocumentMeta({
    title: post
      ? `${post.title} | Blog Nhà hàng Lạc Thái`
      : 'Không tìm thấy bài viết | Nhà hàng Lạc Thái',
    description: post?.excerpt,
  });

  if (!post) {
    return (
      <section className="container-narrow py-32 text-center">
        <span className="eyebrow">Blog</span>
        <h1 className="mt-6 font-serif text-4xl text-[#F3EDE2]">
          Không tìm thấy bài viết
        </h1>
        <p className="mx-auto mt-6 max-w-md text-[15px] leading-[1.8] text-[#F3EDE2]/60">
          Bài viết bạn đang tìm kiếm không tồn tại hoặc đã được chuyển sang chuyên mục khác.
        </p>
        <Link to="/blog" className="btn-line mt-10">
          Quay lại trang Blog
        </Link>
      </section>
    );
  }

  const relatedPosts = defaultBlogService.getRelatedPosts(post.slug, 5);

  return (
    <article className="pb-24 pt-16 lg:pt-24">
      <header className="container-narrow text-center">
        <Link to="/blog" className="link-line text-[#F3EDE2]/70">
          Tất cả bài viết Blog
        </Link>
        <p className="mt-12 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C9A96E]">
          Ngày đăng: {post.publishedDate}
        </p>
        <h1 className="mt-6 font-serif text-[40px] leading-[1.1] text-[#F3EDE2] sm:text-6xl">
          {post.title}
        </h1>
        <span className="rule mx-auto mt-10" />
        <p className="mx-auto mt-10 max-w-2xl text-lg leading-[1.8] text-[#F3EDE2]/70">
          {post.excerpt}
        </p>
      </header>

      <div className="container-wide mt-16">
        <img
          src={post.thumbnailUrl}
          alt={post.title}
          className="max-h-[640px] w-full object-cover"
        />
      </div>

      {/* Structured Article Content Blocks */}
      <div className="container-narrow mt-16">
        <div className="mx-auto max-w-[680px] space-y-7 text-[17px] leading-[1.95] text-[#F3EDE2]/80">
          {post.contentParagraphs.map((block, index) => {
            if (block.type === 'heading') {
              return (
                <h2 key={index} className="pt-8 font-serif text-3xl text-[#F3EDE2]">
                  {block.text}
                </h2>
              );
            }
            if (block.type === 'image' && block.imageUrl) {
              return (
                <figure key={index} className="my-12">
                  <img
                    src={block.imageUrl}
                    alt={block.imageAlt ?? post.title}
                    loading="lazy"
                    className="w-full object-cover"
                  />
                  {block.imageAlt && (
                    <figcaption className="mt-4 text-center text-[13px] italic text-[#F3EDE2]/50">
                      {block.imageAlt}
                    </figcaption>
                  )}
                </figure>
              );
            }
            if (block.type === 'list' && block.items) {
              return (
                <ul key={index} className="space-y-3">
                  {block.items.map((li, idx) => (
                    <li key={idx} className="border-l border-[#C9A96E]/50 pl-5">
                      {renderInlineLinks(li)}
                    </li>
                  ))}
                </ul>
              );
            }
            return <p key={index}>{renderInlineLinks(block.text ?? '')}</p>;
          })}
        </div>

        {/* Related Keywords */}
        {post.relatedKeywords.length > 0 && (
          <div className="mx-auto mt-16 max-w-[680px] border-t border-[#F3EDE2]/10 pt-8 text-[13px] text-[#F3EDE2]/50">
            <span className="mr-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A96E]">
              Từ khóa
            </span>
            {post.relatedKeywords.join(', ')}
          </div>
        )}
      </div>

      {/* Booking invitation */}
      <div className="container-narrow mt-24">
        <div className="border-y border-[#F3EDE2]/10 py-16 text-center">
          <h3 className="font-serif text-3xl text-[#F3EDE2] sm:text-4xl">
            Trải nghiệm hương vị Thái chuẩn vị ngay hôm nay
          </h3>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-[1.8] text-[#F3EDE2]/60">
            Đặt bàn trực tuyến tại chi nhánh Quận 1 hoặc Thảo Điền chỉ trong 30 giây.
          </p>
          <Link to="/dat-ban" className="btn-gold mt-10">
            Đặt bàn ngay
          </Link>
        </div>
      </div>

      {/* Related Posts */}
      <section className="container-wide mt-24">
        <h2 className="eyebrow">Bài viết liên quan</h2>
        <div className="mt-8 grid grid-cols-1 border-t border-[#F3EDE2]/10 sm:grid-cols-2 lg:grid-cols-3">
          {relatedPosts.map((rel) => (
            <Link
              key={rel.id}
              to={`/tin-tuc/${rel.slug}`}
              className="group border-b border-[#F3EDE2]/10 py-8 sm:pr-8"
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F3EDE2]/40">
                {rel.publishedDate}
              </span>
              <h3 className="mt-3 font-serif text-xl leading-snug text-[#F3EDE2] transition-colors group-hover:text-[#C9A96E] line-clamp-2">
                {rel.title}
              </h3>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
};
