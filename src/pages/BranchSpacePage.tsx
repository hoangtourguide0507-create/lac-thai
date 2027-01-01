import React from 'react';
import { Link } from 'react-router-dom';
import { BRANCHES } from '../data/branches.data';
import { GALLERY_IMAGES } from '../data/galleries.data';
import { BranchId } from '../domain/models';
import { useLightbox } from '../hooks/useLightbox';
import { LightboxModal } from '../components/common/LightboxModal';
import { SITE_PAGES } from '../data/site-pages.data';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { OpeningHours } from '../components/common/OpeningHours';
import { PageHero } from '../components/common/PageHero';
import { defaultBlogService } from '../services/blog.service';

/** Party guide linked from both branch pages; the link hides itself if the post is removed in /admin. */
const PARTY_POST_SLUG = 'tiec-cuoi-nam-tat-nien-quan-1-thao-dien';

export interface BranchSpacePageProps {
  branchId: BranchId;
}

export const BranchSpacePage: React.FC<BranchSpacePageProps> = ({ branchId }) => {
  const branch =
    BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0];

  const categoryKey =
    branchId === 'mac-thi-buoi' ? 'space-mac-thi-buoi' : 'space-xuan-thuy';
  const spacePhotos = GALLERY_IMAGES.filter(
    (img) => img.category === categoryKey
  );

  useDocumentMeta({
    title: `Không gian ${branch.name} | Nhà hàng Lạc Thái`,
    description: `Chiêm ngưỡng không gian kiến trúc Thái Lan sang trọng tại ${branch.name} (${branch.address}).`,
  });

  const lightbox = useLightbox(spacePhotos);
  const partyPost = defaultBlogService.getPostBySlug(PARTY_POST_SLUG);

  return (
    <div>
      <PageHero
        eyebrow={SITE_PAGES.space.heroEyebrow}
        title={`Không gian ${branch.name}`}
        imageUrl={spacePhotos[0].imageUrl}
        intro={<p>{branch.address}</p>}
      />

      <section className="section">
        <div className="container-wide grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <span className="eyebrow">{SITE_PAGES.space.highlightsEyebrow}</span>
            <h2 className="mt-6 font-serif text-4xl text-[#F3EDE2] sm:text-5xl">
              Không gian {branch.shortName}
            </h2>
            <ul className="mt-10 space-y-5 text-[15px] leading-[1.85] text-[#F3EDE2]/70">
              {branch.highlights.map((item) => (
                <li key={item} className="border-l border-[#C9A96E]/50 pl-5">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <dl className="border-b border-[#F3EDE2]/12">
              <div className="info-row">
                <dt>Địa chỉ</dt>
                <dd className="text-[#F3EDE2]/80">{branch.address}</dd>
              </div>
              <div className="info-row">
                <dt>Điện thoại</dt>
                <dd className="text-[#F3EDE2]/80">{branch.hotline}</dd>
              </div>
              <div className="info-row">
                <dt>Giờ mở cửa</dt>
                <dd className="text-[#F3EDE2]/80">
                  <OpeningHours schedule={branch.openingSchedule} />
                </dd>
              </div>
            </dl>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to={`/dat-ban?chi-nhanh=${branch.id}`} className="btn-gold">
                Đặt bàn ngay
              </Link>
              <Link to={branch.menuRoute} className="btn-line">
                Xem Thực đơn
              </Link>
            </div>
            {partyPost && (
              <p className="mt-8 text-[15px] leading-[1.85] text-[#F3EDE2]/70">
                Đi theo nhóm đông?{' '}
                <Link
                  to={`/tin-tuc/${partyPost.slug}`}
                  className="text-[#C9A96E] underline decoration-[#C9A96E]/40 underline-offset-4 hover:decoration-[#C9A96E]"
                >
                  Đặt tiệc cuối năm, tất niên công ty tại Lạc Thái
                </Link>
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="section !pt-0">
        <div className="container-wide grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2">
          {spacePhotos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              data-testid="space-gallery-card"
              onClick={() => lightbox.openAt(idx)}
              className={`group text-left ${idx === 0 ? 'md:col-span-2' : ''}`}
            >
              <div className={`zoom-frame bg-[#141E1A] ${idx === 0 ? 'aspect-[16/8]' : 'aspect-[3/2]'}`}>
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="mt-5 font-serif text-xl text-[#F3EDE2] transition-colors group-hover:text-[#C9A96E]">
                {photo.title}
              </h3>
              {photo.caption && (
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#F3EDE2]/50">
                  {photo.caption}
                </p>
              )}
            </button>
          ))}
        </div>
      </section>

      <LightboxModal
        isOpen={lightbox.isOpen}
        items={spacePhotos}
        currentIndex={lightbox.currentIndex}
        isZoomed={lightbox.isZoomed}
        onClose={lightbox.close}
        onNext={lightbox.next}
        onPrev={lightbox.prev}
        onToggleZoom={lightbox.toggleZoom}
      />
    </div>
  );
};
