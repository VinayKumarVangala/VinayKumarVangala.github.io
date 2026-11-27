import { parseYearMonth, toYearMonth } from '@/lib/dates';

export type ZoomLevel = 'all' | 'recent';

export interface Axis {
  /** Inclusive start month, 'YYYY-MM'. */
  start: string;
  /** Exclusive end month, 'YYYY-MM'. */
  end: string;
}

export const AXES: Record<ZoomLevel, Axis> = {
  all: { start: '2022-01', end: '2029-01' },
  recent: { start: '2024-01', end: '2029-01' },
};

const monthIndex = (ym: string) => {
  const { year, month } = parseYearMonth(ym);
  return year * 12 + month;
};

export const axisMonths = (axis: Axis) => monthIndex(axis.end) - monthIndex(axis.start);

/** Fraction (0..1) of the axis at the start of month `ym`. Values outside the axis are not clamped. */
export const positionOf = (ym: string, axis: Axis) => (monthIndex(ym) - monthIndex(axis.start)) / axisMonths(axis);

/** Fraction at the end of month `ym`, so a bar from May to July covers three whole months. */
export const endPositionOf = (ym: string, axis: Axis) => positionOf(ym, axis) + 1 / axisMonths(axis);

export const isInAxis = (ym: string, axis: Axis) => monthIndex(ym) >= monthIndex(axis.start) && monthIndex(ym) < monthIndex(axis.end);

export const yearTicks = (axis: Axis) => {
  const first = parseYearMonth(axis.start).year;
  const last = parseYearMonth(axis.end).year;
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
};

export interface BarInput {
  id: string;
  start: string;
  /** Missing end means the bar runs to `today`. */
  end?: string;
  /** Pixels the label needs after the bar start (logo plus text). */
  labelWidth: number;
}

export interface PlacedBar {
  id: string;
  row: number;
  left: number;
  right: number;
}

/**
 * Places bars on as few rows as possible without overlapping. A bar occupies its own
 * span or the space its label needs, whichever is wider, so labels never collide.
 */
export const placeBars = (bars: BarInput[], axis: Axis, trackWidth: number, today: Date): PlacedBar[] => {
  const nowMonth = toYearMonth(today);
  const sorted = [...bars].sort((a, b) => monthIndex(a.start) - monthIndex(b.start));
  const rowEnds: number[] = [];
  const gap = 8;

  return sorted.map((bar) => {
    const left = Math.max(0, positionOf(bar.start, axis)) * trackWidth;
    const right = Math.min(1, endPositionOf(bar.end ?? nowMonth, axis)) * trackWidth;
    const occupied = Math.max(right, left + bar.labelWidth);
    let row = rowEnds.findIndex((end) => end + gap <= left);
    if (row === -1) {
      row = rowEnds.length;
      rowEnds.push(occupied);
    } else {
      rowEnds[row] = occupied;
    }
    return { id: bar.id, row, left, right };
  });
};

/** Rough label width for Inter 12px plus a 20px logo and padding; good enough for layout. */
export const estimateLabelWidth = (text: string) => Math.ceil(text.length * 6.6) + 36;
