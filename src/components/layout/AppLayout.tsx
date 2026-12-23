import React, { useState, useEffect, useCallback } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { Menu, X, WifiOff, ChevronDown } from 'lucide-react';
import { BRANCHES, BRAND_INFO } from '../../data/branches.data';
import { BARS } from '../../data/bars.data';
import { BRAND_ASSETS } from '../../data/brand-assets.data';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { defaultReservationService } from '../../services/reservation.service';
import { defaultAnalyticsService } from '../../services/analytics.service';
import { FooterPlace } from './FooterPlace';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const MOBILE_NAV_LINKS = [
  { to: '/', label: 'Trang chủ', indent: false },
  { to: '/ve-chung-toi', label: 'Về chúng tôi', indent: false },
  {
    to: '/thuc-don-lac-thai-mac-thi-buoi',
    label: 'Thực đơn Mạc Thị Bưởi (Q.1)',
    indent: false,
  },
  {
    to: '/thuc-don-lac-thai-xuan-thuy',
    label: 'Thực đơn Xuân Thủy (Thảo Điền)',
    indent: false,
  },
  {
    to: '/khong-gian-lac-thai-mac-thi-buoi',
    label: 'Không gian Mạc Thị Bưởi',
    indent: false,
  },
  {
    to: '/khong-gian-lac-thai-xuan-thuy-thao-dien',
    label: 'Không gian Xuân Thủy',
    indent: false,
  },
  { to: '/blog', label: 'Blog & Tin tức', indent: false },
  { to: '/lien-he', label: 'Liên hệ', indent: false },
];

const DROPDOWN =
  'invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity duration-300 absolute left-1/2 -translate-x-1/2 top-full pt-4 w-72';
const DROPDOWN_PANEL =
  'border border-[#F3EDE2]/10 bg-[#0A100E] py-4';
const DROPDOWN_LINK =
  'block px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F3EDE2]/70 transition-colors hover:text-[#C9A96E]';

export const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    defaultAnalyticsService.trackPageView(pathname, document.title);
  }, [pathname]);
  return null;
};

export const AppLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  /** Phones: the footer place whose details are showing (one at a time). */
  const [openPlaceId, setOpenPlaceId] = useState<string | null>(null);
  const togglePlace = (id: string) => setOpenPlaceId((current) => (current === id ? null : id));
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // While the phone menu is open: keep the page behind still, close on Esc.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  const handleReconnect = useCallback(() => {
    void defaultReservationService.flushOfflineQueue();
  }, []);
  const { isOnline } = useNetworkStatus(handleReconnect);
  // Bookings saved offline are also retried when the guest comes back to the site.
  useEffect(() => handleReconnect(), [handleReconnect]);

  useScrollReveal(pathname);

  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-underline relative py-2 transition-colors duration-300 hover:text-[#F3EDE2] ${
      isActive ? 'text-[#F3EDE2]' : 'text-[#F3EDE2]/60'
    }`;

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#0F1714] text-[#F3EDE2] font-sans">
      <ScrollToTop />

      {/* Offline PWA Status Banner */}
      {!isOnline && (
        <div
          role="status"
          className="bg-[#C9A96E] text-[#0A100E] px-4 py-2 text-center text-xs md:text-sm flex items-center justify-center gap-2 z-50"
        >
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>
            Chế độ ngoại tuyến (Offline PWA) — Bạn vẫn có thể xem Thực đơn, Không gian và lưu yêu cầu Đặt bàn.
          </span>
        </div>
      )}

      {/* Header: navigation split around a centred logo */}
      <header
        data-testid="site-header"
        className={`site-header sticky top-0 z-40 border-b border-[#F3EDE2]/8 bg-[#0F1714]/95 backdrop-blur-md ${
          isScrolled ? 'is-scrolled' : ''
        }`}
      >
        <div className="site-header__bar container-wide grid grid-cols-[1fr_auto_1fr] items-center py-4 lg:py-6">
          <nav className="hidden lg:flex items-center gap-10 text-[11px] font-semibold uppercase tracking-[0.24em]">
            <NavLink to="/ve-chung-toi" className={navLinkClass}>
              Về chúng tôi
            </NavLink>

            <div className="relative group">
              <NavLink to="/thuc-don" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <span>Thực đơn</span>
                  <ChevronDown className="h-3 w-3 opacity-50" />
                </span>
              </NavLink>
              <div className={DROPDOWN}>
                <div className={DROPDOWN_PANEL}>
                  <Link to="/thuc-don-lac-thai-mac-thi-buoi" className={DROPDOWN_LINK}>
                    Mạc Thị Bưởi (Q.1)
                  </Link>
                  <Link to="/thuc-don-lac-thai-xuan-thuy" className={DROPDOWN_LINK}>
                    Xuân Thủy (Thảo Điền)
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative group">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 py-2 uppercase tracking-[0.24em] text-[#F3EDE2]/60 transition-colors hover:text-[#F3EDE2]"
              >
                <span>Không gian</span>
                <ChevronDown className="h-3 w-3 opacity-50" />
              </button>
              <div className={DROPDOWN}>
                <div className={DROPDOWN_PANEL}>
                  <Link to="/khong-gian-lac-thai-mac-thi-buoi" className={DROPDOWN_LINK}>
                    Mạc Thị Bưởi (Q.1)
                  </Link>
                  <Link to="/khong-gian-lac-thai-xuan-thuy-thao-dien" className={DROPDOWN_LINK}>
                    Xuân Thủy (Thảo Điền)
                  </Link>
                </div>
              </div>
            </div>
          </nav>

          <div className="lg:hidden">
            <button
              type="button"
              aria-label="Mở menu điều hướng"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-drawer"
              onClick={() => setMobileMenuOpen(true)}
              className="-ml-2 p-2 text-[#F3EDE2]"
            >
              <Menu className="h-6 w-6" strokeWidth={1} />
            </button>
          </div>

          <Link to="/" className="flex justify-center" aria-label={BRAND_INFO.name}>
            <img
              src={BRAND_ASSETS.logoFull}
              alt="Lạc Thái"
              width={769}
              height={800}
              className="site-header__logo h-12 w-auto lg:h-[68px]"
            />
          </Link>

          <div className="flex items-center justify-end gap-10 text-[11px] font-semibold uppercase tracking-[0.24em]">
            <nav className="hidden lg:flex items-center gap-10">
              <NavLink to="/blog" className={navLinkClass}>
                Blog & Tin tức
              </NavLink>
              <NavLink to="/lien-he" className={navLinkClass}>
                Liên hệ
              </NavLink>
            </nav>
            <Link
              to="/dat-ban"
              className="whitespace-nowrap border border-[#C9A96E] px-3 py-2.5 tracking-[0.18em] text-[#C9A96E] transition-colors duration-300 hover:bg-[#C9A96E] hover:text-[#0A100E] sm:px-4 sm:tracking-[0.24em] lg:px-6 lg:py-3"
            >
              Đặt bàn
            </Link>
          </div>
        </div>

        {/* Mobile Drawer — rendered on <body>: the header's blur effect would otherwise
            squeeze a full-screen layer into the header's own 80px height. */}
        {mobileMenuOpen &&
          createPortal(
          <div
            id="mobile-drawer"
            data-testid="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu điều hướng"
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto overscroll-contain bg-[#0A100E] px-7 py-6 lg:hidden"
          >
            <div className="flex items-center justify-between">
              <img src={BRAND_ASSETS.logoFull} alt="Lạc Thái" className="h-12 w-auto" />
              <button
                type="button"
                aria-label="Đóng menu"
                onClick={() => setMobileMenuOpen(false)}
                className="-mr-2 p-2 text-[#F3EDE2]"
              >
                <X className="h-6 w-6" strokeWidth={1} />
              </button>
            </div>

            <nav className="mt-10 flex flex-col border-t border-[#F3EDE2]/10">
              {MOBILE_NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={
                    item.indent
                      ? 'py-2 pl-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F3EDE2]/55 hover:text-[#C9A96E]'
                      : 'border-b border-[#F3EDE2]/10 py-4 font-serif text-[26px] leading-tight text-[#F3EDE2] hover:text-[#C9A96E]'
                  }
                >
                  {item.label}
                </Link>
              ))}
              <Link to="/dat-ban" className="btn-gold mt-10">
                Đặt bàn ngay
              </Link>
            </nav>
          </div>,
          document.body
        )}
      </header>

      {/* Main Route View */}
      <main className="flex-1">
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#F3EDE2]/8 bg-[#0A100E] text-[#F3EDE2]/65">
        <div className="container-narrow py-24 text-center lg:py-32">
          <span className="eyebrow">Đặt bàn</span>
          <p className="mt-6 font-serif text-4xl text-[#F3EDE2] sm:text-5xl">
            Hẹn quý khách tại Lạc Thái
          </p>
          <p className="mx-auto mt-6 max-w-lg text-[15px] leading-[1.8]">
            {BRAND_INFO.taglineVi}. Tinh hoa ẩm thực Thái Lan tại Sài Gòn từ năm{' '}
            {BRAND_INFO.establishedYear} — {BRAND_INFO.taglineEn}.
          </p>
          <Link to="/dat-ban" className="btn-gold mt-10">
            Đặt bàn trực tuyến
          </Link>
        </div>

        <div className="container-wide">
          <div className="grid grid-cols-1 gap-14 max-md:gap-0 border-t border-[#F3EDE2]/10 py-16 max-md:pb-10 md:grid-cols-2 lg:grid-cols-[1.1fr_1.4fr_1.4fr_1fr] lg:gap-12">
            <div className="max-md:mb-8 max-md:text-center lg:row-span-2">
              {/* Not lazy: it reuses the header's copy. Loading it again on scroll could fail on phones. */}
              <img
                src={BRAND_ASSETS.logoFull}
                alt="Lạc Thái"
                width={769}
                height={800}
                className="h-24 w-auto max-md:mx-auto"
              />
              <p className="mt-6 text-[13px]">
                <a href={`mailto:${BRAND_INFO.email}`} className="hover:text-[#C9A96E]">
                  Email: {BRAND_INFO.email}
                </a>
              </p>
            </div>

            {BRANCHES.map((branch) => (
              <FooterPlace
                key={branch.id}
                name={`Lạc Thái - ${branch.shortName}`}
                address={branch.address}
                hotline={branch.hotline}
                hotlineTel={branch.hotlineTel}
                openingSchedule={branch.openingSchedule}
                isOpen={openPlaceId === branch.id}
                onToggle={() => togglePlace(branch.id)}
              >
                  <Link to={branch.menuRoute} className="link-line">
                    Xem thực đơn
                  </Link>
                  <Link to={branch.spaceRoute} className="link-line">
                    Xem không gian
                  </Link>
              </FooterPlace>
            ))}

            {/* On desktop each bar sits under the branch it shares an address with. */}
            {BARS.map((bar) => (
              <FooterPlace
                key={bar.id}
                name={`BAR - ${bar.name}`}
                address={bar.address}
                hotline={bar.hotline}
                hotlineTel={bar.hotlineTel}
                openingSchedule={bar.openingSchedule}
                isOpen={openPlaceId === bar.id}
                onToggle={() => togglePlace(bar.id)}
              >
                  {bar.menuRoute && (
                    <Link to={bar.menuRoute} className="link-line">
                      Xem thực đơn
                    </Link>
                  )}
                  {bar.websiteUrl && (
                    <a href={bar.websiteUrl} target="_blank" rel="noreferrer" className="link-line">
                      Xem website
                    </a>
                  )}
                  <a href={bar.mapUrl} target="_blank" rel="noreferrer" className="link-line">
                    Chỉ đường
                  </a>
              </FooterPlace>
            ))}

            <div className="text-[13px] lg:col-start-4 lg:row-span-2 lg:row-start-1">
              <h3 className="eyebrow max-md:hidden">Liên kết</h3>
              {/* Phones keep only the links the top menu does not already have. */}
              <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3 pt-8 md:mt-5 md:block md:space-y-3 md:pt-0">
                <li className="max-md:hidden">
                  <Link to="/ve-chung-toi" className="hover:text-[#C9A96E]">
                    Về chúng tôi
                  </Link>
                </li>
                <li className="max-md:hidden">
                  <Link to="/thuc-don" className="hover:text-[#C9A96E]">
                    Thực đơn Lạc Thái
                  </Link>
                </li>
                <li className="max-md:hidden">
                  <Link to="/blog" className="hover:text-[#C9A96E]">
                    Blog ẩm thực Thái
                  </Link>
                </li>
                <li>
                  <Link to="/chinh-sach" className="hover:text-[#C9A96E]">
                    Chính sách bảo mật
                  </Link>
                </li>
                <li>
                  <Link to="/quy-dinh" className="hover:text-[#C9A96E]">
                    Quy định chung
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-[#F3EDE2]/10 py-8 text-[11px] uppercase tracking-[0.2em] text-[#F3EDE2]/40 sm:flex-row">
            <p>© {new Date().getFullYear()} Nhà Hàng Lạc Thái</p>
            <div className="flex gap-8">
              <a href={BRAND_INFO.facebookUrl} target="_blank" rel="noreferrer" className="hover:text-[#C9A96E]">
                Facebook
              </a>
              <a href={BRAND_INFO.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-[#C9A96E]">
                Instagram
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
