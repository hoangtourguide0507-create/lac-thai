import { describe, it, expect } from 'vitest';
import { getBookableTimes, groupTimesByMeal } from '../opening-hours.service';
import { BRANCHES } from '../../data/branches.data';
import { Branch } from '../../domain/models';

const macThiBuoi = BRANCHES.find((b) => b.id === 'mac-thi-buoi')!;
const xuanThuy = BRANCHES.find((b) => b.id === 'xuan-thuy')!;

describe('Opening hours service — bookable times per branch & weekday (TDD)', () => {
  it('Mạc Thị Bưởi weekday: lunch 11:00–13:30 and dinner 17:00–21:30, nothing in between', () => {
    const times = getBookableTimes(macThiBuoi, '2026-10-20'); // Tuesday
    expect(times[0]).toBe('11:00');
    expect(times).toContain('13:30');
    expect(times).not.toContain('14:00');
    expect(times).not.toContain('15:00');
    expect(times).toContain('17:00');
    expect(times[times.length - 1]).toBe('21:30');
  });

  it('Mạc Thị Bưởi weekend is all-day 11:00–21:30', () => {
    const times = getBookableTimes(macThiBuoi, '2026-10-25'); // Sunday
    expect(times).toContain('15:00');
    expect(times[0]).toBe('11:00');
    expect(times[times.length - 1]).toBe('21:30');
  });

  it('Xuân Thủy: dinner from 16:30 Mon–Thu, all-day from Friday', () => {
    const thursday = getBookableTimes(xuanThuy, '2026-10-22');
    expect(thursday[0]).toBe('10:00');
    expect(thursday).not.toContain('15:00');
    expect(thursday).toContain('16:30');

    const friday = getBookableTimes(xuanThuy, '2026-10-23');
    expect(friday).toContain('15:00');
  });

  it('hides times already passed when booking for today', () => {
    const now = new Date(2026, 9, 20, 18, 10); // Tuesday 18:10 local
    const times = getBookableTimes(macThiBuoi, '2026-10-20', { now });
    expect(times[0]).toBe('18:30');

    const tomorrow = getBookableTimes(macThiBuoi, '2026-10-21', { now });
    expect(tomorrow[0]).toBe('11:00');
  });

  it('returns no times for a day without a schedule and skips malformed windows', () => {
    const closedBranch: Branch = { ...macThiBuoi, openingSchedule: [] };
    expect(getBookableTimes(closedBranch, '2026-10-20')).toEqual([]);

    const messyBranch: Branch = {
      ...macThiBuoi,
      openingSchedule: [{ days: 'Thứ 3', weekdays: [2], slots: ['liên hệ', '18:00 - 19:00'] }],
    };
    expect(getBookableTimes(messyBranch, '2026-10-20')).toEqual(['18:00', '18:30']);
  });

  it('groups times into lunch, afternoon and dinner, dropping empty groups', () => {
    const weekday = groupTimesByMeal(getBookableTimes(macThiBuoi, '2026-10-20'));
    expect(weekday.map((g) => g.label)).toEqual(['Buổi trưa', 'Buổi tối']);

    const weekend = groupTimesByMeal(getBookableTimes(macThiBuoi, '2026-10-24'));
    expect(weekend.map((g) => g.label)).toEqual(['Buổi trưa', 'Buổi chiều', 'Buổi tối']);
    expect(weekend[1].times).toContain('16:00');
  });
});
