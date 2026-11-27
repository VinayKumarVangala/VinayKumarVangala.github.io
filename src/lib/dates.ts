const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

type YearMonth = { year: number; month: number };

/** Parses 'YYYY-MM' into a year and a zero-based month. */
export const parseYearMonth = (value: string): YearMonth => {
  const [year, month] = value.split('-').map(Number);
  return { year, month: month - 1 };
};

export const toYearMonth = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

/** 'Sep 2026' */
export const formatMonth = (value: string): string => {
  const { year, month } = parseYearMonth(value);
  return `${MONTHS[month]} ${year}`;
};

/** 'Sep 2026 to present', 'May 2025 to Jul 2025' */
export const formatRange = (start: string, end?: string): string =>
  `${formatMonth(start)} to ${end ? formatMonth(end) : 'present'}`;

/** Whole months between two 'YYYY-MM' values, counting both ends (May to Jul is 3). */
export const monthsBetween = (start: string, end: string): number => {
  const a = parseYearMonth(start);
  const b = parseYearMonth(end);
  return Math.max(1, (b.year - a.year) * 12 + (b.month - a.month) + 1);
};

/** '3 mo', '1 yr', '1 yr 4 mo'. An open end runs to `now`. */
export const formatDuration = (start: string, end: string | undefined, now: Date = new Date()): string => {
  const months = monthsBetween(start, end ?? toYearMonth(now));
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${rest} mo`;
  return rest === 0 ? `${years} yr` : `${years} yr ${rest} mo`;
};
