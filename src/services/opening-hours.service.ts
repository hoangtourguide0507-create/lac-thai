import { Branch } from '../domain/models';

export interface TimeSlotGroup {
  label: string;
  times: string[];
}

export interface BookableTimesOptions {
  /** Hide times that have already passed when the date is today. */
  now?: Date;
  /** Minutes between bookable times. */
  stepMinutes?: number;
  /** Last booking is this many minutes before a service window closes. */
  lastSeatingBeforeCloseMinutes?: number;
}

const WINDOW_PATTERN = /(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/;

const toHhmm = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

const toYmd = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;

/**
 * Times a guest can book at a branch on a given date (YYYY-MM-DD),
 * following that branch's schedule for the weekday.
 */
export function getBookableTimes(
  branch: Branch,
  dateYmd: string,
  { now, stepMinutes = 30, lastSeatingBeforeCloseMinutes = 30 }: BookableTimesOptions = {}
): string[] {
  const [y, m, d] = dateYmd.split('-').map(Number);
  const weekday = new Date(y, m - 1, d).getDay();
  const period = branch.openingSchedule.find((p) => p.weekdays.includes(weekday));
  if (!period) return [];

  const earliest =
    now && toYmd(now) === dateYmd ? now.getHours() * 60 + now.getMinutes() : -1;

  const times: string[] = [];
  for (const slot of period.slots) {
    const match = WINDOW_PATTERN.exec(slot);
    if (!match) continue;
    const open = Number(match[1]) * 60 + Number(match[2]);
    const lastSeating = Number(match[3]) * 60 + Number(match[4]) - lastSeatingBeforeCloseMinutes;
    for (let t = open; t <= lastSeating; t += stepMinutes) {
      if (t > earliest) times.push(toHhmm(t));
    }
  }
  return times;
}

/** Splits bookable times into lunch, afternoon and dinner for the time picker. */
export function groupTimesByMeal(times: string[]): TimeSlotGroup[] {
  const groups: TimeSlotGroup[] = [
    { label: 'Buổi trưa', times: times.filter((t) => t < '14:00') },
    { label: 'Buổi chiều', times: times.filter((t) => t >= '14:00' && t < '16:30') },
    { label: 'Buổi tối', times: times.filter((t) => t >= '16:30') },
  ];
  return groups.filter((g) => g.times.length > 0);
}
