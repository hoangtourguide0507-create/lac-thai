import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AboutPage } from '../AboutPage';
import { MenuHubPage } from '../MenuHubPage';
import { BranchMenuPage } from '../BranchMenuPage';

describe('AboutPage, MenuHubPage & BranchMenuPage (TDD)', () => {
  it('renders AboutPage (/ve-chung-toi) with brand story paragraphs and two branches summary', () => {
    render(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Câu Chuyện Lạc Thái/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Mê ẩm thực Thái Lan là trót mê sự hòa trộn tinh tế/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/71\/1 Mạc Thị Bưởi/i)).toBeInTheDocument();
    expect(screen.getByText(/48bis Xuân Thủy/i)).toBeInTheDocument();
  });

  it('renders MenuHubPage (/thuc-don) with category filter buttons and interactive dish search', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MenuHubPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Thực Đơn Nhà Hàng Lạc Thái/i })
    ).toBeInTheDocument();

    // Filter by Món đặc sắc, Thức uống, and Tất cả
    await user.click(screen.getByRole('button', { name: /Món đặc sắc/i }));
    expect(
      screen.getByText('CÁ TRÊ CHIÊN XÙ VÀ SỐT GỎI XOÀI')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Thức uống/i }));
    expect(screen.getByText('THAI TEA')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Tất cả$/i }));

    // Search for a dish without accents ("ca tre")
    const searchInput = screen.getByPlaceholderText(
      /Tìm món đặc sắc hoặc thức uống/i
    );
    await user.type(searchInput, 'ca tre');

    expect(
      screen.getByText('CÁ TRÊ CHIÊN XÙ VÀ SỐT GỎI XOÀI')
    ).toBeInTheDocument();
    expect(screen.queryByText('XÔI XOÀI')).not.toBeInTheDocument();
  });

  it('renders BranchMenuPage for Mạc Thị Bưởi (42 pages) and Xuân Thủy (45 pages) with dish groups and the reader', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <MemoryRouter>
        <BranchMenuPage branchId="mac-thi-buoi" />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', {
        name: /Thực đơn Chi nhánh Mạc Thị Bưởi - HCM/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/42 trang thực đơn/i)).toBeInTheDocument();

    expect(screen.getAllByTestId('menu-page-card')).toHaveLength(42);
    const curry = screen.getByRole('button', { name: 'Cà ri' });
    await user.click(curry);
    expect(curry).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByTestId('menu-page-card')).toHaveLength(2);

    // The reader opens on the tapped page, with the whole menu around it
    await user.click(screen.getAllByTestId('menu-page-card')[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByTestId('book-counter')).toHaveTextContent('Trang 18 / 42');
    await user.click(screen.getByRole('button', { name: 'Đóng thực đơn' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tất cả' }));
    expect(screen.getAllByTestId('menu-page-card')).toHaveLength(42);

    unmount();

    // Render Xuan Thuy (45 pages)
    render(
      <MemoryRouter>
        <BranchMenuPage branchId="xuan-thuy" />
      </MemoryRouter>
    );
    expect(
      screen.getByRole('heading', {
        name: /Thực đơn Chi nhánh Xuân Thuỷ - HCM/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/45 trang thực đơn/i)).toBeInTheDocument();
  });
});
