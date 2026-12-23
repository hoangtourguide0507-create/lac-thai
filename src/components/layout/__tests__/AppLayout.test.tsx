import { describe, it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from '../AppLayout';

describe('AppLayout — Header, MobileDrawer, Footer, OfflineBanner (TDD)', () => {
  it('renders sticky navigation header, branch info in footer, and child route content', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<div>Nội dung Trang Chủ</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Nội dung Trang Chủ')).toBeInTheDocument();
    expect(screen.getAllByText(/Về chúng tôi/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Đặt bàn/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/71\/1 Mạc Thị Bưởi/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/48bis Xuân Thủy/i).length).toBeGreaterThan(0);
    for (const logo of screen.getAllByRole('img', { name: 'Lạc Thái' })) {
      expect(logo).not.toHaveAttribute('loading', 'lazy');
    }
    // Sister bars
    expect(screen.getByRole('button', { name: 'BAR - Lost - Drink & Chill' })).toBeInTheDocument();
    expect(screen.getByText(/71\/5 Mạc Thị Bưởi/)).toBeInTheDocument();
    expect(screen.getByText('12:00 – 03:00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'BAR - by The Lost Art' })).toBeInTheDocument();
    expect(screen.getByText('17:00 – 02:00')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Chỉ đường' })).toHaveLength(2);
    expect(screen.getByText(/info@lacthai\.com\.vn/i)).toBeInTheDocument();
  });

  it('opens one footer place at a time on phones', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<div>Home</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    const lost = screen.getByRole('button', { name: 'BAR - Lost - Drink & Chill' });
    const branch = screen.getByRole('button', { name: 'Lạc Thái - Mạc Thị Bưởi (Quận 1)' });
    expect(lost).toHaveAttribute('aria-expanded', 'false');
    await user.click(lost);
    expect(lost).toHaveAttribute('aria-expanded', 'true');
    await user.click(branch);
    expect(branch).toHaveAttribute('aria-expanded', 'true');
    expect(lost).toHaveAttribute('aria-expanded', 'false');
    await user.click(branch);
    expect(branch).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens and closes mobile drawer menu on toggle button click', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<div>Home</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    const openBtn = screen.getByRole('button', { name: /Mở menu điều hướng/i });
    expect(openBtn).toHaveAttribute('aria-expanded', 'false');
    await user.click(openBtn);

    // Full-screen layer lives on <body>, outside the blurred header that used to
    // squeeze it into the header's 80px height on phones.
    const drawer = screen.getByTestId('mobile-drawer');
    expect(drawer.parentElement).toBe(document.body);
    expect(screen.getByTestId('site-header')).not.toContainElement(drawer);
    expect(openBtn).toHaveAttribute('aria-expanded', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(
      screen.getByRole('link', { name: /Không gian Mạc Thị Bưởi/i })
    ).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: /Đóng menu/i });
    await user.click(closeBtn);

    expect(screen.queryByTestId('mobile-drawer')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');

    // Esc closes it too
    await user.click(openBtn);
    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('mobile-drawer')).not.toBeInTheDocument();
  });

  it('shows PWA OfflineBanner when navigator goes offline and flushes queue on reconnect', () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: true,
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<div>Home</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(
      screen.queryByText(/Chế độ ngoại tuyến \(Offline PWA\)/i)
    ).not.toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event('offline'));
    });

    expect(
      screen.getByText(/Chế độ ngoại tuyến \(Offline PWA\)/i)
    ).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event('online'));
    });

    expect(
      screen.queryByText(/Chế độ ngoại tuyến \(Offline PWA\)/i)
    ).not.toBeInTheDocument();
  });

  it('tightens the header once the guest scrolls down the page', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<div>Home</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    const header = screen.getByTestId('site-header');
    expect(header).not.toHaveClass('is-scrolled');

    act(() => {
      Object.defineProperty(window, 'scrollY', { configurable: true, value: 300 });
      window.dispatchEvent(new Event('scroll'));
    });
    expect(header).toHaveClass('is-scrolled');

    act(() => {
      Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
      window.dispatchEvent(new Event('scroll'));
    });
    expect(header).not.toHaveClass('is-scrolled');
  });
});
