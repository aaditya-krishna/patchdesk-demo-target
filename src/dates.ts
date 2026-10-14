/** Date-only helpers. Due dates are calendar dates (`YYYY-MM-DD`) with no time of day. */

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidDate(value: string): boolean {
  const match = DATE_PATTERN.exec(value);
  if (!match) {
    return false;
  }
  const [, year, month, day] = match.map(Number) as [number, number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

function assertDate(value: string): void {
  if (!isValidDate(value)) {
    throw new Error(`Invalid date: ${value}`);
  }
}

/** Parses `YYYY-MM-DD` as UTC midnight. Internal arithmetic only. */
export function toUtcDate(value: string): Date {
  assertDate(value);
  const [year, month, day] = value.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month - 1, day));
}

export function fromUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(value: string, days: number): string {
  const date = toUtcDate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return fromUtcDate(date);
}

/** Today's calendar date in an IANA timezone. */
export function todayIn(timeZone: string, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string): string => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/**
 * Formats a due date for display, e.g. "Mar 10". The viewer's timezone is
 * accepted so the display can follow the viewer's locale settings.
 */
export function formatDueDate(dueDate: string, timeZone: string, locale = "en-US"): string {
  assertDate(dueDate);
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone }).format(
    new Date(dueDate),
  );
}
