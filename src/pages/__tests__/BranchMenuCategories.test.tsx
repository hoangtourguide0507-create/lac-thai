import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { BranchMenuPage } from '../BranchMenuPage';
import { MenuOptimizationService } from '../../services/menu-optimization.service';
import { MenuService, defaultMenuService } from '../../services/menu.service';

const renderXuanThuy = (url = '/thuc-don-lac-thai-xuan-thuy') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <BranchMenuPage branchId="xuan-thuy" />
    </MemoryRouter>
  );

describe('Xuân Thủy menu — MÓN THÁI / BY THE LOST ART / DRINK LIST cards', () => {
  it('shows three menu cards in order and opens MÓN THÁI by default', () => {
    renderXuanThuy();

    const cards = screen.getAllByTestId('menu-category-card');
    expect(cards.map((c) => c.textContent)).toEqual([
      'Món TháiXem thực đơn',
      'By The Lost ArtXem thực đơn',
      'Drink ListXem thực đơn',
    ]);
    expect(cards[0]).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { level: 2, name: /Món Thái/i })).toBeInTheDocument();

    // 36 food pages + 1 vegetarian promo page, no drink pages
    const pages = screen.getAllByTestId('menu-page-card');
    expect(pages).toHaveLength(37);
    expect(within(pages[0]).getByText('Trang 1')).toBeInTheDocument();
    expect(screen.queryByText('Thức uống')).not.toBeInTheDocument();
  });

  it('switches to DRINK LIST and to BY THE LOST ART', async () => {
    const user = userEvent.setup();
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;
    renderXuanThuy();

    await user.click(screen.getByRole('button', { name: /Drink List Xem thực đơn/i }));
    expect(screen.getByRole('button', { name: /Drink List Xem thực đơn/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getAllByTestId('menu-page-card')).toHaveLength(11);
    expect(scrollSpy).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /By The Lost Art Xem thực đơn/i }));
    const lostArtPages = screen.getAllByTestId('menu-page-card');
    expect(lostArtPages).toHaveLength(3);
    expect(within(lostArtPages[0]).getByRole('img')).toHaveAttribute(
      'src',
      expect.stringMatching(/lost-art\/01-thumb\.webp$/)
    );
    expect(within(lostArtPages[0]).getByText('Lost Art')).toBeInTheDocument();
  });

  it('shows a coming-soon note with the hotline while a card has no pages', async () => {
    const user = userEvent.setup();
    const saved = defaultMenuService.getBranchMenuPages('xuan-thuy', 'all');
    const version = defaultMenuService.getMenuVersion('xuan-thuy');
    defaultMenuService.setBranchMenuPages(
      'xuan-thuy',
      saved.filter((p) => p.section !== 'lost-art'),
      version
    );
    try {
      renderXuanThuy();
      await user.click(screen.getByRole('button', { name: /By The Lost Art Xem thực đơn/i }));
      expect(screen.queryAllByTestId('menu-page-card')).toHaveLength(0);
      expect(screen.getByText('Sắp ra mắt')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Gọi 0909 89 80 64/i })).toHaveAttribute(
        'href',
        'tel:0909898064'
      );
    } finally {
      defaultMenuService.setBranchMenuPages('xuan-thuy', saved, version);
    }
  });

  it('opens the card named in ?muc= and the lightbox titles use the card name', async () => {
    const user = userEvent.setup();
    renderXuanThuy('/thuc-don-lac-thai-xuan-thuy?muc=drink-list');

    expect(screen.getByRole('button', { name: /Drink List Xem thực đơn/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    const firstPage = screen.getAllByTestId('menu-page-card')[0];
    expect(within(firstPage).getByRole('img')).toHaveAttribute(
      'src',
      expect.stringMatching(/drink-list\/01-thumb\.webp$/)
    );
    await user.click(firstPage);
    expect(screen.getByRole('dialog')).toHaveTextContent(/Drink List — Trang 1/i);
  });

  it('keeps the plain filter (no cards) for Mạc Thị Bưởi', () => {
    render(
      <MemoryRouter>
        <BranchMenuPage branchId="mac-thi-buoi" />
      </MemoryRouter>
    );
    expect(screen.queryAllByTestId('menu-category-card')).toHaveLength(0);
    expect(screen.getByRole('button', { name: /Món ăn chính/i })).toBeInTheDocument();
  });
});

describe('MenuOptimizationService — lost-art section', () => {
  it('infers lost-art from file names and keeps other sections when replacing it', () => {
    const menu = new MenuService();
    const optimizer = new MenuOptimizationService(menu);
    expect(optimizer.inferMenuSection('/media/lost-art-01.png')).toBe('lost-art');

    const before = menu.getBranchMenuPages('xuan-thuy', 'all').length;
    const lostArtBefore = menu.getBranchMenuPages('xuan-thuy', 'lost-art').length;
    const result = optimizer.replaceBranchMenu(
      'xuan-thuy',
      [{ sourceUrlOrPath: '/media/la-01.png' }, { sourceUrlOrPath: '/media/la-02.png' }],
      { mode: 'section', targetSection: 'lost-art' }
    );
    expect(result.totalPages).toBe(before - lostArtBefore + 2);
    const lostArt = result.pages.filter((p) => p.section === 'lost-art');
    expect(lostArt).toHaveLength(2);
    expect(lostArt[0].title).toMatch(/By The Lost Art Xuân Thủy/);
  });
});
