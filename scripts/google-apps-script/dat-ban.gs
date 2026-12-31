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
 *
 * Chống đơn rác (link /exec là công khai, ai cũng gửi được):
 *   - Đơn thiếu hoặc sai thông tin (tên, số điện thoại, ngày giờ, số khách) bị từ chối.
 *   - Cùng số điện thoại, cùng ngày giờ trong 30 phút: chỉ tính một đơn.
 *   - Một số điện thoại tối đa GIOI_HAN_MOI_SDT đơn mỗi giờ.
 *   - Quá GIOI_HAN_EMAIL_MOI_GIO đơn trong một giờ, hoặc hạn mức email trong ngày còn ít hơn
 *     DU_PHONG_EMAIL: đơn vẫn được ghi vào Sheet (cột Trạng thái) nhưng không gửi email,
 *     để kẻ xấu không làm cạn hạn mức gửi thư (~100 email/ngày với Gmail cá nhân).
 *
 * Chữ khách gõ luôn được ghi vào Sheet dưới dạng chữ, không bao giờ thành công thức (xem oChu).
 *
 * Sửa tệp này xong phải Triển khai lại: Triển khai → Quản lý tác vụ triển khai → biểu tượng bút
 * → Phiên bản: Phiên bản mới → Triển khai. Link /exec giữ nguyên.
 */

/** Hộp thư nhận đơn. Nhiều địa chỉ thì cách nhau bằng dấu phẩy. */
var NHAN_DON = 'marketinglacthai@gmail.com';

/** Gửi email xác nhận cho khách khi khách có nhập email. */
var GUI_XAC_NHAN_CHO_KHACH = false;
// ID Google Sheet lưu đơn. Để trống nếu script được tạo từ trong Sheet (Tiện ích mở rộng → Apps Script).
var SHEET_ID = '1s4JjbO-lJDSE5Fg2XFBWcNKlWcXdIcNFBcOKthttlv4';

/** Số đơn tối đa của một số điện thoại trong một giờ. */
var GIOI_HAN_MOI_SDT = 3;
/** Số email báo đơn tối đa trong một giờ; đơn vượt mức chỉ được ghi vào Sheet. */
var GIOI_HAN_EMAIL_MOI_GIO = 20;
/** Quá số đơn này trong một giờ thì không ghi thêm vào Sheet nữa (chắc chắn là spam). */
var GIOI_HAN_GHI_MOI_GIO = 200;
/** Giữ lại bấy nhiêu email trong hạn mức ngày, không dùng cho email báo đơn. */
var DU_PHONG_EMAIL = 5;

var COT = ['Thời gian nhận', 'Mã đơn', 'Chi nhánh', 'Họ tên', 'Điện thoại', 'Email', 'Ngày', 'Giờ', 'Số khách', 'Ghi chú', 'Trạng thái'];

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
    don.dienThoai = don.dienThoai.replace(/[\s.\-()]/g, '');
    var loi = kiemTra(don, new Date());
    if (loi) return ketQua({ ok: false, error: loi });

    var cache = CacheService.getScriptCache();
    var khoaTrung = 'trung:' + don.dienThoai + ':' + don.ngay + ':' + don.gio;
    if (cache.get(khoaTrung)) return ketQua({ ok: true, id: cache.get(khoaTrung), trung: true });
    var gio = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyyMMddHH');
    if (dem(cache, 'sdt:' + don.dienThoai + ':' + gio) > GIOI_HAN_MOI_SDT) {
      return ketQua({ ok: false, error: 'Số điện thoại này đã đặt quá nhiều đơn, vui lòng gọi hotline.' });
    }
    var soDonTrongGio = dem(cache, 'tong:' + gio);
    if (soDonTrongGio > GIOI_HAN_GHI_MOI_GIO) return ketQua({ ok: false, error: 'Hệ thống đang bận, vui lòng gọi hotline.' });
    cache.put(khoaTrung, don.id || 'ok', 30 * 60);

    var guiEmail = true;
    var trangThai = 'Đã gửi email';
    if (soDonTrongGio > GIOI_HAN_EMAIL_MOI_GIO) {
      guiEmail = false;
      trangThai = 'CHƯA GỬI EMAIL: quá ' + GIOI_HAN_EMAIL_MOI_GIO + ' đơn trong 1 giờ, kiểm tra spam';
    } else if (MailApp.getRemainingDailyQuota() <= DU_PHONG_EMAIL) {
      guiEmail = false;
      trangThai = 'CHƯA GỬI EMAIL: hết hạn mức email trong ngày';
    }

    var sheet = (SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet()).getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(COT);
    else if (!sheet.getRange(1, COT.length).getValue()) sheet.getRange(1, COT.length).setValue(COT[COT.length - 1]);
    sheet.appendRow([new Date(), oChu(don.id), oChu(don.chiNhanh), oChu(don.hoTen), "'" + don.dienThoai, oChu(don.email), ngayVN(don.ngay), don.gio, don.soKhach, oChu(don.ghiChu), trangThai]);
    if (!guiEmail) return ketQua({ ok: true, id: don.id, email: false });

    MailApp.sendEmail({
      to: NHAN_DON,
      subject: 'Đặt bàn',
      name: 'Lac Thai',
      replyTo: laEmail(don.email) ? don.email : undefined,
      htmlBody: mauEmail('Bạn nhận được thông tin đặt bàn', don),
      body: banChu(don),
    });

    if (GUI_XAC_NHAN_CHO_KHACH && laEmail(don.email) && MailApp.getRemainingDailyQuota() > DU_PHONG_EMAIL) {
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
    console.error(err);
    return ketQua({ ok: false, error: 'Hệ thống nhận đặt bàn đang lỗi, vui lòng gọi hotline.' });
  } finally {
    lock.releaseLock();
  }
}

/** Mở link /exec trên trình duyệt để kiểm tra script đang chạy. */
function doGet() {
  return ketQua({ ok: true, service: 'Đặt bàn Lạc Thái' });
}

/** Trả về lý do từ chối, hoặc '' khi đơn hợp lệ. Cùng quy tắc với form trên website. */
function kiemTra(d, bayGio) {
  if (d.hoTen.length < 2) return 'Họ tên không hợp lệ';
  if (!/^(0|\+84)[0-9]{8,10}$/.test(d.dienThoai)) return 'Số điện thoại không hợp lệ';
  if (d.email && !laEmail(d.email)) return 'Email không hợp lệ';
  if (!d.chiNhanh) return 'Thiếu chi nhánh';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.ngay)) return 'Ngày không hợp lệ';
  var homNay = Utilities.formatDate(bayGio, 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
  var xaNhat = Utilities.formatDate(new Date(bayGio.getTime() + 366 * 24 * 3600 * 1000), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
  if (d.ngay < homNay || d.ngay > xaNhat) return 'Ngày đặt bàn không hợp lệ';
  if (!/^([01]?\d|2[0-3]):[0-5]\d$/.test(d.gio)) return 'Giờ không hợp lệ';
  var n = Number(d.soKhach);
  if (!(n >= 1 && n <= 500 && Math.floor(n) === n)) return 'Số khách không hợp lệ';
  return '';
}

/** Tăng bộ đếm trong một giờ và trả về giá trị mới. */
function dem(cache, khoa) {
  var n = Number(cache.get(khoa) || 0) + 1;
  cache.put(khoa, String(n), 3600);
  return n;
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

/**
 * Chữ khách gõ, ghi vào Sheet dưới dạng chữ thuần. Google Sheets coi ô bắt đầu bằng = + - @ là
 * công thức; thêm dấu ' để kẻ xấu không chèn được công thức đọc trộm thông tin khách khác.
 */
function oChu(s) {
  return /^[=+\-@']/.test(s) ? "'" + s : s;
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
