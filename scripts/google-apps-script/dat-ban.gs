/**
 * Nhận đơn đặt bàn từ website lacthai.vn.
 *
 * Cài một lần (xem docs/RESERVATION-CHANNELS.md):
 *   1. Đăng nhập Google bằng marketinglacthai@gmail.com, tạo Google Sheet "Sổ Đặt Bàn Lạc Thái".
 *   2. Tiện ích mở rộng → Apps Script, xóa mã có sẵn, dán toàn bộ tệp này, Lưu.
 *   3. Triển khai → Tạo mục triển khai mới → Ứng dụng web
 *      (Execute as: Me · Who has access: Anyone) → Cho phép quyền → sao chép link /exec.
 *
 * Mỗi đơn: ghi một dòng vào Sheet và gửi email "Đặt bàn" (mẫu như website cũ) tới NHAN_DON.
 * Người nhận cố định trong tệp này, website không thể đổi, nên link /exec không bị lợi dụng
 * để gửi thư tới địa chỉ khác.
 */

/** Hộp thư nhận đơn. Nhiều địa chỉ thì cách nhau bằng dấu phẩy. */
var NHAN_DON = 'marketinglacthai@gmail.com';

/** Gửi email xác nhận cho khách khi khách có nhập email. */
var GUI_XAC_NHAN_CHO_KHACH = false;
// ID Google Sheet lưu đơn. Để trống nếu script được tạo từ trong Sheet (Tiện ích mở rộng → Apps Script).
var SHEET_ID = '1s4JjbO-lJDSE5Fg2XFBWcNKlWcXdIcNFBcOKthttlv4';

var COT = ['Thời gian nhận', 'Mã đơn', 'Chi nhánh', 'Họ tên', 'Điện thoại', 'Email', 'Ngày', 'Giờ', 'Số khách', 'Ghi chú'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var r = JSON.parse(e.postData.contents).record || {};
    var don = {
      id: chu(r.id, 20),
      chiNhanh: chu(r.title, 120),
      hoTen: chu(r.fullname, 100),
      dienThoai: chu(r.phone, 20),
      email: chu(r.email, 120),
      ngay: chu(r.date, 10),
      gio: chu(r.time, 5),
      soKhach: chu(r.quantity, 3),
      ghiChu: chu(r.message, 1000),
    };
    if (!don.hoTen || !don.dienThoai) return ketQua({ ok: false, error: 'Thiếu họ tên hoặc số điện thoại' });

    var sheet = (SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet()).getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(COT);
    sheet.appendRow([new Date(), don.id, don.chiNhanh, don.hoTen, "'" + don.dienThoai, don.email, ngayVN(don.ngay), don.gio, don.soKhach, don.ghiChu]);

    MailApp.sendEmail({
      to: NHAN_DON,
      subject: 'Đặt bàn',
      name: 'Lac Thai',
      replyTo: laEmail(don.email) ? don.email : undefined,
      htmlBody: mauEmail('Bạn nhận được thông tin đặt bàn', don),
      body: banChu(don),
    });

    if (GUI_XAC_NHAN_CHO_KHACH && laEmail(don.email)) {
      MailApp.sendEmail({
        to: don.email,
        subject: 'Nhà hàng Lạc Thái đã nhận yêu cầu đặt bàn ' + don.id,
        name: 'Nhà hàng Lạc Thái',
        htmlBody: mauEmail('Cảm ơn Quý khách đã đặt bàn. Lễ tân sẽ gọi xác nhận trong ít phút.', don),
        body: banChu(don),
      });
    }
    return ketQua({ ok: true, id: don.id });
  } catch (err) {
    return ketQua({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Mở link /exec trên trình duyệt để kiểm tra script đang chạy. */
function doGet() {
  return ketQua({ ok: true, service: 'Đặt bàn Lạc Thái' });
}

function mauEmail(loiMo, d) {
  var dong = [
    ['Họ tên', d.hoTen],
    ['Email', d.email ? '<a href="mailto:' + html(d.email) + '">' + html(d.email) + '</a>' : '', true],
    ['Phone', d.dienThoai],
    ['Chi nhánh', d.chiNhanh],
    ['Thời gian', ngayVN(d.ngay) + ' - ' + gio12(d.gio)],
    ['Số lượng', d.soKhach],
    ['Ghi chú', d.ghiChu],
    ['Mã đơn', d.id],
  ];
  var p = dong
    .map(function (x) {
      return '<p style="margin:0 0 18px">' + x[0] + ': ' + (x[2] ? x[1] : html(x[1])) + '</p>';
    })
    .join('');
  return (
    '<div style="max-width:640px;margin:0 auto;border:1px solid #999;background:#f3f3f3;font-family:Arial,sans-serif;font-size:15px;color:#222">' +
    '<div style="margin:6px;background:#ccc;padding:10px;text-align:center;font-weight:bold">Đặt bàn</div>' +
    '<div style="padding:16px 14px 40px"><p style="margin:0 0 18px;font-weight:bold">' + html(loiMo) + '</p>' + p + '</div></div>'
  );
}

function banChu(d) {
  return [
    'Bạn nhận được thông tin đặt bàn',
    'Họ tên: ' + d.hoTen,
    'Email: ' + d.email,
    'Phone: ' + d.dienThoai,
    'Chi nhánh: ' + d.chiNhanh,
    'Thời gian: ' + ngayVN(d.ngay) + ' - ' + gio12(d.gio),
    'Số lượng: ' + d.soKhach,
    'Ghi chú: ' + d.ghiChu,
    'Mã đơn: ' + d.id,
  ].join('\n');
}

/** "2026-12-21" -> "21/12/2026" */
function ngayVN(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? m[3] + '/' + m[2] + '/' + m[1] : s;
}

/** "17:30" -> "5:30 PM" (như email của website cũ) */
function gio12(s) {
  var m = /^(\d{1,2}):(\d{2})$/.exec(s);
  if (!m) return s;
  var h = Number(m[1]);
  return ((h + 11) % 12) + 1 + ':' + m[2] + ' ' + (h < 12 ? 'AM' : 'PM');
}

function chu(v, max) {
  return v === undefined || v === null ? '' : String(v).trim().slice(0, max);
}

function laEmail(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

function html(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function ketQua(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
