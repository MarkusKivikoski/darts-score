// Machine formats. Text for people goes through `shared/i18n`.

const PERCENT = 100;

/** "42%" for a share — machine format, e.g. a CSS width. Text for people uses `messages.format.percent`. */
export const formatPercent = (part: number, whole: number): string | null =>
  whole > 0 ? `${Math.round((part / whole) * PERCENT)}%` : null;

/** The date as "YYYY-MM-DD" — for timestamped filenames. */
export const dateStamp = (date: Date = new Date()): string => date.toISOString().slice(0, 10);
