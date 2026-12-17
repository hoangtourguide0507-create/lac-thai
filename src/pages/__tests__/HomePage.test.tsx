import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { HomePage } from '../HomePage';

describe('HomePage — Hero Parallax, Brand Story, Featured Menu Tabs, Space Gallery, Latest Blogs (TDD)', () => {
  it('renders Hero Parallax banner, brand heritage summary, and default signature dishes', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Vị Thái chuẩn cho người sành/i })
    ).toBeInTheDocument();

    expect(screen.getByText(/Make food, not war/i)).toBeInTheDocument();
    expect(
      screen.getAllByText(/Best Thai food in Viet Nam/i).length
    ).toBeGreaterThan(0);

    // The old text price list is gone…
    expect(screen.queryByText(/Món Ngon Đặc Sắc/i)).not.toBeInTheDocument();
    expect(screen.queryByText('CÁ TRÊ CHIÊN XÙ VÀ SỐT GỎI XOÀI')).not.toBeInTheDocument();

    // …replaced by the three menu books, each opening the Xuân Thủy reader directly
    expect(
      screen.getByRole('heading', { name: 'Một Buổi Tối, Ba Cuốn Thực Đơn' })
    ).toBeInTheDocument();
    const books = screen.getAllByTestId('home-menu-book');
    expect(books.map((b) => b.textContent)).toEqual([
      'Món TháiXem thực đơn',
      'By The Lost ArtXem thực đơn',
      'Drink ListXem thực đơn',
    ]);
    expect(books.map((b) => b.getAttribute('href'))).toEqual([
      '/thuc-don-lac-thai-xuan-thuy?muc=mon-thai',
      '/thuc-don-lac-thai-xuan-thuy?muc=lost-art',
      '/thuc-don-lac-thai-xuan-thuy?muc=drink-list',
    ]);
    expect(
      screen.getByRole('link', { name: 'Xem thực đơn Mạc Thị Bưởi (Quận 1)' })
    ).toHaveAttribute('href', '/thuc-don-lac-thai-mac-thi-buoi');
  });

  it('opens Lightbox when clicking a gallery photo', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    // Click a Home Gallery photo to open LightboxModal
    const galleryButtons = screen.getAllByTestId('home-gallery-item');
    expect(galleryButtons.length).toBe(6);

    await user.click(galleryButtons[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
