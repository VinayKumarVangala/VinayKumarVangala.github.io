import { describe, it, expect } from 'vitest';
import { AXES, endPositionOf, isInAxis, placeBars, positionOf, yearTicks } from './chartModel';
import { work } from '@/data/work';

const today = new Date(2026, 10, 27);

describe('career chart model', () => {
  it('maps months onto the axis', () => {
    expect(positionOf('2022-01', AXES.all)).toBe(0);
    expect(endPositionOf('2028-12', AXES.all)).toBeCloseTo(1);
    expect(positionOf('2025-07', AXES.all)).toBeCloseTo(42 / 84);
  });

  it('lists the year ticks of each zoom level', () => {
    expect(yearTicks(AXES.all)).toEqual([2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029]);
    expect(yearTicks(AXES.recent)[0]).toBe(2024);
  });

  it('knows which milestones fall inside the recent zoom', () => {
    expect(isInAxis('2022-05', AXES.recent)).toBe(false);
    expect(isInAxis('2025-04', AXES.recent)).toBe(true);
  });

  it('stacks overlapping work entries on separate rows', () => {
    const placed = placeBars(
      work.map((w) => ({ id: w.id, start: w.start, end: w.end, labelWidth: 0 })),
      AXES.all,
      840,
      today,
    );
    const row = (id: string) => placed.find((p) => p.id === id)!.row;
    expect(row('swecha-telangana')).not.toBe(row('medapati-technologies'));
    expect(row('hyderabad-city-police')).not.toBe(row('medapati-technologies'));
    expect(row('hyderabad-city-police')).not.toBe(row('swecha-telangana'));
    expect(row('sv-global-services')).toBe(0);
  });

  it('moves a bar down when the previous label would collide with it', () => {
    const placed = placeBars(
      [
        { id: 'a', start: '2025-05', end: '2025-07', labelWidth: 200 },
        { id: 'b', start: '2025-08', labelWidth: 50 },
      ],
      AXES.all,
      840,
      today,
    );
    expect(placed.map((p) => p.row)).toEqual([0, 1]);
  });

  it('runs open-ended bars to today', () => {
    const [bar] = placeBars([{ id: 'x', start: '2026-09', labelWidth: 0 }], AXES.all, 840, today);
    expect(bar.right).toBeCloseTo(endPositionOf('2026-11', AXES.all) * 840);
  });
});
