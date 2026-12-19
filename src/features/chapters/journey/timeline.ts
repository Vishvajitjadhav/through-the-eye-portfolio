import type { Experience, YearMonth } from '@/types/content';

/** Months since year 0, so dates can be placed on a line. */
function monthIndex(value: YearMonth): number {
  const [year, month] = value.split('-').map(Number);
  return year! * 12 + (month! - 1);
}

/** Today as a YearMonth, for roles that have not ended. */
export function currentMonth(now = new Date()): YearMonth {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` as YearMonth;
}

/** Length of a role in whole months, counting both the first and the last month. */
export function monthsBetween(start: YearMonth, end: YearMonth): number {
  return monthIndex(end) - monthIndex(start) + 1;
}

/** "1 yr 3 mos", "8 mos". */
export function formatDuration(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (rest) parts.push(`${rest} mo${rest > 1 ? 's' : ''}`);
  return parts.join(' ') || '1 mo';
}

export interface TimelineSpan {
  /** Where the role starts and ends on the line, 0 to 1. */
  from: number;
  to: number;
  months: number;
}

/** Places each role on a line running from January of the first role's year to now. */
export function layoutTimeline(roles: Experience[], now: YearMonth) {
  const first = `${roles[0]!.start.slice(0, 4)}-01` as YearMonth;
  const total = monthsBetween(first, now);
  const position = (value: YearMonth) => (monthsBetween(first, value) - 1) / total;
  const startYear = Number(first.slice(0, 4));
  const endYear = Number(now.slice(0, 4));

  const spans: TimelineSpan[] = roles.map((role) => {
    const end = role.end ?? now;
    return {
      from: position(role.start),
      to: position(end) + 1 / total,
      months: monthsBetween(role.start, end),
    };
  });
  const years = Array.from({ length: endYear - startYear + 1 }, (_, i) => ({
    year: startYear + i,
    at: position(`${startYear + i}-01` as YearMonth),
  }));
  return { spans, years };
}
