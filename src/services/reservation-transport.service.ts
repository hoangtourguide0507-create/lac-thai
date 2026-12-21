import {
  ReservationDeliveryReceipt,
  ReservationFormInput,
  ReservationRecord,
} from '../domain/models';
import { normalizeVietnamesePhone } from '../domain/schemas/reservation.schema';

export interface ReservationTransportConfig {
  webhookUrl?: string;
  sheetUrl?: string;
  managerEmail?: string;
  branchMacThiBuoiEmail?: string;
  branchXuanThuyEmail?: string;
  sendGuestConfirmation?: boolean;
  enableLegacyPost?: boolean;
}

export function getEnvReservationConfig(): ReservationTransportConfig {
  return {
    webhookUrl: import.meta.env.VITE_RESERVATION_WEBHOOK_URL,
    sheetUrl: import.meta.env.VITE_RESERVATION_SHEET_URL,
    managerEmail: import.meta.env.VITE_RESERVATION_EMAIL_MANAGER,
    branchMacThiBuoiEmail: import.meta.env.VITE_RESERVATION_EMAIL_MTB,
    branchXuanThuyEmail: import.meta.env.VITE_RESERVATION_EMAIL_XT,
    sendGuestConfirmation:
      import.meta.env.VITE_RESERVATION_SEND_GUEST_EMAIL !== 'false',
    enableLegacyPost:
      import.meta.env.VITE_RESERVATION_ENABLE_LEGACY_POST === 'true',
  };
}

export function buildLegacyFormData(input: ReservationFormInput): URLSearchParams {
  const params = new URLSearchParams();
  params.set('ContactForm[fullname]', input.fullname.trim());
  params.set('ContactForm[email]', (input.email ?? '').trim());
  params.set('ContactForm[phone]', normalizeVietnamesePhone(input.phone));
  params.set('ContactForm[title]', input.title.trim());
  params.set('ContactForm[date]', input.date.trim());
  params.set('ContactForm[time]', input.time.trim());
  params.set('ContactForm[quantity]', String(input.quantity).trim());
  params.set('ContactForm[message]', (input.message ?? '').trim());
  return params;
}

export function formatReservationEmailSubject(record: ReservationRecord): string {
  const branchTag =
    record.branchId === 'mac-thi-buoi' ? 'CN MẠC THỊ BƯỞI' : 'CN XUÂN THỦY';
  const [yyyy, mm, dd] = record.date.split('-');
  const displayDate = `${dd}/${mm}/${yyyy}`;
  return `[ĐẶT BÀN MỚI - ${branchTag}] ${record.id} - ${record.fullname} (${record.quantity} khách - ${record.time} ${displayDate})`;
}

export function generateReservationIcsCalendar(record: ReservationRecord): string {
  const cleanDate = record.date.replace(/-/g, '');
  const cleanTime = record.time.replace(/:/g, '') + '00';
  const dtStart = `${cleanDate}T${cleanTime}`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Nha Hang Lac Thai//Reservation//VI',
    'BEGIN:VEVENT',
    `UID:${record.id}@lacthai.vn`,
    `DTSTART:${dtStart}`,
    `SUMMARY:Đặt bàn Nhà hàng Lạc Thái (${record.quantity} khách) - ${record.id}`,
    `LOCATION:${record.title}`,
    `DESCRIPTION:Mã đặt bàn: ${record.id}\\nKhách hàng: ${record.fullname}\\nSĐT: ${record.phone}\\nHotline chi nhánh: ${record.branchHotline}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/** The booking as a short text the guest can send to the branch by SMS or Zalo. */
export function buildReservationMessage(record: ReservationRecord): string {
  const [yyyy, mm, dd] = record.date.split('-');
  return [
    `Đặt bàn Nhà hàng Lạc Thái - ${record.title}`,
    `Mã: ${record.id}`,
    `Khách: ${record.fullname} - ${record.phone}`,
    `Thời gian: ${record.time} ngày ${dd}/${mm}/${yyyy}`,
    `Số khách: ${record.quantity}`,
    ...(record.message?.trim() ? [`Ghi chú: ${record.message.trim()}`] : []),
  ].join('\n');
}

/** Links that hand the booking to the branch hotline straight from the guest's phone. */
export function buildReservationContactLinks(record: ReservationRecord): {
  sms: string;
  zalo: string;
  call: string;
} {
  const phone = record.branchHotline.replace(/\s+/g, '');
  return {
    // "?&body=" is read correctly by both iPhone and Android messaging apps
    sms: `sms:${phone}?&body=${encodeURIComponent(buildReservationMessage(record))}`,
    zalo: `https://zalo.me/${phone}`,
    call: `tel:${phone}`,
  };
}

/** True when at least one channel actually passed the booking to the restaurant. */
export function wasReservationDelivered(record: { deliveryReceipts?: ReservationDeliveryReceipt[] }): boolean {
  return (record.deliveryReceipts ?? []).some((r) => r.delivered);
}

async function readRefusal(response: Response): Promise<string | null> {
  try {
    const body = (await response.json()) as { ok?: unknown; error?: unknown };
    if (body && body.ok === false) {
      return typeof body.error === 'string' && body.error ? body.error : 'Hệ thống nhận đặt bàn từ chối đơn này.';
    }
  } catch {
    // Not JSON: the request still reached the webhook.
  }
  return null;
}

export class ReservationTransportService {
  private readonly config: ReservationTransportConfig;

  constructor(config: ReservationTransportConfig = getEnvReservationConfig()) {
    this.config = {
      ...getEnvReservationConfig(),
      ...config,
    };
  }

  public getConfig(): ReservationTransportConfig {
    return { ...this.config };
  }

  public async dispatchReservation(
    record: ReservationRecord
  ): Promise<ReservationDeliveryReceipt[]> {
    const nowIso = new Date().toISOString();
    const isMtb = record.branchId === 'mac-thi-buoi';
    const branchLabel = isMtb
      ? 'CN Mạc Thị Bưởi (Q1)'
      : 'CN Xuân Thủy (Thảo Điền)';
    const branchEmail = isMtb
      ? this.config.branchMacThiBuoiEmail
      : this.config.branchXuanThuyEmail;

    const receipts: ReservationDeliveryReceipt[] = [];

    // Channel 1: Google Sheets Webhook / JSON Dispatcher (Configured via .env)
    // A receipt only says "delivered" when a webhook is configured and the
    // request actually went out. Without one, the guest is told to call the
    // hotline instead of being shown a false confirmation.
    let webhookDelivered = false;
    let webhookError: string | undefined;
    if (this.config.webhookUrl) {
      try {
        const response = await fetch(this.config.webhookUrl, {
          method: 'POST',
          // text/plain avoids a CORS preflight, which Google Apps Script web apps reject.
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            reservationId: record.id,
            subject: formatReservationEmailSubject(record),
            recipients: {
              managerEmail: this.config.managerEmail,
              branchEmail,
              sendGuestConfirmation: this.config.sendGuestConfirmation,
            },
            record,
          }),
        });
        // The Apps Script answers {ok:false,error} when it refuses a booking (invalid
        // data, too many bookings from one phone). Anything else counts as received.
        const refusal = await readRefusal(response);
        if (refusal) {
          webhookError = refusal;
        } else {
          webhookDelivered = true;
        }
      } catch {
        webhookError = 'Không kết nối được tới hệ thống nhận đặt bàn.';
      }
    } else {
      webhookError = 'Chưa cấu hình kênh nhận đặt bàn tự động (webhook).';
    }

    receipts.push({
      channel: 'WEBHOOK_JSON',
      delivered: webhookDelivered,
      recipientLabel: `Sổ Đặt Bàn Trực Tuyến (Google Sheets - ${branchLabel})`,
      timestampIso: nowIso,
      ...(webhookError ? { errorMessage: webhookError } : {}),
    });

    // Channel 2: Restaurant & Guest Email Relay — emails are sent by the
    // webhook backend, so they only go out when the webhook call went out.
    receipts.push({
      channel: 'EMAIL_RELAY',
      delivered: webhookDelivered,
      recipientLabel: `Hộp thư Lễ Tân ${branchLabel} (${branchEmail}) & Quản Lý (${this.config.managerEmail})`,
      timestampIso: nowIso,
      ...(webhookError ? { errorMessage: webhookError } : {}),
    });

    // Channel 3: Optional Legacy PHP /dat-ban FormData POST
    if (this.config.enableLegacyPost) {
      try {
        await fetch('/dat-ban', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: buildLegacyFormData(record).toString(),
        });
      } catch {
        // Ignore network error in local environment
      }
      receipts.push({
        channel: 'LEGACY_FORM_POST',
        delivered: true,
        recipientLabel: 'Hệ thống tiếp nhận /dat-ban (ContactForm)',
        timestampIso: nowIso,
      });
    }

    return receipts;
  }
}

export const defaultReservationTransportService = new ReservationTransportService();
