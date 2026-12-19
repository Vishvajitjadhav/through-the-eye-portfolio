import { describe, expect, it } from 'vitest';
import type { Experience } from '@/types/content';
import { formatDuration, layoutTimeline, monthsBetween } from './timeline';

const role = (start: Experience['start'], end: Experience['end']): Experience => ({
  id: start,
  role: '',
  company: '',
  location: '',
  start,
  end,
  outcomes: [],
  stack: [],
});

describe('timeline', () => {
  it('counts both the first and the last month', () => {
    expect(monthsBetween('2023-01', '2023-12')).toBe(12);
    expect(monthsBetween('2025-05', '2025-10')).toBe(6);
  });

  it('formats durations like a CV', () => {
    expect(formatDuration(12)).toBe('1 yr');
    expect(formatDuration(15)).toBe('1 yr 3 mos');
    expect(formatDuration(6)).toBe('6 mos');
    expect(formatDuration(1)).toBe('1 mo');
  });

  it('places roles on a line from the first year to now', () => {
    const { spans, years } = layoutTimeline(
      [role('2023-01', '2023-12'), role('2024-07', null)],
      '2024-12',
    );
    expect(spans[0]!.from).toBe(0);
    expect(spans[0]!.to).toBeCloseTo(0.5);
    expect(spans[1]!.to).toBeCloseTo(1);
    expect(years.map((y) => y.year)).toEqual([2023, 2024]);
  });
});
