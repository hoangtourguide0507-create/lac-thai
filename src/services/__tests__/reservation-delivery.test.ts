import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  ReservationTransportService,
  wasReservationDelivered,
} from '../reservation-transport.service';
import { ReservationRecord } from '../../domain/models';

const record = {
  id: '#LT-123456',
  branchId: 'mac-thi-buoi',
  branchHotline: '0906 67 82 83',
  fullname: 'Lê Hoàng Nam',
  phone: '0909898064',
  email: '',
  title: '71/1 Mạc Thị Bưởi, Bến Nghé, Q1, HCM',
  date: '2026-12-25',
  time: '19:00',
  quantity: 4,
  message: '',
  status: 'SUBMITTED_ONLINE',
} as unknown as ReservationRecord;

describe('Reservation delivery is reported honestly', () => {
  afterEach(() => vi.restoreAllMocks());

  it('reports nothing delivered when no webhook is configured', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const transport = new ReservationTransportService({ webhookUrl: '' });
    const receipts = await transport.dispatchReservation(record);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(receipts.every((r) => r.delivered === false)).toBe(true);
    expect(receipts[0].errorMessage).toMatch(/Chưa cấu hình/);
    expect(wasReservationDelivered({ deliveryReceipts: receipts })).toBe(false);
  });

  it('reports delivered once the webhook request goes out', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('ok'));
    const transport = new ReservationTransportService({
      webhookUrl: 'https://script.google.com/macros/s/test/exec',
    });
    const receipts = await transport.dispatchReservation(record);

    expect(receipts.map((r) => r.delivered)).toEqual([true, true]);
    expect(receipts[0].errorMessage).toBeUndefined();
    expect(wasReservationDelivered({ deliveryReceipts: receipts })).toBe(true);
  });

  it('reports not delivered when the webhook cannot be reached', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));
    const transport = new ReservationTransportService({
      webhookUrl: 'https://script.google.com/macros/s/test/exec',
    });
    const receipts = await transport.dispatchReservation(record);

    expect(receipts.every((r) => r.delivered === false)).toBe(true);
    expect(receipts[0].errorMessage).toMatch(/Không kết nối/);
  });

  it('reports not delivered when the webhook refuses the booking', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: false, error: 'Số điện thoại không hợp lệ' }))
    );
    const transport = new ReservationTransportService({
      webhookUrl: 'https://script.google.com/macros/s/test/exec',
    });
    const receipts = await transport.dispatchReservation(record);
    expect(receipts.every((r) => r.delivered === false)).toBe(true);
    expect(receipts[0].errorMessage).toBe('Số điện thoại không hợp lệ');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ ok: false })));
    const [first] = await transport.dispatchReservation(record);
    expect(first.errorMessage).toMatch(/từ chối/);

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ ok: true, id: '#LT-123456' })));
    expect(wasReservationDelivered({ deliveryReceipts: await transport.dispatchReservation(record) })).toBe(true);
  });

  it('treats a record without receipts as not delivered', () => {
    expect(wasReservationDelivered({})).toBe(false);
  });
});
