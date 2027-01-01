import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminApp, { TOKEN_KEY } from '../AdminApp';
import { CLASSIC_TOKEN_ERROR, REMEMBER_DAYS, tokenStore } from '../lib/tokenStore';
import { FakeClient } from './fakeClient';

vi.mock('../lib/images', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/images')>();
  const img = { base64: 'UklGRg==', dataUrl: 'data:image/webp;base64,UklGRg==', width: 1200, height: 800 };
  return {
    ...actual,
    processImage: vi.fn(async (file: File, preset: { thumbnail?: unknown }) => {
      if (file.name.startsWith('bad')) throw new Error('Ảnh quá nhỏ');
      return { main: img, thumb: preset.thumbnail ? img : undefined };
    }),
  };
});

const photo = (name = 'Gỏi cá.jpg') => new File(['x'], name, { type: 'image/jpeg' });

async function signIn(fake = new FakeClient()) {
  sessionStorage.setItem(TOKEN_KEY, 'github_pat_ok');
  const user = userEvent.setup();
  render(<AdminApp createClient={() => fake.asClient()} />);
  await screen.findByRole('heading', { name: 'Tạp chí' });
  return { fake, user };
}

const nav = (name: string) => within(screen.getByRole('navigation', { name: 'Mục quản trị' })).getByRole('button', { name });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('AdminApp sign-in', () => {
  it('shows nothing but a notice when another website frames it', () => {
    render(<AdminApp framed />);
    expect(screen.getByRole('alert')).toHaveTextContent('Hãy mở trực tiếp');
    expect(screen.queryByLabelText(/Mã truy cập/)).not.toBeInTheDocument();
  });

  it('asks for a token, keeps it only for this browser session; signs out', async () => {
    const fake = new FakeClient();
    const user = userEvent.setup();
    render(<AdminApp createClient={() => fake.asClient()} />);
    expect(screen.getByRole('heading', { name: 'Quản trị nội dung Lạc Thái' })).toBeInTheDocument();
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');

    await user.type(screen.getByLabelText(/Mã truy cập/), 'github_pat_ok');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(await screen.findByText('hoang')).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe('github_pat_ok');
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Đăng xuất' }));
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeDisabled();
  });

  it('shows why a token was refused', async () => {
    const fake = new FakeClient();
    fake.verifyResult = Promise.reject(new Error('Mã truy cập không đúng'));
    tokenStore.save('github_pat_old', true);
    render(<AdminApp createClient={() => fake.asClient()} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Mã truy cập không đúng');
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('remembers the token on this device only when asked, for a limited time', async () => {
    const fake = new FakeClient();
    const user = userEvent.setup();
    const { unmount } = render(<AdminApp createClient={() => fake.asClient()} />);
    await user.type(screen.getByLabelText(/Mã truy cập/), 'github_pat_ok');
    await user.click(screen.getByLabelText(new RegExp(`Ghi nhớ ${REMEMBER_DAYS} ngày`)));
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(await screen.findByText('hoang')).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(tokenStore.read()).toEqual({ token: 'github_pat_ok', remembered: true });
    unmount();

    render(<AdminApp createClient={() => fake.asClient()} />);
    expect(await screen.findByText('hoang')).toBeInTheDocument();

    const later = Date.now() + (REMEMBER_DAYS + 1) * 24 * 60 * 60 * 1000;
    expect(tokenStore.read(later)).toBeNull();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('forgets a token saved by an older version', () => {
    localStorage.setItem(TOKEN_KEY, 'github_pat_bare');
    expect(tokenStore.read()).toBeNull();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('refuses classic tokens that open every repository of the account', async () => {
    const fake = new FakeClient();
    const user = userEvent.setup();
    render(<AdminApp createClient={() => fake.asClient()} />);
    await user.type(screen.getByLabelText(/Mã truy cập/), 'ghp_classic');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(screen.getByRole('alert')).toHaveTextContent(CLASSIC_TOKEN_ERROR);
    expect(fake.verify).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('works with the real GitHub client by default', () => {
    render(<AdminApp />);
    expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeInTheDocument();
  });
});

describe('Tạp chí (journal)', () => {
  it('writes and publishes a new post with a photo', async () => {
    const { fake, user } = await signIn();
    await user.click(screen.getByRole('button', { name: '+ Viết bài mới' }));
    await user.type(screen.getByLabelText('Tiêu đề bài viết'), 'Thực đơn Giáng Sinh');
    expect(screen.getByLabelText('Đường dẫn bài viết')).toHaveValue('thuc-don-giang-sinh');
    await user.type(screen.getByLabelText('Đoạn văn 1'), 'Mùa lễ hội này Lạc Thái có thực đơn mới.');
    await user.upload(screen.getByLabelText('Chọn tệp cho Ảnh đại diện'), photo());
    await user.click(screen.getByRole('button', { name: '+ Tiêu đề phụ' }));
    await user.type(screen.getByLabelText('Tiêu đề phụ 2'), 'Món chính');
    await user.click(screen.getByRole('button', { name: '+ Danh sách' }));
    await user.type(screen.getByLabelText(/Danh sách 3/), 'Cà ri{Enter}Gỏi');
    await user.type(screen.getByLabelText(/Từ khóa/), 'Giáng Sinh, Lạc Thái');

    await user.click(screen.getByRole('button', { name: 'Đăng bài lên website' }));
    expect(await screen.findByRole('status')).toHaveTextContent('/tin-tuc/thuc-don-giang-sinh');

    const [commit] = fake.commits;
    expect(commit.message).toMatch(/^Đăng bài: Thực đơn Giáng Sinh/);
    expect(commit.expected).toEqual({ 'src/content/blog-posts.json': 'sha-blog-posts' });
    expect(commit.changes[1]).toMatchObject({ encoding: 'base64', path: expect.stringMatching(/^public\/media\/uploads\/admin\/.+\/goi-ca-.+\.webp$/) });
    const [post] = fake.json('blog-posts');
    expect(post).toMatchObject({
      title: 'Thực đơn Giáng Sinh',
      slug: 'thuc-don-giang-sinh',
      excerpt: 'Mùa lễ hội này Lạc Thái có thực đơn mới.',
      relatedKeywords: ['Giáng Sinh', 'Lạc Thái'],
      publishedDate: expect.stringMatching(/^\d{2}\/\d{2}\/\d{4}$/),
      thumbnailUrl: expect.stringMatching(/^media\/uploads\/admin\//),
    });
    expect(post.contentParagraphs).toEqual([
      { type: 'paragraph', text: 'Mùa lễ hội này Lạc Thái có thực đơn mới.' },
      { type: 'heading', text: 'Món chính' },
      { type: 'list', items: ['Cà ri', 'Gỏi'] },
    ]);
    expect(screen.getByText('Đang chờ cập nhật website…')).toBeInTheDocument();
  });

  it('lists what to fix instead of saving an incomplete post', async () => {
    const { fake, user } = await signIn();
    await user.click(screen.getByRole('button', { name: '+ Viết bài mới' }));
    await user.click(screen.getByRole('button', { name: '+ Ảnh' }));
    await user.click(screen.getByRole('button', { name: 'Đăng bài lên website' }));
    expect(await screen.findByText('Cần sửa trước khi lưu:')).toBeInTheDocument();
    expect(fake.commits).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Hủy thay đổi' }));
    expect(screen.getByRole('heading', { name: 'Tạp chí' })).toBeInTheDocument();
  });

  it('edits, reorders and pastes into an existing post, then deletes another', async () => {
    const { fake, user } = await signIn();
    await user.type(screen.getByLabelText('Tìm bài viết'), 'songkran');
    expect(screen.getAllByRole('button', { name: /Sửa$/ }).length).toBeLessThan(15);
    await user.click(screen.getByRole('button', { name: /Lễ hội Songkran tốt nhất.*Sửa$/i }));
    expect(screen.getByRole('heading', { name: 'Sửa bài viết' })).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Đường dẫn bài viết'));
    await user.type(screen.getByLabelText('Đường dẫn bài viết'), 'Songkran Sài Gòn');
    expect(screen.getByText('lacthai.vn/tin-tuc/songkran-sai-gon')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Đưa khối 1 xuống' }));
    await user.click(screen.getByRole('button', { name: 'Đưa khối 1 lên' }));
    await user.click(screen.getByRole('button', { name: 'Xóa khối 3' }));
    await user.clear(screen.getByLabelText('Chú thích ảnh'));
    await user.type(screen.getByLabelText('Chú thích ảnh'), 'Té nước');
    await user.type(screen.getByLabelText('Văn bản dán vào'), '# Thực đơn lễ hội{Enter}{Enter}Đoạn mới.');
    await user.click(screen.getByRole('button', { name: 'Thêm vào nội dung' }));
    await user.clear(screen.getByLabelText('Ngày đăng'));
    await user.type(screen.getByLabelText('Ngày đăng'), '2026-04-13');
    await user.click(screen.getByRole('button', { name: 'Lưu & đăng lên website' }));
    await screen.findByRole('status');

    const post = fake.json('blog-posts')[0];
    expect(post.slug).toBe('songkran-sai-gon');
    expect(post.publishedDate).toBe('13/04/2026');
    expect(post.contentParagraphs.map((b: any) => b.type)).toEqual(['image', 'paragraph', 'heading', 'paragraph']);
    expect(post.contentParagraphs[0].imageAlt).toBe('Té nước');

    const count = fake.json('blog-posts').length;
    await user.click(screen.getAllByRole('button', { name: /Sửa$/ })[1]);
    await user.click(screen.getByRole('button', { name: 'Xóa bài này…' }));
    await user.click(screen.getByRole('button', { name: 'Không xóa' }));
    await user.click(screen.getByRole('button', { name: 'Xóa bài này…' }));
    await user.click(screen.getByRole('button', { name: 'Xóa bài viết' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Đã xóa bài');
    expect(fake.json('blog-posts')).toHaveLength(count - 1);
  });

  it('shows a save error and keeps the post open', async () => {
    const { fake, user } = await signIn();
    fake.failCommit = new Error('Website vừa được thay đổi ở nơi khác.');
    await user.click(screen.getAllByRole('button', { name: /Sửa$/ })[0]);
    await user.click(screen.getByRole('button', { name: 'Lưu & đăng lên website' }));
    expect(await screen.findByText('Website vừa được thay đổi ở nơi khác.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Xóa bài này…' }));
    await user.click(screen.getByRole('button', { name: 'Xóa bài viết' }));
    expect(screen.getByRole('heading', { name: 'Sửa bài viết' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '← Tất cả bài viết' }));
  });

  it('offers to retry when the posts cannot be loaded', async () => {
    const fake = new FakeClient();
    fake.failRead = 1;
    await signInExpectingError(fake);
  });
});

async function signInExpectingError(fake: FakeClient) {
  sessionStorage.setItem(TOKEN_KEY, 'ok');
  const user = userEvent.setup();
  render(<AdminApp createClient={() => fake.asClient()} />);
  expect(await screen.findByText('Không tải được')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Thử lại' }));
  return user;
}

describe('Other content', () => {
  it('edits page texts and saves only when something changed', async () => {
    const { fake, user } = await signIn();
    await user.click(nav('Nội dung trang'));
    const saveBtn = await screen.findByRole('button', { name: 'Lưu & đăng lên website' });
    expect(saveBtn).toBeDisabled();
    expect(screen.getByText('Không có thay đổi.')).toBeInTheDocument();

    const [storyTitle] = screen.getAllByLabelText('Câu chuyện – tiêu đề');
    await user.clear(storyTitle);
    await user.type(storyTitle, 'Hương vị Thái giữa Sài Gòn');
    expect(screen.getByText('Có thay đổi chưa lưu.')).toBeInTheDocument();
    await user.click(saveBtn);
    expect(await screen.findByText(/Đã lưu lúc/)).toBeInTheDocument();
    expect(fake.json('pages').home.storyTitle).toBe('Hương vị Thái giữa Sài Gòn');
    expect(fake.commits[0].message).toMatch(/^Cập nhật nội dung trang/);
  });

  it('refuses to save an emptied heading and can discard', async () => {
    const { fake, user } = await signIn();
    await user.click(nav('Nội dung trang'));
    const [heroTitle] = await screen.findAllByLabelText('Tiêu đề lớn');
    await user.clear(heroTitle);
    await user.click(screen.getByRole('button', { name: 'Lưu & đăng lên website' }));
    expect(await screen.findByText(/không được để trống/)).toBeInTheDocument();
    expect(fake.commits).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Hủy thay đổi' }));
    await waitFor(() => expect(screen.getAllByLabelText('Tiêu đề lớn')[0]).not.toHaveValue(''));
  });

  it('edits list items: open, add, move, remove, numbers, switches and choices', async () => {
    const { fake, user } = await signIn();
    await user.click(nav('Món nổi bật'));
    await user.click(await screen.findByRole('button', { name: /^1\. CÁ TRÊ/ }));
    const price = screen.getByLabelText('Giá (đồng)');
    await user.clear(price);
    await user.type(price, '230000');
    await user.click(screen.getByLabelText('Bán chạy'));
    await user.selectOptions(screen.getByLabelText('Nhóm'), 'drinks');
    await user.click(screen.getByRole('button', { name: 'Đưa mục 1 xuống' }));
    await user.click(screen.getByRole('button', { name: 'Đưa mục 2 lên' }));
    await user.click(screen.getByRole('button', { name: 'Xóa mục 14' }));
    await user.click(screen.getByRole('button', { name: '+ Thêm món' }));
    await user.type(screen.getByLabelText('Tên món'), 'Trà Thái');
    await user.type(screen.getByLabelText('Giá (đồng)'), '{Backspace}45000');
    await user.click(screen.getByRole('button', { name: 'Lưu & đăng lên website' }));
    await screen.findByText(/Đã lưu lúc/);

    const items = fake.json('featured-menu');
    expect(items[0]).toMatchObject({ priceVnd: 230000, priceFormatted: '230.000 đ', category: 'drinks', isBestSeller: false });
    expect(items).toHaveLength(14);
    expect(items[13]).toMatchObject({ nameVi: 'Trà Thái', priceVnd: 45000, priceFormatted: '45.000 đ' });
    expect(items[13].id).toMatch(/^moi-/);
  });

  it('edits branch hours with day switches and text lists', async () => {
    const { fake, user } = await signIn();
    await user.click(nav('Chi nhánh'));
    await user.click(await screen.findByRole('button', { name: /^1\. Chi nhánh Mạc Thị Bưởi/ }));
    await user.click(screen.getAllByRole('button', { name: /^1\. Thứ 2 – Thứ 6/ })[0]);
    await user.click(screen.getByLabelText('T6'));
    await user.click(screen.getByLabelText('T6'));
    await user.click(screen.getByLabelText('CN'));
    const [hotline] = screen.getAllByLabelText('Hotline');
    await user.clear(hotline);
    await user.type(hotline, '0906 000 111');
    const [highlight] = screen.getAllByLabelText('Điểm nhấn 1');
    await user.clear(highlight);
    await user.type(highlight, 'Gần chợ Bến Thành');
    await user.click(screen.getByRole('button', { name: 'Lưu & đăng lên website' }));
    await screen.findByText(/Đã lưu lúc/);
    const [mtb] = fake.json('branches');
    expect(mtb.openingSchedule[0].weekdays).toEqual([0, 1, 2, 3, 4, 5]);
    expect(mtb.hotlineTel).toBe('0906000111');
    expect(mtb.highlights[0]).toBe('Gần chợ Bến Thành');
  });

  it('adds several menu pages at once, with small previews', async () => {
    const { fake, user } = await signIn();
    await user.click(nav('Trang thực đơn'));
    const input = (await screen.findAllByLabelText(/Thêm nhiều ảnh vào/))[1];
    await user.upload(input, [photo('Trang 46.png'), photo('Trang 47.png')]);
    expect(await screen.findByText('47. Trang 47')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^1\. Thực đơn Món ăn Mạc Thị Bưởi/ }));
    await user.upload(screen.getByLabelText('Chọn tệp cho Ảnh'), photo('menu1.jpg'));
    await user.upload(screen.getByLabelText('Chọn tệp cho Ảnh'), photo('bad.jpg'));
    expect(await screen.findByText('Ảnh quá nhỏ')).toBeInTheDocument();
    await user.upload(screen.getAllByLabelText(/Thêm nhiều ảnh vào/)[0], [photo('bad2.jpg')]);
    expect(await screen.findAllByText('Ảnh quá nhỏ')).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: 'Lưu & đăng lên website' }));
    await screen.findByText(/Đã lưu lúc/);
    const menus = fake.json('branch-menus');
    const xt = menus['xuan-thuy'];
    expect(xt).toHaveLength(47);
    expect(xt[46]).toMatchObject({ pageNumber: 47, branchId: 'xuan-thuy', title: 'Trang 47', section: 'food' });
    expect(xt[46].thumbnailUrl).toBe(xt[46].imageUrl.replace('.webp', '-thumb.webp'));
    expect(menus['mac-thi-buoi'][0].thumbnailUrl).toMatch(/menu1-.+-thumb\.webp$/);
    // 3 new pages, each with a preview copy
    expect(fake.commits[0].changes.filter((c) => c.encoding === 'base64')).toHaveLength(6);
  });

  it('ticks the sections of a menu book', async () => {
    const { fake, user } = await signIn();
    await user.click(nav('Bìa thực đơn'));
    await user.click(await screen.findByRole('button', { name: /^3\. Drink List/ }));
    await user.click(screen.getByLabelText('Đặc biệt / Ưu đãi'));
    await user.click(screen.getByLabelText('Thức uống'));
    await user.click(screen.getByLabelText('Thức uống'));
    await user.click(screen.getByRole('button', { name: 'Lưu & đăng lên website' }));
    await screen.findByText(/Đã lưu lúc/);
    expect(fake.json('branch-menu-categories')['xuan-thuy'][2].sections).toEqual(['promo', 'drinks']);
  });

  it('edits brand details and legal pages', async () => {
    const { fake, user } = await signIn();
    await user.click(nav('Thương hiệu'));
    const year = await screen.findByLabelText('Năm thành lập');
    await user.clear(year);
    expect(year).toHaveValue(0);
    await user.type(year, '1998');
    await user.click(nav('Chính sách & Quy định'));
    expect(await screen.findByText('Chính sách bảo mật')).toBeInTheDocument();
    await user.click(nav('Thư viện ảnh'));
    expect(await screen.findByText(/^Ảnh/, { selector: 'legend' })).toBeInTheDocument();
    expect(fake.commits).toHaveLength(0);
  });

  it('offers to retry when a file cannot be loaded', async () => {
    const { fake, user } = await signIn();
    fake.failRead = 1;
    await user.click(nav('Thương hiệu'));
    expect(await screen.findByText('Không tải được')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(await screen.findByLabelText('Năm thành lập')).toBeInTheDocument();
  });
});
