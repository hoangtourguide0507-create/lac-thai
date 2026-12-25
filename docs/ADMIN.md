# Hướng Dẫn Trang Quản Trị Nội Dung (`/admin`)

Trang quản trị cho phép chủ nhà hàng tự sửa mọi chữ và ảnh trên website, và đăng bài trong mục **Tạp chí**, không cần sửa mã.

Địa chỉ: `https://lacthai.vn/admin` (hoặc `.../lac-thai/admin` khi chưa gắn tên miền).

## 1. Đăng nhập lần đầu

Trang quản trị lưu thay đổi thẳng vào kho GitHub `lac-thai`, nên cần một **mã truy cập GitHub** (fine-grained personal access token):

1. Mở trang tạo mã: <https://github.com/settings/personal-access-tokens/new> bằng tài khoản chủ kho.
2. **Expiration:** chọn 90 ngày. Hết hạn thì tạo mã mới theo đúng các bước này.
3. **Repository access:** *Only select repositories* → chọn `lac-thai`.
4. **Permissions → Repository permissions:** `Contents` = **Read and write**, `Actions` = **Read-only**.
5. Bấm **Generate token**, sao chép mã (`github_pat_...`) và dán vào ô đăng nhập ở `/admin`.

Bảo vệ mã:
- Chỉ chấp nhận mã loại Fine-grained (`github_pat_...`) giới hạn cho kho `lac-thai`. Mã loại cũ (`ghp_...`) mở quyền vào mọi kho của tài khoản nên bị từ chối.
- Mặc định mã chỉ giữ trong phiên trình duyệt (đóng trình duyệt là phải đăng nhập lại). Ô **Ghi nhớ 30 ngày trên máy này** chỉ chọn trên máy riêng; sau 30 ngày mã tự bị xoá khỏi máy.
- Bấm **Đăng xuất** trên máy dùng chung. Không gửi mã qua tin nhắn hay email. Nếu nghi lộ mã, xoá nó ngay ở https://github.com/settings/personal-access-tokens rồi tạo mã mới.

## 2. Các mục có thể sửa

| Mục | Sửa gì | Tệp nội dung |
| :--- | :--- | :--- |
| Tạp chí | Viết bài mới, sửa, xóa bài; ảnh đại diện; khối nội dung (đoạn văn, tiêu đề phụ, ảnh, danh sách); dán nhanh cả bài | `src/content/blog-posts.json` |
| Nội dung trang | Tiêu đề, lời giới thiệu, ảnh bìa, nút, con số nổi bật, tiêu đề SEO của từng trang | `src/content/pages.json` |
| Thương hiệu | Khẩu hiệu, hotline, email, Facebook, Instagram, đoạn giới thiệu, mã Google | `src/content/brand.json` |
| Chi nhánh | Địa chỉ, hotline, giờ mở cửa theo ngày, bản đồ, điểm nhấn | `src/content/branches.json` |
| Trang thực đơn: Nhóm món | Các nút Khai vị, Gỏi, Lẩu... trên lưới thực đơn; để trống với trang bìa | `src/content/branch-menus.json` |
| Quán bar | Lost - Drink & Chill và by The Lost Art ở chân trang: địa chỉ, hotline, giờ mở cửa | `src/content/bars.json` |
| Thư viện ảnh | Ảnh trang chủ và ảnh không gian từng chi nhánh | `src/content/galleries.json` |
| Món nổi bật | Món đặc sắc & thức uống ở trang Thực đơn (tên, giá, mô tả) | `src/content/featured-menu.json` |
| Trang thực đơn | Ảnh từng trang cuốn thực đơn, thêm nhiều trang cùng lúc, đổi thứ tự | `src/content/branch-menus.json` |
| Bìa thực đơn | Các cuốn thực đơn (Món Thái, By The Lost Art, Drink List) và ảnh bìa | `src/content/branch-menu-categories.json` |
| Chính sách & Quy định | Trang Chính sách và Quy định chung | `src/content/legal.json` |

Một số ô được điền tự động nên không hiện ra: giá dạng chữ (`220.000 đ`), số gọi của hotline, dòng tóm tắt giờ mở cửa, số trang thực đơn.

## 3. Lưu và đăng

- Bấm **Lưu & đăng lên website**. Mỗi lần lưu là một commit trên nhánh `main` (kèm các ảnh mới).
- Workflow *Deploy SPA & PWA to GitHub Pages* chạy test rồi đưa website lên, mất khoảng **2–3 phút**. Huy hiệu ở đầu trang quản trị cho biết: *Đang cập nhật* → *Website đã cập nhật* (hoặc *lỗi – xem chi tiết*).
- Trước khi lưu, trang quản trị kiểm tra nội dung (ô bắt buộc, đường dẫn bài trùng, định dạng giờ…) và liệt kê chỗ cần sửa. Bước deploy kiểm tra lại lần nữa (`src/content/__tests__/live-content.test.ts`), nên nội dung hỏng không thể lên website.
- Nếu ai đó vừa sửa cùng mục ở nơi khác, trang quản trị báo và yêu cầu tải lại thay vì ghi đè.

## 4. Ảnh

Ảnh chọn từ máy tính hoặc điện thoại được thu gọn và chuyển sang WebP ngay trên trình duyệt trước khi lưu, vào `public/media/uploads/admin/<năm-tháng>/`:

- Ảnh thường, ảnh bài viết: cạnh dài tối đa 2000 / 1600 px, chất lượng 82%.
- Trang thực đơn: khung 3:4 (1600 × 2133 px, nền `#0B1F17`, chất lượng 85%) kèm bản xem nhỏ 600 × 800 px.
- Ảnh có cạnh dài dưới 400 px bị từ chối vì sẽ mờ.

## 5. Ghi chú kỹ thuật

- Nội dung nằm ở `src/content/*.json`; `src/data/*.data.ts` chỉ đọc các tệp này. Đường dẫn ảnh lưu dạng `media/...` (không có `/` đầu) để chạy được dưới mọi base path.
- Quy tắc nội dung: `src/content/content-schemas.ts` (dùng chung cho trang quản trị và test deploy).
- Test trang và dịch vụ chạy trên bản sao cố định `src/test-fixtures/content/` (alias trong `vite.config.ts`), nên sửa nội dung thật không làm vỡ test. Khi thêm trường mới vào `pages.json` hoặc `brand.json`, thêm vào **cả hai** chỗ.
- Mã trang quản trị: `src/admin/` (tải riêng khi mở `/admin`, khách xem website không phải tải). `admin.html` có `noindex`, `robots.txt` chặn `/admin`.
