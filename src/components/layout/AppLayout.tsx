import React, { useState, useEffect, useCallback } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, WifiOff, ChevronDown } from 'lucide-react';
import { BRANCHES, BRAND_INFO } from '../../data/branches.data';
import { BRAND_ASSETS } from '../../data/brand-assets.data';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { defaultReservationService } from '../../services/reservation.service';
import { defaultAnalyticsService } from '../../services/analytics.service';
import { OpeningHours } from '../common/OpeningHours';
import { DoorIntro } from '../decor/DoorIntro';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const MOBILE_NAV_LINKS = [
  { to: '/', label: 'Trang chủ', indent: false },
  { to: '/ve-chung-toi', label: 'Về chúng tôi', indent: false },
  { to: '/thuc-don', label: 'Thực đơn Tổng hợp', indent: false },
  {
    to: '/thuc-don-lac-thai-mac-thi-buoi',
    label: 'Thực đơn Mạc Thị Bưởi (Q.1)',
    indent: true,
  },
  {
    to: '/thuc-don-lac-thai-xuan-thuy',
    label: 'Thực đơn Xuân Thủy (Thảo Điền)',
    indent: true,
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
  'rounded-[22px] border border-[#C9A96E]/25 bg-[#0A100E]/97 py-3 backdrop-blur-lg';
const DROPDOWN_LINK =
  'block px-6 py-2.5 text-[13px] text-[#F3EDE2]/80 transition-colors hover:text-[#C9A96E]';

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
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleReconnect = useCallback(() => {
    void defaultReservationService.flushOfflineQueue();
  }, []);
  const { isOnline } = useNetworkStatus(handleReconnect);

  useScrollReveal(pathname);

  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-underline relative py-2 transition-colors duration-300 hover:text-[#C9A96E] ${
      isActive ? 'text-[#C9A96E]' : 'text-[#F3EDE2]/75'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#0F1714] text-[#F3EDE2] font-sans">
      <ScrollToTop />
      <DoorIntro logoSrc={BRAND_ASSETS.logoFull} />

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

      {/* Slim info line */}
      <div className="hidden lg:block border-b border-[#C9A96E]/10 bg-[#0A100E] text-[12px] text-[#F3EDE2]/55">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-10 py-2.5">
          <Link to="/lien-he" className="transition-colors hover:text-[#C9A96E]">
            Mở cửa tất cả các ngày trong tuần — xem giờ từng chi nhánh
          </Link>
          <div className="flex items-center gap-8">
            {BRANCHES.map((branch) => (
              <a
                key={branch.id}
                href={`tel:${branch.hotlineTel}`}
                className="transition-colors hover:text-[#C9A96E]"
              >
                {branch.shortName}
                <span className="ml-2 text-[#C9A96E]/90">{branch.hotline}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Header: split navigation around a centred wordmark */}
      <header
        data-testid="site-header"
        className={`site-header sticky top-0 z-40 border-b border-[#C9A96E]/15 bg-[#0F1714]/92 backdrop-blur-md ${
          isScrolled ? 'is-scrolled' : ''
        }`}
      >
        <div className="site-header__bar mx-auto grid max-w-[1320px] grid-cols-[1fr_auto_1fr] items-center px-5 py-4 lg:px-10 lg:py-5">
          {/* Left navigation */}
          <nav className="hidden lg:flex items-center gap-9 text-[13px] tracking-wide">
            <NavLink to="/ve-chung-toi" className={navLinkClass}>
              Về chúng tôi
            </NavLink>

            <div className="relative group">
              <NavLink to="/thuc-don" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <span>Thực đơn</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </span>
              </NavLink>
              <div className={DROPDOWN}>
                <div className={DROPDOWN_PANEL}>
                  <Link to="/thuc-don" className={DROPDOWN_LINK}>
                    Tổng quan Thực đơn
                  </Link>
                  <Link to="/thuc-don-lac-thai-mac-thi-buoi" className={DROPDOWN_LINK}>
                    Thực đơn Mạc Thị Bưởi (Q.1)
                  </Link>
                  <Link to="/thuc-don-lac-thai-xuan-thuy" className={DROPDOWN_LINK}>
                    Thực đơn Xuân Thủy (Thảo Điền)
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative group">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 py-2 text-[#F3EDE2]/75 transition-colors hover:text-[#C9A96E]"
              >
                <span>Không gian</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>
              <div className={DROPDOWN}>
                <div className={DROPDOWN_PANEL}>
                  <Link to="/khong-gian-lac-thai-mac-thi-buoi" className={DROPDOWN_LINK}>
                    Lạc Thái Mạc Thị Bưởi
                  </Link>
                  <Link to="/khong-gian-lac-thai-xuan-thuy-thao-dien" className={DROPDOWN_LINK}>
                    Lạc Thái Xuân Thủy
                  </Link>
                </div>
              </div>
            </div>
          </nav>

          {/* Mobile menu button */}
          <div className="lg:hidden">
            <button
              type="button"
              aria-label="Mở menu điều hướng"
              onClick={() => setMobileMenuOpen(true)}
              className="-ml-2 p-2 text-[#C9A96E]"
            >
              <Menu className="h-6 w-6" strokeWidth={1.25} />
            </button>
          </div>

          {/* Logo */}
          <Link to="/" className="flex justify-center" aria-label={BRAND_INFO.name}>
            <img
              src={BRAND_ASSETS.logoFull}
              alt="Lạc Thái"
              width={769}
              height={800}
              className="site-header__logo h-14 w-auto lg:h-[72px]"
            />
          </Link>

          {/* Right navigation + reservation */}
          <div className="flex items-center justify-end gap-9 text-[13px] tracking-wide">
            <nav className="hidden lg:flex items-center gap-9">
              <NavLink to="/blog" className={navLinkClass}>
                Blog & Tin tức
              </NavLink>
              <NavLink to="/lien-he" className={navLinkClass}>
                Liên hệ
              </NavLink>
            </nav>
            <Link
              to="/dat-ban"
              className="rounded-full border border-[#C9A96E]/70 px-4 py-2 lg:px-6 lg:py-2.5 text-[12px] lg:text-[13px] text-[#C9A96E] transition-colors duration-300 hover:bg-[#C9A96E] hover:text-[#0A100E]"
            >
              Đặt bàn
            </Link>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            data-testid="mobile-drawer"
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#0A100E] px-7 py-6 lg:hidden"
          >
            <div className="flex items-center justify-between">
              <img src={BRAND_ASSETS.logoFull} alt="Lạc Thái" className="h-14 w-auto" />
              <button
                type="button"
                aria-label="Đóng menu"
                onClick={() => setMobileMenuOpen(false)}
                className="-mr-2 p-2 text-[#C9A96E]"
              >
                <X className="h-6 w-6" strokeWidth={1.25} />
              </button>
            </div>
            <div className="gold-rule mt-6" />

            <nav className="mt-6 flex flex-col">
              {MOBILE_NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={
                    item.indent
                      ? 'py-2 pl-5 text-sm text-[#F3EDE2]/60 hover:text-[#C9A96E]'
                      : 'py-3 font-serif text-[26px] leading-tight text-[#F3EDE2] hover:text-[#C9A96E]'
                  }
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/dat-ban"
                className="mt-8 rounded-full bg-[#C9A96E] py-4 text-center text-sm tracking-wide text-[#0A100E]"
              >
                Đặt bàn ngay
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Main Route View */}
      <main className="flex-1">
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#0A100E] text-[#F3EDE2]/70">
        <div className="gold-rule" />

        {/* Closing invitation, framed by a temple-door arch */}
        <div className="mx-auto max-w-[1320px] px-6 pt-20 lg:px-10">
          <div className="relative mx-auto max-w-3xl rounded-t-full border border-b-0 border-[#C9A96E]/35 px-6 pb-16 pt-28 text-center sm:pt-36">
            <div className="absolute inset-x-5 top-5 bottom-0 rounded-t-full border border-b-0 border-[#C9A96E]/15" aria-hidden="true" />
            <img
              src={BRAND_ASSETS.logoMark}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="relative mx-auto h-12 w-auto opacity-90"
            />
            <p className="relative mt-8 font-serif text-4xl text-[#F3EDE2] sm:text-5xl lg:text-6xl">
              Hẹn quý khách tại <em className="text-[#C9A96E]">bàn tiệc</em>
            </p>
            <p className="relative mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#F3EDE2]/60">
              {BRAND_INFO.taglineVi}. Tinh hoa ẩm thực Thái Lan tại Sài Gòn từ năm{' '}
              {BRAND_INFO.establishedYear} — {BRAND_INFO.taglineEn}.
            </p>
            <Link
              to="/dat-ban"
              className="relative mt-9 inline-block rounded-full bg-[#C9A96E] px-10 py-4 text-[14px] tracking-wide text-[#0A100E] transition-colors duration-300 hover:bg-[#DCC497]"
            >
              Đặt bàn trực tuyến
            </Link>
          </div>
        </div>

        <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 border-t border-[#C9A96E]/35 py-14 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand Column */}
            <div>
              <img
                src={BRAND_ASSETS.logoFull}
                alt="Lạc Thái"
                width={769}
                height={800}
                loading="lazy"
                className="h-28 w-auto"
              />
              <p className="mt-5 font-serif text-xl text-[#F3EDE2]">{BRAND_INFO.name}</p>
              <p className="mt-3 text-[13px]">
                <a href="mailto:info@lacthai.com.vn" className="hover:text-[#C9A96E]">
                  Email: info@lacthai.com.vn
                </a>
              </p>
            </div>

            {/* Branch Columns */}
            {BRANCHES.map((branch) => (
              <div key={branch.id} className="text-[13px] leading-relaxed">
                <h3 className="font-serif text-xl text-[#C9A96E]">{branch.shortName}</h3>
                <p className="mt-4">{branch.address}</p>
                <p className="mt-2">
                  <a href={`tel:${branch.hotlineTel}`} className="hover:text-[#C9A96E]">
                    {branch.hotline}
                  </a>
                </p>
                <OpeningHours schedule={branch.openingSchedule} className="mt-4 text-[#F3EDE2]/75" />
                <div className="mt-4 flex flex-wrap gap-5">
                  <Link
                    to={branch.menuRoute}
                    className="border-b border-[#C9A96E]/40 pb-0.5 text-[#C9A96E] hover:border-[#C9A96E]"
                  >
                    Xem thực đơn
                  </Link>
                  <Link
                    to={branch.spaceRoute}
                    className="border-b border-[#C9A96E]/40 pb-0.5 text-[#C9A96E] hover:border-[#C9A96E]"
                  >
                    Xem không gian
                  </Link>
                </div>
              </div>
            ))}

            {/* Quick Links & Policies */}
            <div className="text-[13px]">
              <h3 className="font-serif text-xl text-[#C9A96E]">Liên kết</h3>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <Link to="/ve-chung-toi" className="hover:text-[#C9A96E]">
                    Về chúng tôi
                  </Link>
                </li>
                <li>
                  <Link to="/thuc-don" className="hover:text-[#C9A96E]">
                    Thực đơn Lạc Thái
                  </Link>
                </li>
                <li>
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

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#C9A96E]/12 py-7 text-[12px] text-[#F3EDE2]/40">
            <p>© {new Date().getFullYear()} Nhà Hàng Lạc Thái · lacthai.vn</p>
            <div className="flex gap-6">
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
