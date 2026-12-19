// Number and date formatting for one locale: decimal commas, percent spacing
// and day/month order all follow the language, not the code.

export type Formatters = {
  /** A number with fixed decimals, or null for no value. */
  decimal: (value: number | null, decimals: number) => string | null;
  /** A whole-number share, or null when there was nothing to take a share of. */
  percent: (part: number, whole: number) => string | null;
  /** The weekday and full date. */
  day: (isoTimestamp: string) => string;
  /** Hours and minutes on a 24-hour clock. */
  time: (isoTimestamp: string) => string;
};

export function createFormatters(locale: string): Formatters {
  const decimalFormats = new Map<number, Intl.NumberFormat>();
  const decimalFormat = (decimals: number) => {
    const cached = decimalFormats.get(decimals);
    if (cached) return cached;
    const format = new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    decimalFormats.set(decimals, format);
    return format;
  };
  const percentFormat = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 0,
  });
  const dayFormat = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timeFormat = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  return {
    decimal: (value, decimals) => (value === null ? null : decimalFormat(decimals).format(value)),
    percent: (part, whole) => (whole > 0 ? percentFormat.format(part / whole) : null),
    day: (isoTimestamp) => dayFormat.format(new Date(isoTimestamp)),
    time: (isoTimestamp) => timeFormat.format(new Date(isoTimestamp)),
  };
}
