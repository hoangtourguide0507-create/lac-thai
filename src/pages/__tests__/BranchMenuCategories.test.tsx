import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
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

const card = (name: RegExp) => screen.getByRole('button', { name });

describe('Xuân Thủy menu — only the three cards MÓN THÁI / BY THE LOST ART / DRINK LIST', () => {
  it('shows just the three cards, no page grid and no section heading', () => {
    renderXuanThuy();

    const cards = screen.getAllByTestId('menu-category-card');
    expect(cards.map((c) => c.textContent)).toEqual([
      'Món TháiXem thực đơn',
      'By The Lost ArtXem thực đơn',
      'Drink ListXem thực đơn',
    ]);
    expect(screen.queryAllByTestId('menu-page-card')).toHaveLength(0);
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens each card as a page-by-page viewer and closes it again', async () => {
    const user = userEvent.setup();
    renderXuanThuy();

    await user.click(card(/^Món Thái/));
    let dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Món Thái — Trang 1');
    expect(dialog).toHaveTextContent('1 / 31');
    expect(screen.getByRole('img', { name: /Món Thái — Trang 1/ })).toHaveAttribute(
      'src',
      expect.stringMatching(/mon-thai\/01\.webp$/)
    );

    await user.click(screen.getByRole('button', { name: 'Ảnh tiếp theo' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('2 / 31');

    await user.click(screen.getByRole('button', { name: 'Đóng' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(card(/^By The Lost Art/));
    dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('By The Lost Art — Trang 1');
    expect(dialog).toHaveTextContent('1 / 3');
    expect(screen.getByRole('img', { name: /By The Lost Art — Trang 1/ })).toHaveAttribute(
      'src',
      expect.stringMatching(/lost-art\/01-v2\.webp$/)
    );

    // Escape closes; the same card opens again
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(card(/^By The Lost Art/));
    expect(screen.getByRole('dialog')).toHaveTextContent('1 / 3');
    await user.click(screen.getByRole('button', { name: 'Đóng' }));

    await user.click(card(/^Drink List/));
    expect(screen.getByRole('dialog')).toHaveTextContent('1 / 11');
  });

  it('turns pages with a swipe on phones', async () => {
    renderXuanThuy('/thuc-don-lac-thai-xuan-thuy?muc=drink-list');
    const stage = screen.getByTestId('lightbox-stage');

    fireEvent.touchStart(stage, { touches: [{ clientX: 300 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 150 }] });
    expect(screen.getByRole('dialog')).toHaveTextContent('2 / 11');

    fireEvent.touchStart(stage, { touches: [{ clientX: 150 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 300 }] });
    expect(screen.getByRole('dialog')).toHaveTextContent('1 / 11');

    // a short movement is not a swipe
    fireEvent.touchStart(stage, { touches: [{ clientX: 150 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 170 }] });
    expect(screen.getByRole('dialog')).toHaveTextContent('1 / 11');
  });

  it('opens the card named in ?muc= straight away (for links in posts)', () => {
    renderXuanThuy('/thuc-don-lac-thai-xuan-thuy?muc=lost-art');
    expect(screen.getByRole('dialog')).toHaveTextContent('By The Lost Art — Trang 1');
  });

  it('marks a card with no pages yet as coming soon and keeps it closed', () => {
    const saved = defaultMenuService.getBranchMenuPages('xuan-thuy', 'all');
    const version = defaultMenuService.getMenuVersion('xuan-thuy');
    defaultMenuService.setBranchMenuPages(
      'xuan-thuy',
      saved.filter((p) => p.section !== 'lost-art'),
      version
    );
    try {
      renderXuanThuy();
      const lostArt = card(/^By The Lost Art/);
      expect(lostArt).toHaveTextContent('Sắp ra mắt');
      expect(lostArt).toBeDisabled();
    } finally {
      defaultMenuService.setBranchMenuPages('xuan-thuy', saved, version);
    }
  });

  it('keeps the plain page grid with filters for Mạc Thị Bưởi', () => {
    render(
      <MemoryRouter>
        <BranchMenuPage branchId="mac-thi-buoi" />
      </MemoryRouter>
    );
    expect(screen.queryAllByTestId('menu-category-card')).toHaveLength(0);
    expect(screen.getByRole('button', { name: /Món ăn chính/i })).toBeInTheDocument();
    expect(screen.getAllByTestId('menu-page-card').length).toBe(42);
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
