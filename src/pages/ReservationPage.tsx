import { createPortal } from 'react-dom';
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { BRANCHES } from '../data/branches.data';
import { ReservationFormInput, ReservationRecord } from '../domain/models';
import { defaultReservationService } from '../services/reservation.service';
import {
  buildReservationContactLinks,
  buildReservationMessage,
  wasReservationDelivered,
} from '../services/reservation-transport.service';
import { PageHero } from '../components/common/PageHero';
import { SITE_PAGES } from '../data/site-pages.data';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { OpeningHours } from '../components/common/OpeningHours';
import { getBookableTimes, groupTimesByMeal } from '../services/opening-hours.service';

const QUICK_NOTE_TAGS = [
  'Khu vực riêng tư',
  'Bàn sân vườn thoáng mát',
  'Ghế trẻ em',
  'Trang trí sinh nhật',
  'Ít cay / Không cay',
];

type FieldErrors = Record<string, string>;

const FieldError: React.FC<{ message?: string }> = ({ message }) =>
  message ? <p className="mt-2 text-[13px] text-[#A8402F]">{message}</p> : null;

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const ReservationPage: React.FC = () => {
  const page = SITE_PAGES.reservation;
  useDocumentMeta({
    title: page.metaTitle,
    description: page.metaDescription,
  });

  const [formLoadedAt] = useState<number>(() => Date.now() - 2500);

  // "Đặt bàn tại chi nhánh này" links carry the branch: /dat-ban?chi-nhanh=xuan-thuy
  const [searchParams, setSearchParams] = useSearchParams();
  const linkedBranch = BRANCHES.find((b) => b.id === searchParams.get('chi-nhanh'));

  const [formData, setFormData] = useState<ReservationFormInput>(() => {
    const draft = defaultReservationService.loadDraft();
    return {
      fullname: draft?.fullname ?? '',
      email: draft?.email ?? '',
      phone: draft?.phone ?? '',
      title: linkedBranch?.reservationOptionValue ?? draft?.title ?? BRANCHES[0].reservationOptionValue,
      // Date and time start empty: the guest picks them, nothing is pre-filled.
      // A date left in this tab's draft is kept only if it has not passed.
      date: draft?.date && draft.date >= getTodayDateString() ? draft.date : '',
      time: draft?.time ?? '',
      // Left empty on purpose: the guest types the party size themselves.
      quantity: '',
      message: draft?.message ?? '',
      honeypot: '',
      formOpenedAtMs: Date.now() - 2500,
    };
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedRecord, setConfirmedRecord] =
    useState<ReservationRecord | null>(null);
  const confirmedNeedsCall =
    confirmedRecord !== null &&
    confirmedRecord.status !== 'QUEUED_OFFLINE' &&
    !wasReservationDelivered(confirmedRecord);
  const [history, setHistory] = useState<ReservationRecord[]>(() =>
    defaultReservationService.getReservationHistory()
  );

  // The link only sets the starting branch. Dropping it from the address keeps a later
  // reload from undoing the branch the guest picked in the form.
  useEffect(() => {
    if (searchParams.has('chi-nhanh')) setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    defaultReservationService.saveDraft(formData);
  }, [formData]);

  const activeBranch =
    BRANCHES.find((b) => b.reservationOptionValue === formData.title) ??
    BRANCHES[0];

  // Only offer times the chosen branch actually serves on the chosen day
  const availableTimes = formData.date
    ? getBookableTimes(activeBranch, formData.date, { now: new Date() })
    : [];
  const timeGroups = groupTimesByMeal(availableTimes);
  const selectedTime = availableTimes.includes(formData.time) ? formData.time : '';

  const handleAppendQuickNote = (tag: string) => {
    setFormData((prev) => {
      const current = (prev.message ?? '').trim();
      const nextMessage = current.includes(tag)
        ? current
        : current.length > 0
          ? `${current}, ${tag}`
          : tag;
      return { ...prev, message: nextMessage };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const record = await defaultReservationService.submitReservation({
        ...formData,
        time: selectedTime,
        formOpenedAtMs: formLoadedAt,
      });
      setConfirmedRecord(record);
      setHistory(defaultReservationService.getReservationHistory());
    } catch (err) {
      const invalid = (err as { fieldErrors?: FieldErrors }).fieldErrors ?? {};
      setFieldErrors(invalid);
      // Take the guest to the first field to correct; on a phone it is often off screen.
      const firstField = document.getElementById(Object.keys(invalid)[0] ?? '');
      firstField?.focus({ preventScroll: true });
      firstField?.scrollIntoView?.({ block: 'center' });
      setErrorMessage(
        firstField
          ? 'Vui lòng kiểm tra lại các ô được báo lỗi ở trên.'
          : err instanceof Error
            ? err.message
            : 'Không thể gửi yêu cầu đặt bàn.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const [messageCopied, setMessageCopied] = useState(false);
  const copyReservationMessage = async (record: ReservationRecord) => {
    try {
      await navigator.clipboard.writeText(buildReservationMessage(record));
      setMessageCopied(true);
    } catch {
      setMessageCopied(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow={page.heroEyebrow}
        title={page.heroTitle}
        imageUrl={page.heroImage}
        intro={<p>{page.heroIntro}</p>}
      />

      <section className="section surface-light">
        <div className="container-wide grid grid-cols-1 gap-20 lg:grid-cols-12 lg:gap-12">
          {/* Booking Form */}
          <div className="lg:col-span-7">
            <span className="eyebrow">{page.formEyebrow}</span>
            <h2 className="mt-6 font-serif text-4xl text-[#1A211D] sm:text-5xl">
              {page.formTitle}
            </h2>
            <div className="mt-8 border-l border-[#8A6D3B]/50 pl-5 text-[13px] text-[#1A211D]/70">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6D3B]">
                Giờ phục vụ tại {activeBranch.shortName}
              </p>
              <OpeningHours schedule={activeBranch.openingSchedule} />
            </div>

            <form onSubmit={handleSubmit} className="mt-12 space-y-10" noValidate>
              {/* Hidden Honeypot Anti-Bot Field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="_hp_website">Website</label>
                <input
                  id="_hp_website"
                  name="_hp_website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.honeypot ?? ''}
                  onChange={(e) =>
                    setFormData({ ...formData, honeypot: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-8">
                <div>
                  <label htmlFor="fullname" className="field-label">
                    Họ và tên quý khách *
                  </label>
                  <input
                    id="fullname"
                    name="fullname"
                    type="text"
                    required
                    value={formData.fullname}
                    onChange={(e) =>
                      setFormData({ ...formData, fullname: e.target.value })
                    }
                    placeholder="Nguyễn Văn An"
                    className="field"
                  />
                  <FieldError message={fieldErrors.fullname} />
                </div>

                <div>
                  <label htmlFor="phone" className="field-label">
                    Số điện thoại *
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="0906678283"
                    className="field"
                  />
                  <FieldError message={fieldErrors.phone} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-8">
                <div>
                  <label htmlFor="email" className="field-label">
                    Email nhận xác nhận
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email ?? ''}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="khachhang@email.com"
                    className="field"
                  />
                  <FieldError message={fieldErrors.email} />
                </div>

                <div>
                  <label htmlFor="title" className="field-label">
                    Chi nhánh nhà hàng *
                  </label>
                  <div className="relative">
                    <select
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          title: e.target.value as ReservationFormInput['title'],
                        })
                      }
                      className="field pr-8"
                    >
                      {BRANCHES.map((b) => (
                        <option
                          key={b.id}
                          value={b.reservationOptionValue}
                        >
                          {b.reservationOptionValue}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1A211D]/50"
                    />
                  </div>
                  <FieldError message={fieldErrors.title} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8">
                <div>
                  <label htmlFor="date" className="field-label">
                    Ngày đặt bàn *
                  </label>
                  <div className="relative">
                    <input
                      id="date"
                      name="date"
                      type="date"
                      required
                      min={getTodayDateString()}
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                      className={`field peer [color-scheme:light] ${
                        formData.date ? '' : 'text-transparent focus:text-[#1A211D]'
                      }`}
                    />
                    {/* iPhone Safari shows an empty date box as blank: give it a hint */}
                    {!formData.date && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 flex items-center text-[#1A211D]/40 peer-focus:hidden"
                      >
                        Chọn ngày
                      </span>
                    )}
                  </div>
                  <FieldError message={fieldErrors.date} />
                </div>

                <div>
                  <label htmlFor="time" className="field-label">
                    Giờ dùng bữa *
                  </label>
                  <div className="relative">
                    <select
                      id="time"
                      name="time"
                      value={selectedTime}
                      onChange={(e) =>
                        setFormData({ ...formData, time: e.target.value })
                      }
                      className={`field pr-8 ${selectedTime ? '' : 'text-[#1A211D]/40'}`}
                    >
                      <option value="" disabled>
                        {!formData.date
                          ? 'Chọn ngày trước'
                          : availableTimes.length > 0
                            ? 'Chọn giờ'
                            : 'Hết giờ nhận khách, chọn ngày khác'}
                      </option>
                      {timeGroups.map((group) => (
                        <optgroup key={group.label} label={group.label}>
                          {group.times.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1A211D]/50"
                    />
                  </div>
                  <FieldError message={fieldErrors.time} />
                </div>

                <div>
                  <label htmlFor="quantity" className="field-label">
                    Số lượng khách *
                  </label>
                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={200}
                    required
                    placeholder="Nhập số khách"
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        quantity: e.target.value,
                      })
                    }
                    className="field"
                  />
                  <FieldError message={fieldErrors.quantity} />
                </div>
              </div>

              {/* Quick Note Tags */}
              <div>
                <label htmlFor="message" className="field-label">
                  Ghi chú yêu cầu đặc biệt
                </label>
                <div className="mb-3 mt-4 flex flex-wrap gap-2">
                  {QUICK_NOTE_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleAppendQuickNote(tag)}
                      className="border border-[#1A211D]/20 px-4 py-2 text-[13px] text-[#1A211D]/80 transition hover:border-[#8A6D3B] hover:text-[#8A6D3B]"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
                <textarea
                  id="message"
                  name="message"
                  rows={3}
                  value={formData.message ?? ''}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  placeholder="Yêu cầu bàn gần cửa sổ, dị ứng thực phẩm, trang trí tiệc..."
                  className="field"
                />
                <FieldError message={fieldErrors.message} />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="border-l-2 border-[#C25B4A] bg-[#C25B4A]/10 px-5 py-4 text-[14px] text-[#1A211D]"
                >
                  {errorMessage}
                </div>
              )}

              <button type="submit" disabled={isSubmitting} className="btn-gold w-full">
                {isSubmitting ? 'Đang xử lý đặt bàn...' : 'Xác nhận đặt bàn'}
              </button>
            </form>
          </div>

          {/* Selected branch & map */}
          <aside className="space-y-16 lg:col-span-4 lg:col-start-9">
            <div>
              <span className="eyebrow">Chi nhánh đang chọn</span>
              <h3 className="mt-6 font-serif text-3xl text-[#1A211D]">{activeBranch.name}</h3>
              <dl className="mt-8 border-b border-[#1A211D]/12">
                <div className="info-row">
                  <dt>Địa chỉ</dt>
                  <dd className="text-[#1A211D]/80">{activeBranch.address}</dd>
                </div>
                <div className="info-row">
                  <dt>Lễ tân</dt>
                  <dd className="text-[#1A211D]/80">Hotline Lễ tân: {activeBranch.hotline}</dd>
                </div>
                <div className="info-row">
                  <dt>Giờ mở cửa</dt>
                  <dd className="text-[#1A211D]/80">
                    <OpeningHours schedule={activeBranch.openingSchedule} />
                  </dd>
                </div>
              </dl>

              <div className="mt-8 h-72 overflow-hidden bg-[#E7E0D2]">
                <iframe
                  title={`Bản đồ ${activeBranch.name}`}
                  src={activeBranch.mapEmbedUrl}
                  className="h-full w-full border-0 grayscale-[0.3]"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Client Reservation History */}
            {history.length > 0 && (
              <div>
                <h3 className="eyebrow">Lịch sử đặt bàn trên thiết bị này</h3>
                <ul className="mt-6 border-b border-[#1A211D]/12">
                  {history.slice(0, 3).map((rec) => (
                    <li
                      key={rec.id}
                      className="space-y-1 border-t border-[#1A211D]/12 py-5 text-[13px]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#8A6D3B]">{rec.id}</span>
                        <span className="text-[11px] uppercase tracking-[0.18em] text-[#1A211D]/50">
                          {rec.status === 'QUEUED_OFFLINE'
                            ? 'Chờ đồng bộ mạng'
                            : wasReservationDelivered(rec)
                              ? 'Đã gửi Lễ tân'
                              : 'Chưa gửi — vui lòng gọi Hotline'}
                        </span>
                      </div>
                      <p className="text-[#1A211D]">
                        {rec.fullname} — {rec.quantity} khách
                      </p>
                      <p className="text-[#1A211D]/55">
                        {rec.date} lúc {rec.time} — {rec.title}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* Reservation Confirmation Modal */}
      {confirmedRecord &&
        createPortal(
        <div
          data-testid="reservation-success-modal"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex justify-center overflow-y-auto overscroll-contain bg-[#0A100E]/92 p-4 backdrop-blur-sm"
        >
          <div className="my-auto w-full max-w-lg border border-[#C9A96E]/40 bg-[#0F1714] px-6 py-10 text-center sm:px-12 sm:py-12">
            <span className="eyebrow">
              {confirmedNeedsCall ? 'Thông tin đặt bàn' : 'Phiếu xác nhận đặt bàn'}
            </span>
            <h3 className="mt-5 font-serif text-4xl text-[#F3EDE2]">{confirmedRecord.id}</h3>
            <span className="rule mx-auto mt-6" />

            {confirmedNeedsCall && (
              <div
                data-testid="reservation-call-notice"
                role="alert"
                className="mt-8 border border-[#C9A96E]/50 px-5 py-5 text-left text-[14px] leading-relaxed text-[#F3EDE2]"
              >
                <p>
                  Để Lễ tân giữ bàn, Quý khách vui lòng gửi thông tin bên dưới tới chi nhánh
                  bằng một chạm — nội dung đã được soạn sẵn. Hoặc gọi Hotline{' '}
                  <a
                    href={buildReservationContactLinks(confirmedRecord).call}
                    className="font-semibold text-[#C9A96E] underline"
                  >
                    {confirmedRecord.branchHotline}
                  </a>
                  .
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <a
                    href={buildReservationContactLinks(confirmedRecord).sms}
                    className="btn-gold !w-full"
                  >
                    Gửi tin nhắn SMS
                  </a>
                  <a
                    href={buildReservationContactLinks(confirmedRecord).zalo}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => void copyReservationMessage(confirmedRecord)}
                    className="btn-line !w-full"
                  >
                    Nhắn qua Zalo
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => void copyReservationMessage(confirmedRecord)}
                  className="mt-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#F3EDE2]/60 underline-offset-4 hover:text-[#C9A96E] hover:underline"
                >
                  {messageCopied ? 'Đã sao chép nội dung — dán vào Zalo để gửi' : 'Sao chép nội dung đặt bàn'}
                </button>
              </div>
            )}

            <dl className="mt-8 border-b border-[#F3EDE2]/12 text-left">
              <div className="info-row">
                <dt>Khách hàng</dt>
                <dd className="text-[#F3EDE2]/85">
                  {confirmedRecord.fullname} ({confirmedRecord.phone})
                </dd>
              </div>
              <div className="info-row">
                <dt>Chi nhánh</dt>
                <dd className="text-[#F3EDE2]/85">{confirmedRecord.title}</dd>
              </div>
              <div className="info-row">
                <dt>Thời gian</dt>
                <dd className="text-[#F3EDE2]/85">
                  Ngày {confirmedRecord.date} — Lúc {confirmedRecord.time}
                </dd>
              </div>
              <div className="info-row">
                <dt>Số khách</dt>
                <dd className="text-[#F3EDE2]/85">{confirmedRecord.quantity} thực khách</dd>
              </div>
            </dl>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => {
                  setConfirmedRecord(null);
                  setMessageCopied(false);
                }}
                className="btn-gold"
              >
                Hoàn tất & Đóng
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
