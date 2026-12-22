import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ReservationPage } from '../ReservationPage';

describe('ReservationPage — Booking Form, Dynamic Branch Map, Quick Notes, Success Modal & History (TDD)', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders booking form, switches Google Map iframe when changing branch, and appends quick note tags without duplicates', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ReservationPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Đặt Bàn Trực Tuyến/i })
    ).toBeInTheDocument();

    const branchSelect = screen.getByLabelText(/Chi nhánh nhà hàng/i);
    expect(branchSelect).toHaveValue('71/1 Mạc Thị Bưởi, Bến Nghé, Q1, HCM');

    // Party size starts empty so the guest types it in themselves
    const quantityInput = screen.getByLabelText(/Số lượng khách/i);
    expect(quantityInput).toHaveValue(null);
    expect(quantityInput).toBeRequired();

    // Date and time are not pre-filled either
    expect(screen.getByLabelText(/Ngày đặt bàn/i)).toHaveValue('');
    expect(screen.getByLabelText(/Giờ dùng bữa/i)).toHaveValue('');
    expect(screen.getByRole('option', { name: 'Chọn ngày trước' })).toBeInTheDocument();

    // Switch to Xuân Thủy
    await user.selectOptions(
      branchSelect,
      '48bis Xuân Thủy, Thảo Điền, TP Thủ Đức, HCM'
    );
    expect(branchSelect).toHaveValue(
      '48bis Xuân Thủy, Thảo Điền, TP Thủ Đức, HCM'
    );

    // Click Quick Note Tags
    const privateAreaTag = screen.getByRole('button', { name: /\+ Khu vực riêng tư/i });
    const babyChairTag = screen.getByRole('button', { name: /\+ Ghế trẻ em/i });
    await user.click(privateAreaTag);
    await user.click(privateAreaTag); // duplicate click should not duplicate tag
    await user.click(babyChairTag);

    const noteTextarea = screen.getByLabelText(
      /Ghi chú yêu cầu đặc biệt/i
    ) as HTMLTextAreaElement;
    expect(noteTextarea.value).toBe('Khu vực riêng tư, Ghế trẻ em');

    fireEvent.change(noteTextarea, {
      target: { value: 'Khu vực riêng tư, Bàn gần cửa sổ' },
    });
    expect(noteTextarea.value).toBe('Khu vực riêng tư, Bàn gần cửa sổ');
  });

  it('opens with the branch the guest came from, and points at the field to correct', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/dat-ban?chi-nhanh=xuan-thuy']}>
        <ReservationPage />
      </MemoryRouter>
    );
    expect(screen.getByLabelText(/Chi nhánh nhà hàng/i)).toHaveValue(
      '48bis Xuân Thủy, Thảo Điền, TP Thủ Đức, HCM'
    );

    await user.type(screen.getByLabelText(/Họ và tên/i), 'Nguyễn Văn An');
    await user.click(screen.getByRole('button', { name: /Xác nhận đặt bàn/i }));
    const phone = screen.getByLabelText(/Số điện thoại/i);
    await waitFor(() => expect(phone).toHaveFocus());
    expect(phone.parentElement).toHaveTextContent('Vui lòng nhập số điện thoại hợp lệ');
  });

  it('validates invalid input, submits valid reservation and records history', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <ReservationPage />
      </MemoryRouter>
    );

    // Submit empty form to trigger validation error
    const submitBtn = screen.getByRole('button', {
      name: /Xác nhận đặt bàn/i,
    });
    await user.click(submitBtn);

    expect(
      await screen.findByText(/Vui lòng nhập họ tên hợp lệ/i)
    ).toBeInTheDocument();

    // Fill valid reservation fields
    await user.type(
      screen.getByLabelText(/Họ và tên quý khách/i),
      'Nguyễn Văn An'
    );
    await user.type(screen.getByLabelText(/Số điện thoại/i), '0906678283');
    await user.type(
      screen.getByLabelText(/Email nhận xác nhận/i),
      'an.nguyen@example.com'
    );

    const dateInput = screen.getByLabelText(/Ngày đặt bàn/i);
    fireEvent.change(dateInput, { target: { value: '2026-12-25' } });

    const guestsInput = screen.getByLabelText(/Số lượng khách/i);
    await user.clear(guestsInput);
    await user.type(guestsInput, '6');

    // Time is picked from the branch's real service hours (Friday 25/12: 17:00–21:30 dinner)
    const timeSelect = screen.getByLabelText(/Giờ dùng bữa/i);
    expect(screen.getByRole('option', { name: '13:30' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: '15:00' })).not.toBeInTheDocument();
    await user.selectOptions(timeSelect, '19:00');
    expect(timeSelect).toHaveValue('19:00');

    await user.click(submitBtn);

    // Expect Confirmation Modal with #LT-xxxxxx ticket code
    await waitFor(() => {
      expect(
        screen.getByTestId('reservation-success-modal')
      ).toBeInTheDocument();
    });

    expect(screen.getAllByText(/#LT-\d{6}/).length).toBeGreaterThanOrEqual(1);

    // No booking webhook is configured in tests, so the guest must be told to call
    // instead of being shown a confirmation nobody at the restaurant received.
    const notice = screen.getByTestId('reservation-call-notice');
    expect(notice).toHaveTextContent(/gọi Hotline/i);

    // …and can hand the booking to the branch in one tap, text written for them
    const sms = within(notice).getByRole('link', { name: 'Gửi tin nhắn SMS' });
    const smsHref = sms.getAttribute('href') ?? '';
    expect(smsHref.startsWith('sms:0906678283?&body=')).toBe(true);
    const smsBody = decodeURIComponent(smsHref.split('body=')[1]);
    expect(smsBody).toContain('Đặt bàn Nhà hàng Lạc Thái');
    expect(smsBody).toContain('Khách: Nguyễn Văn An - 0906678283');
    expect(smsBody).toContain('Thời gian: 19:00 ngày 25/12/2026');
    expect(smsBody).toContain('Số khách: 6');
    expect(within(notice).getByRole('link', { name: 'Nhắn qua Zalo' })).toHaveAttribute(
      'href',
      'https://zalo.me/0906678283'
    );
    expect(within(notice).getByRole('link', { name: '0906 67 82 83' })).toHaveAttribute(
      'href',
      'tel:0906678283'
    );

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    await user.click(within(notice).getByRole('button', { name: 'Sao chép nội dung đặt bàn' }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Số khách: 6'));
    expect(
      await within(notice).findByRole('button', { name: /Đã sao chép nội dung/ })
    ).toBeInTheDocument();
    expect(screen.getByText('Thông tin đặt bàn')).toBeInTheDocument();

    // The calendar download was removed at the owner's request.
    expect(screen.queryByRole('button', { name: /Tải lịch hẹn/i })).not.toBeInTheDocument();

    // Close modal and check reservation history section
    await user.click(screen.getByRole('button', { name: /Hoàn tất & Đóng/i }));
    expect(
      screen.getByText(/Lịch sử đặt bàn trên thiết bị này/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Chưa gửi — vui lòng gọi Hotline/i)).toBeInTheDocument();
  });

  it('restores saved draft from sessionStorage and displays offline queued status in history', async () => {
    sessionStorage.setItem(
      'lacthai_reservation_form_draft',
      JSON.stringify({
        fullname: 'Trần Thị Bích',
        phone: '0909800711',
        email: 'bich@example.com',
        title: '48bis Xuân Thủy, Thảo Điền, TP Thủ Đức, HCM',
        date: '2026-12-30',
        time: '18:30',
        quantity: 8,
        message: 'Bàn sân vườn',
      })
    );

    localStorage.setItem(
      'lacthai_reservation_history',
      JSON.stringify([
        {
          id: '#LT-999888',
          branchId: 'mac-thi-buoi',
          branchHotline: '0906 67 82 83',
          idempotencyKey: 'k1',
          fullname: 'Khách Ngoại Tuyến',
          email: '',
          phone: '0906678283',
          title: '71/1 Mạc Thị Bưởi, Bến Nghé, Q1, HCM',
          date: '2026-12-28',
          time: '19:00',
          quantity: 2,
          message: '',
          createdAtIso: '2026-10-17T10:00:00Z',
          status: 'QUEUED_OFFLINE',
          deliveryReceipts: [],
          calendarIcsContent: 'BEGIN:VCALENDAR',
        },
      ])
    );

    render(
      <MemoryRouter>
        <ReservationPage />
      </MemoryRouter>
    );

    expect(screen.getByDisplayValue('Trần Thị Bích')).toBeInTheDocument();
    expect(screen.getByText('#LT-999888')).toBeInTheDocument();
    expect(screen.getByText('Chờ đồng bộ mạng')).toBeInTheDocument();
  });

  it('asks the guest to pick again when a saved time is outside the branch hours', () => {
    sessionStorage.setItem(
      'lacthai_reservation_form_draft',
      JSON.stringify({
        title: '71/1 Mạc Thị Bưởi, Bến Nghé, Q1, HCM',
        date: '2026-12-29', // Tuesday — closed between 14:00 and 17:00
        time: '15:30',
      })
    );

    render(
      <MemoryRouter>
        <ReservationPage />
      </MemoryRouter>
    );

    expect(screen.getByLabelText(/Giờ dùng bữa/i)).toHaveValue('');
    expect(screen.getByRole('option', { name: 'Chọn giờ' })).toBeInTheDocument();
  });

  it('tells the guest to choose another day once today’s last seating has passed', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 9, 20, 23, 15));
    sessionStorage.setItem(
      'lacthai_reservation_form_draft',
      JSON.stringify({ date: '2026-10-20', time: '19:00' })
    );

    render(
      <MemoryRouter>
        <ReservationPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('option', { name: /Hết giờ nhận khách, chọn ngày khác/i })
    ).toBeInTheDocument();
    vi.useRealTimers();
  });
});
