import { describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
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

  it('opens Món Thái as a page grid with dish groups, and a page in the reader', async () => {
    const user = userEvent.setup();
    renderXuanThuy();

    await user.click(card(/^Món Thái/));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('menu-page-card')).toHaveLength(31);
    const groups = within(screen.getByRole('group', { name: 'Nhóm món' })).getAllByRole('button');
    expect(groups.map((b) => b.textContent)).toEqual([
      'Tất cả', 'Signature', 'Khai vị', 'Gỏi', 'Súp', 'Hải sản', 'Cà ri', 'Món chính',
      'Rau', 'Hủ tiếu', 'Cơm', 'Lẩu', 'Tráng miệng', 'Thuần chay',
    ]);

    await user.click(screen.getAllByTestId('menu-page-card')[5]);
    const dialog = screen.getByRole('dialog', { name: 'Thực đơn Món Thái' });
    const pages = within(dialog).getAllByRole('img', { name: /^Món Thái — Trang \d+$/ });
    expect(pages).toHaveLength(31);
    expect(pages[0]).toHaveAttribute('src', expect.stringMatching(/mon-thai\/01\.webp$/));
    expect(screen.getByTestId('book-counter')).toHaveTextContent('Trang 6 / 31');
    expect(document.body.style.overflow).toBe('hidden');

    await user.click(within(dialog).getByRole('button', { name: 'Đóng thực đơn' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(screen.getAllByTestId('menu-page-card')).toHaveLength(31);

    await user.click(screen.getByRole('button', { name: 'Tất cả thực đơn' }));
    expect(screen.getAllByTestId('menu-category-card')).toHaveLength(3);
  });

  it('jumps between dish groups from the bar under the page being read', async () => {
    const user = userEvent.setup();
    renderXuanThuy('/thuc-don-lac-thai-xuan-thuy?muc=mon-thai');
    await user.click(screen.getAllByTestId('menu-page-card')[0]);
    const bar = screen.getByRole('navigation', { name: 'Chuyển nhanh tới nhóm món' });
    // The cover belongs to no group
    expect(bar.querySelector('[aria-current]')).toBeNull();

    const hotpot = within(bar).getByRole('button', { name: 'Lẩu' });
    await user.click(hotpot);
    expect(screen.getByTestId('book-counter')).toHaveTextContent('Trang 26 / 31');
    expect(hotpot).toHaveAttribute('aria-current', 'true');
  });

  it('opens Drink List straight in the reader, with its own groups to jump between', async () => {
    const user = userEvent.setup();
    renderXuanThuy('/menu-drink-list');
    const bar = screen.getByRole('navigation', { name: 'Chuyển nhanh tới nhóm món' });
    expect(within(bar).getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Cocktail', 'Rượu mạnh', 'Whisky', 'Rượu vang', 'Bia & nước ngọt',
    ]);
    await user.click(within(bar).getByRole('button', { name: 'Whisky' }));
    expect(screen.getByTestId('book-counter')).toHaveTextContent('Trang 5 / 11');
  });

  it('has no group bar in By The Lost Art, which has no dish groups', () => {
    renderXuanThuy('/menu-by-the-lost-art');
    expect(screen.queryByRole('navigation', { name: 'Chuyển nhanh tới nhóm món' })).not.toBeInTheDocument();
  });

  it('enlarges a page on a double tap or with the button, and back', async () => {
    const user = userEvent.setup();
    renderXuanThuy('/thuc-don-lac-thai-xuan-thuy?muc=mon-thai');
    await user.click(screen.getAllByTestId('menu-page-card')[4]);

    const page = screen.getByRole('img', { name: 'Món Thái — Trang 5' });
    await user.click(page);
    expect(screen.queryByTestId('book-zoom')).not.toBeInTheDocument();
    await user.click(page);
    const zoomed = screen.getByRole('img', { name: 'Món Thái — Trang 5 (phóng to)' });
    await user.dblClick(zoomed);
    expect(screen.queryByTestId('book-zoom')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Phóng to để đọc chữ nhỏ' }));
    expect(screen.getByTestId('book-zoom')).toBeInTheDocument();
    await user.keyboard('{ArrowDown}{Escape}');
    expect(screen.queryByTestId('book-zoom')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Phóng to để đọc chữ nhỏ' }));
    await user.click(screen.getByRole('button', { name: 'Thu nhỏ' }));
    expect(screen.queryByTestId('book-zoom')).not.toBeInTheDocument();
  });

  it('offers the next menu at the end and closes with Escape', async () => {
    const user = userEvent.setup();
    renderXuanThuy();

    await user.click(card(/^Món Thái/));
    await user.click(screen.getAllByTestId('menu-page-card')[0]);
    await user.click(screen.getByRole('button', { name: /Xem tiếp: By The Lost Art/ }));
    expect(screen.getByRole('dialog', { name: 'Thực đơn By The Lost Art' })).toBeInTheDocument();
    expect(screen.getByTestId('book-counter')).toHaveTextContent('Trang 1 / 3');
    expect(screen.getAllByRole('img', { name: /^By The Lost Art — Trang/ })[0]).toHaveAttribute(
      'src',
      expect.stringMatching(/lost-art\/01-v3\.webp$/)
    );

    await user.click(screen.getByRole('button', { name: /Xem tiếp: Drink List/ }));
    expect(screen.getByTestId('book-counter')).toHaveTextContent('Trang 1 / 11');
    // the last book points back to the first
    expect(screen.getByRole('button', { name: /Xem tiếp: Món Thái/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /0909 89 80 64/ })).toHaveAttribute(
      'href',
      'tel:0909898064'
    );

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('moves page by page with the arrow keys and follows the page on screen', async () => {
    const user = userEvent.setup();
    const scrolled: string[] = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this.getAttribute('data-page-index') ?? '');
    };
    const scrollTo = vi.fn();
    Element.prototype.scrollTo = scrollTo as unknown as typeof Element.prototype.scrollTo;

    let fire: ((entries: Array<Partial<IntersectionObserverEntry>>) => void) | undefined;
    const original = window.IntersectionObserver;
    class FakeObserver {
      constructor(cb: (entries: Array<Partial<IntersectionObserverEntry>>) => void) {
        fire = cb;
      }
      observe() {}
      disconnect() {}
    }
    (window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = FakeObserver;

    try {
      renderXuanThuy('/thuc-don-lac-thai-xuan-thuy?muc=drink-list');
      const counter = screen.getByTestId('book-counter');

      await user.keyboard('{ArrowDown}');
      await user.keyboard('{PageDown}');
      expect(scrolled).toEqual(['1', '2']);
      expect(counter).toHaveTextContent('Trang 3 / 11');
      await user.keyboard('{ArrowUp}');
      expect(counter).toHaveTextContent('Trang 2 / 11');

      // scrolling with the wheel / finger: the page crossing the middle wins
      const figures = document.querySelectorAll('figure[data-page-index]');
      act(() => fire?.([{ isIntersecting: true, target: figures[7] }]));
      expect(counter).toHaveTextContent('Trang 8 / 11');
      act(() => fire?.([{ isIntersecting: false, target: figures[2] }]));
      expect(counter).toHaveTextContent('Trang 8 / 11');

      // progress bar follows the scroll position
      const scroller = screen.getByTestId('book-scroll');
      Object.defineProperty(scroller, 'scrollHeight', { value: 2000, configurable: true });
      Object.defineProperty(scroller, 'clientHeight', { value: 1000, configurable: true });
      scroller.scrollTop = 500;
      fireEvent.scroll(scroller);
      expect(screen.getByTestId('book-progress')).toHaveStyle({ width: '50%' });

      await user.click(screen.getByRole('button', { name: 'Về trang đầu' }));
      expect(scrollTo).toHaveBeenCalled();
      expect(counter).toHaveTextContent('Trang 1 / 11');

      await user.click(screen.getByRole('button', { name: 'Phóng to trang' }));
      expect(screen.getByRole('button', { name: 'Thu nhỏ trang' })).toBeInTheDocument();
    } finally {
      (window as unknown as { IntersectionObserver: unknown }).IntersectionObserver = original;
    }
  });

  it('opens the card named in ?muc= straight away (for links in posts) and closes back to the cards', async () => {
    const user = userEvent.setup();
    renderXuanThuy('/thuc-don-lac-thai-xuan-thuy?muc=lost-art');
    expect(screen.getByRole('dialog', { name: 'Thực đơn By The Lost Art' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Đóng thực đơn' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('menu-category-card')).toHaveLength(3);
  });

  it.each([
    ['/menu-by-the-lost-art', 'By The Lost Art'],
    ['/menu-drink-list', 'Drink List'],
  ])('opens %s on its own address with the bar title, and closes back to the cards', async (url, title) => {
    const user = userEvent.setup();
    renderXuanThuy(url);
    expect(screen.getByRole('dialog', { name: `Thực đơn ${title}` })).toBeInTheDocument();
    expect(document.title).toBe('by The Lost Art | Menu Bar');
    await user.click(screen.getByRole('button', { name: 'Đóng thực đơn' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.title).toContain('Nhà hàng Lạc Thái');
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
