# Cấu hình Kênh Nhận Đặt Bàn (Google Sheets & Email)

> **File cấu hình nguồn (Source of Truth):** [`config/reservation-channels.json`](../config/reservation-channels.json)  
> **Cơ chế hoạt động:** Khi chạy lệnh `npm run build`, `npm run dev` hoặc khi **GitHub Actions Deploy**, script [`scripts/sync-env-from-config.ts`](../scripts/sync-env-from-config.ts) sẽ tự động đọc file [`config/reservation-channels.json`](../config/reservation-channels.json) để sinh ra file `.env` chuẩn (`VITE_RESERVATION_*`) cho ứng dụng đọc qua `import.meta.env`.

---

## 1. Bảng Theo Dõi Cấu Hình Hiện Tại

Anh chỉ cần sửa trực tiếp trong file [`config/reservation-channels.json`](../config/reservation-channels.json):

| Hạng mục | Khóa trong `config/reservation-channels.json` | Biến `.env` được sinh tự động khi Deploy | Mô tả |
| :--- | :--- | :--- | :--- |
| **Link Google Sheet** | `googleSheet.spreadsheetUrl` | `VITE_RESERVATION_SHEET_URL` | Đường dẫn mở bảng Google Sheet để dễ tra cứu |
| **Webhook URL (Apps Script)** | `googleSheet.webhookUrl` | `VITE_RESERVATION_WEBHOOK_URL` | URL `https://script.google.com/macros/s/.../exec` nhận dữ liệu đặt bàn |
| **Email Quản lý chung** | `emails.generalManager` | `VITE_RESERVATION_EMAIL_MANAGER` | Nhận thông báo của cả 2 chi nhánh (Mặc định: `info@lacthai.com.vn`) |
| **Email Lễ tân Quận 1** | `emails.branchMacThiBuoi` | `VITE_RESERVATION_EMAIL_MTB` | Nhận thông báo khi khách chọn CN 71/1 Mạc Thị Bưởi |
| **Email Lễ tân Thảo Điền** | `emails.branchXuanThuy` | `VITE_RESERVATION_EMAIL_XT` | Nhận thông báo khi khách chọn CN 48bis Xuân Thủy |
| **Gửi Email xác nhận cho Khách** | `emails.sendGuestConfirmation` | `VITE_RESERVATION_SEND_GUEST_EMAIL` | `true` / `false` — Tự động gửi phiếu xác nhận cho email của khách |
| **Gửi kèm POST `/dat-ban` cũ** | `legacyEndpoint.enableLegacyPost` | `VITE_RESERVATION_ENABLE_LEGACY_POST` | `true` / `false` — Bật khi chạy chung với backend PHP cũ |

---

## 2. Mã Google Apps Script (gửi email "Đặt bàn" + lưu Sheet)

Mã nằm ở [`scripts/google-apps-script/dat-ban.gs`](../scripts/google-apps-script/dat-ban.gs). Mỗi đơn đặt bàn:
- gửi một email tiêu đề **Đặt bàn** (mẫu giống email cũ: Họ tên, Email, Phone, Chi nhánh, Thời gian, Số lượng, Ghi chú) về địa chỉ `NHAN_DON` ghi cố định trong script (`marketinglacthai@gmail.com`); bấm Trả lời là trả lời thẳng cho khách;
- thêm một dòng vào Google Sheet chứa script (tự tạo dòng tiêu đề nếu Sheet trống).

Chống đơn rác (link `/exec` công khai nên ai cũng gửi được): script từ chối đơn sai thông tin, bỏ qua đơn trùng (cùng số điện thoại, ngày, giờ trong 30 phút), giới hạn 3 đơn mỗi giờ cho một số điện thoại, và khi có quá 20 đơn trong một giờ hoặc hạn mức email trong ngày sắp hết thì chỉ ghi đơn vào Sheet (cột **Trạng thái** ghi "CHƯA GỬI EMAIL") để không làm cạn hạn mức ~100 email/ngày của Gmail. Khi script từ chối đơn, website báo khách gọi hotline thay vì báo đặt thành công. Các con số chỉnh ở đầu tệp script.

Script **không** gửi thư tới địa chỉ do web gửi lên (`payload.recipients` bị bỏ qua) để webhook không bị lợi dụng gửi thư đi nơi khác. Muốn đổi email nhận đơn: sửa `NHAN_DON` trong script rồi Triển khai lại (Quản lý tác vụ triển khai → Chỉnh sửa → Phiên bản mới, URL giữ nguyên).

### Cài đặt 1 lần (đăng nhập bằng tài khoản Gmail nhận đơn)
1. Tạo một Google Sheet mới (ví dụ **Sổ Đặt Bàn Lạc Thái**).
2. Vào **Tiện ích mở rộng (Extensions)** → **Apps Script**, xoá mã có sẵn, dán toàn bộ `dat-ban.gs`, bấm Lưu.
3. Bấm **Triển khai (Deploy)** → **Tạo mục triển khai mới (New deployment)** → chọn **Ứng dụng web (Web app)**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
   Cho phép quyền gửi email và sửa Sheet khi Google hỏi.
4. Copy URL `https://script.google.com/macros/s/.../exec` dán vào trường `"webhookUrl"` trong [`config/reservation-channels.json`](../config/reservation-channels.json) rồi commit/push lên GitHub.

---

## 3. Quy Trình Chuyển Đổi Sang `.env` Khi Deploy

Khi chạy `npm run sync:env` (được tích hợp tự động trong `npm run build` và trong `.github/workflows/deploy.yml`), hệ thống sẽ tạo file `.env` ở thư mục gốc với nội dung:

```dotenv
# Auto-generated from config/reservation-channels.json
VITE_RESERVATION_SHEET_URL="https://docs.google.com/spreadsheets/d/THAY_ID_GOOGLE_SHEET_TAI_DAY/edit"
VITE_RESERVATION_WEBHOOK_URL=""
VITE_RESERVATION_EMAIL_MANAGER="info@lacthai.com.vn"
VITE_RESERVATION_EMAIL_MTB="letan.q1@lacthai.com.vn"
VITE_RESERVATION_EMAIL_XT="letan.thaodien@lacthai.com.vn"
VITE_RESERVATION_SEND_GUEST_EMAIL="true"
VITE_RESERVATION_ENABLE_LEGACY_POST="false"
```
