import { createPortal } from 'react-dom';
import React, { useState, useEffect } from 'react';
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
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { OpeningHours } from '../components/common/OpeningHours';
import { getBookableTimes, groupTimesByMeal } from '../services/opening-hours.service';
import { mediaUrl } from '../data/media';

const QUICK_NOTE_TAGS = [
  'Khu vực riêng tư',
  'Bàn sân vườn thoáng mát',
  'Ghế trẻ em',
  'Trang trí sinh nhật',
  'Ít cay / Không cay',
];

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const ReservationPage: React.FC = () => {
  useDocumentMeta({
    title: 'Đặt Bàn Trực Tuyến | Nhà hàng Lạc Thái — Mạc Thị Bưởi & Xuân Thủy',
    description:
      'Đặt bàn trực tuyến tại Nhà hàng Lạc Thái Quận 1 (71/1 Mạc Thị Bưởi) và Thảo Điền (48bis Xuân Thủy). Nhận mã xác nhận #LT-xxxxxx tức thì.',
  });

  const [formLoadedAt] = useState<number>(() => Date.now() - 2500);

  const [formData, setFormData] = useState<ReservationFormInput>(() => {
    const draft = defaultReservationService.loadDraft();
    return {
      fullname: draft?.fullname ?? '',
      email: draft?.email ?? '',
      phone: draft?.phone ?? '',
      title: draft?.title ?? BRANCHES[0].reservationOptionValue,
      date: draft?.date ?? getTodayDateString(),
      time: draft?.time ?? '19:00',
      quantity: draft?.quantity ?? 4,
      message: draft?.message ?? '',
      honeypot: '',
      formOpenedAtMs: Date.now() - 2500,
    };
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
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

  useEffect(() => {
    defaultReservationService.saveDraft(formData);
  }, [formData]);

  const activeBranch =
    BRANCHES.find((b) => b.reservationOptionValue === formData.title) ??
    BRANCHES[0];

  // Only offer times the chosen branch actually serves on the chosen day
  const availableTimes = getBookableTimes(activeBranch, formData.date, { now: new Date() });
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
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể gửi yêu cầu đặt bàn.'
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

  const handleDownloadIcs = (record: ReservationRecord) => {
    const blob = new Blob([record.calendarIcsContent], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `LacThai-${record.id.replace('#', '')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHero
        eyebrow="Table reservation"
        title="Đặt Bàn Trực Tuyến"
        imageUrl={mediaUrl('uploads/images/TOM_7590-HDR%20copy%20(1).jpg')}
        intro={
          <p>
            Đặt chỗ trước để Nhà hàng Lạc Thái chuẩn bị không gian chu đáo nhất cho buổi tiệc của Quý khách.
          </p>
        }
      />

      <section className="section">
        <div className="container-wide grid grid-cols-1 gap-20 lg:grid-cols-12 lg:gap-12">
          {/* Booking Form */}
          <div className="lg:col-span-7">
            <span className="eyebrow">Thông tin</span>
            <h2 className="mt-6 font-serif text-4xl text-[#F3EDE2] sm:text-5xl">
              Thông Tin Đặt Bàn
            </h2>
            <div className="mt-8 border-l border-[#C9A96E]/50 pl-5 text-[13px] text-[#F3EDE2]/70">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A96E]">
                Giờ phục vụ tại {activeBranch.shortName}
              </p>
              <OpeningHours schedule={activeBranch.openingSchedule} />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-10 border-l-2 border-[#C25B4A] bg-[#C25B4A]/10 px-5 py-4 text-[14px] text-[#F3EDE2]"
              >
                {errorMessage}
              </div>
            )}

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
                      className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F3EDE2]/50"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8">
                <div>
                  <label htmlFor="date" className="field-label">
                    Ngày đặt bàn *
                  </label>
                  <input
                    id="date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="field [color-scheme:dark]"
                  />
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
                      className="field pr-8"
                    >
                      <option value="" disabled>
                        {availableTimes.length > 0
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
                      className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F3EDE2]/50"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="quantity" className="field-label">
                    Số lượng khách *
                  </label>
                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min={1}
                    max={50}
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        quantity: Number(e.target.value),
                      })
                    }
                    className="field"
                  />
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
                      className="border border-[#F3EDE2]/20 px-4 py-2 text-[13px] text-[#F3EDE2]/80 transition hover:border-[#C9A96E] hover:text-[#C9A96E]"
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
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-gold w-full">
                {isSubmitting ? 'Đang xử lý đặt bàn...' : 'Xác nhận đặt bàn'}
              </button>
            </form>
          </div>

          {/* Selected branch & map */}
          <aside className="space-y-16 lg:col-span-4 lg:col-start-9">
            <div>
              <span className="eyebrow">Chi nhánh đang chọn</span>
              <h3 className="mt-6 font-serif text-3xl text-[#F3EDE2]">{activeBranch.name}</h3>
              <dl className="mt-8 border-b border-[#F3EDE2]/12">
                <div className="info-row">
                  <dt>Địa chỉ</dt>
                  <dd className="text-[#F3EDE2]/80">{activeBranch.address}</dd>
                </div>
                <div className="info-row">
                  <dt>Lễ tân</dt>
                  <dd className="text-[#F3EDE2]/80">Hotline Lễ tân: {activeBranch.hotline}</dd>
                </div>
                <div className="info-row">
                  <dt>Giờ mở cửa</dt>
                  <dd className="text-[#F3EDE2]/80">
                    <OpeningHours schedule={activeBranch.openingSchedule} />
                  </dd>
                </div>
              </dl>

              <div className="mt-8 h-72 overflow-hidden bg-[#141E1A]">
                <iframe
                  title={`Bản đồ ${activeBranch.name}`}
                  src={activeBranch.mapEmbedUrl}
                  className="h-full w-full border-0 grayscale-[0.85] contrast-[1.05]"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Client Reservation History */}
            {history.length > 0 && (
              <div>
                <h3 className="eyebrow">Lịch sử đặt bàn trên thiết bị này</h3>
                <ul className="mt-6 border-b border-[#F3EDE2]/12">
                  {history.slice(0, 3).map((rec) => (
                    <li
                      key={rec.id}
                      className="space-y-1 border-t border-[#F3EDE2]/12 py-5 text-[13px]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#C9A96E]">{rec.id}</span>
                        <span className="text-[11px] uppercase tracking-[0.18em] text-[#F3EDE2]/50">
                          {rec.status === 'QUEUED_OFFLINE'
                            ? 'Chờ đồng bộ mạng'
                            : wasReservationDelivered(rec)
                              ? 'Đã gửi Lễ tân'
                              : 'Chưa gửi — vui lòng gọi Hotline'}
                        </span>
                      </div>
                      <p className="text-[#F3EDE2]">
                        {rec.fullname} — {rec.quantity} khách
                      </p>
                      <p className="text-[#F3EDE2]/55">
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
                onClick={() => handleDownloadIcs(confirmedRecord)}
                className="btn-line"
              >
                Tải lịch hẹn (.ics)
              </button>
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
