import { describe, it, expect } from 'vitest';
import { formatDuration, formatMonth, formatRange, monthsBetween } from './dates';

describe('dates', () => {
  it('formats months', () => {
    expect(formatMonth('2026-09')).toBe('Sep 2026');
    expect(formatRange('2025-05', '2025-07')).toBe('May 2025 to Jul 2025');
    expect(formatRange('2026-09')).toBe('Sep 2026 to present');
  });

  it('counts months inclusively', () => {
    expect(monthsBetween('2025-05', '2025-07')).toBe(3);
    expect(monthsBetween('2024-05', '2024-11')).toBe(7);
  });

  it('formats durations, running open ranges to now', () => {
    expect(formatDuration('2026-06', '2026-09')).toBe('4 mo');
    expect(formatDuration('2025-08', undefined, new Date(2026, 10, 27))).toBe('1 yr 4 mo');
    expect(formatDuration('2025-01', '2025-12')).toBe('1 yr');
  });
});
