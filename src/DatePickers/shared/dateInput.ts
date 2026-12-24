import {
  addDays,
  endOfDay,
  endOfWeek,
  format,
  getHours,
  getMilliseconds,
  getMinutes,
  getSeconds,
  isAfter,
  isBefore,
  isValid,
  type Locale,
  parse,
  set,
  startOfDay,
  startOfWeek,
} from "date-fns";
import type { HighlightDates } from "./types";

/** Formats a date for display in the date input, or "" when there is none. */
export function formatDateInput(date: Date | null | undefined, dateFormat: string, locale?: Locale): string {
  if (!date || !isValid(date)) return "";
  return format(date, dateFormat, { locale });
}

/**
 * Strictly parses typed text against `dateFormat`: the text must parse to a valid date
 * AND format back to exactly the same text. This mirrors react-datepicker's `strictParsing`,
 * so partial input such as "2019-Jan-0" or "2019-Jan-1" (for `dd`) is rejected.
 */
export function parseDateInput(text: string, dateFormat: string, locale?: Locale): Date | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const parsed = parse(trimmed, dateFormat, new Date(), { locale });
  if (!isValid(parsed)) return null;
  if (format(parsed, dateFormat, { locale }) !== trimmed) return null;
  return parsed;
}

/**
 * Returns `date` with the time of day taken from `source`, when `source` is a valid date.
 * Picking or typing a day keeps the current selection's time, as react-datepicker did.
 */
export function withTimeOf(date: Date, source: Date | null | undefined): Date {
  if (!source || !isValid(source)) return date;
  return set(date, {
    hours: getHours(source),
    minutes: getMinutes(source),
    seconds: getSeconds(source),
    milliseconds: getMilliseconds(source),
  });
}

/** Whether `date` falls on or between the min and max days (inclusive, day precision). */
export function isWithinDateBounds(date: Date, minDate?: Date | null, maxDate?: Date | null): boolean {
  if (minDate && isBefore(date, startOfDay(minDate))) return false;
  if (maxDate && isAfter(date, endOfDay(maxDate))) return false;
  return true;
}

/**
 * Steps `date` by `amount` days, or starts from today when there is no valid date.
 * Returns null when the result would fall outside min/max.
 */
export function stepDate(
  date: Date | null | undefined,
  amount: number,
  minDate?: Date | null,
  maxDate?: Date | null,
): Date | null {
  const next = date && isValid(date) ? addDays(date, amount) : new Date();
  return isWithinDateBounds(next, minDate, maxDate) ? next : null;
}

/**
 * Translates the public `highlightDates` prop (react-datepicker's shape) into
 * react-day-picker `modifiers` + `modifiersClassNames`. Each class name becomes its own
 * modifier; bare dates get the `nds-datepicker-day--highlighted` class.
 */
export const HIGHLIGHTED_CLASS = "nds-datepicker-day--highlighted";

export function highlightDatesToModifiers(highlightDates: HighlightDates | undefined): {
  modifiers: Record<string, Date[]>;
  modifiersClassNames: Record<string, string>;
} {
  const byClassName = new Map<string, Date[]>();
  const add = (className: string, dates: Date[]) => {
    const existing = byClassName.get(className);
    if (existing) {
      existing.push(...dates);
    } else {
      byClassName.set(className, [...dates]);
    }
  };

  for (const entry of highlightDates ?? []) {
    if (entry instanceof Date) {
      add(HIGHLIGHTED_CLASS, [entry]);
    } else if (entry) {
      for (const [className, dates] of Object.entries(entry)) {
        add(
          className,
          (dates ?? []).filter((d) => d instanceof Date && isValid(d)),
        );
      }
    }
  }

  const modifiers: Record<string, Date[]> = {};
  const modifiersClassNames: Record<string, string> = {};
  Array.from(byClassName.entries()).forEach(([className, dates], index) => {
    const key = `highlight${index}`;
    modifiers[key] = dates;
    modifiersClassNames[key] = className;
  });
  return { modifiers, modifiersClassNames };
}

/** Weeks start on Monday in the WeekPicker. */
export const WEEK_STARTS_ON = 1 as const;

/** Rounds a min date up to the start of the first whole week on or after it. */
export function roundMinDateToWeekStart(date: Date | null | undefined): Date | undefined {
  if (!date) return undefined;
  const weekStart = startOfWeek(date, { weekStartsOn: WEEK_STARTS_ON });
  return isBefore(date, weekStart) ? weekStart : addDays(weekStart, 7);
}

/** Rounds a max date down to the end of the last whole week on or before it. */
export function roundMaxDateToWeekEnd(date: Date | null | undefined): Date | undefined {
  if (!date) return undefined;
  const weekEnd = endOfWeek(date, { weekStartsOn: WEEK_STARTS_ON });
  return isBefore(date, weekEnd) ? addDays(startOfWeek(date, { weekStartsOn: WEEK_STARTS_ON }), -1) : weekEnd;
}

/**
 * Finds the unquoted week-of-year token (`w` or `ww`) in a date-fns format string.
 * Returns its position and length, or null when there is none.
 */
function findWeekToken(dateFormat: string): { index: number; length: number } | null {
  let i = 0;
  while (i < dateFormat.length) {
    const char = dateFormat[i];
    if (char === "'") {
      // Skip a quoted literal ('' inside quotes is an escaped quote).
      i += 1;
      while (i < dateFormat.length) {
        if (dateFormat[i] === "'" && dateFormat[i + 1] === "'") {
          i += 2;
        } else if (dateFormat[i] === "'") {
          i += 1;
          break;
        } else {
          i += 1;
        }
      }
      continue;
    }
    let end = i;
    while (dateFormat[end] === char) end += 1;
    if (char === "w" && dateFormat[end] !== "o") return { index: i, length: end - i };
    i = end;
  }
  return null;
}

/**
 * Strictly parses text in a week format such as `'W'ww - MMM d, yyyy`.
 *
 * date-fns `parse` refuses week tokens alongside day/month tokens, so the week number is
 * tried as a literal (1–53) and the result must format back to exactly the typed text.
 * That also guarantees the typed week number matches the typed date. Formats without a
 * week token fall back to `parseDateInput`.
 */
export function parseWeekInput(text: string, dateFormat: string, locale?: Locale): Date | null {
  // Plain strict parsing handles formats date-fns accepts, including week-only ones such as
  // `'KW'ww Y`; it throws only when week tokens are mixed with calendar-date tokens.
  try {
    return parseDateInput(text, dateFormat, locale);
  } catch {
    // Fall through to the week-literal workaround below.
  }
  const token = findWeekToken(dateFormat);
  if (!token) return null;
  const trimmed = text.trim();
  if (!trimmed) return null;

  const before = dateFormat.slice(0, token.index);
  const after = dateFormat.slice(token.index + token.length);
  for (let week = 1; week <= 53; week += 1) {
    const literal = String(week).padStart(token.length, "0");
    let parsed: Date;
    try {
      // Digits aren't format tokens, so the week number goes in unquoted (quoting it next to
      // a quoted prefix like 'KW' would form '', an escaped quote).
      parsed = parse(trimmed, `${before}${literal}${after}`, new Date(), { locale });
    } catch {
      return null;
    }
    if (isValid(parsed) && format(parsed, dateFormat, { locale }) === trimmed) return parsed;
  }
  return null;
}

/**
 * ArrowUp/ArrowDown in the WeekPicker: ArrowUp moves a week earlier, ArrowDown a week later
 * (as before). With nothing selected it starts at this week's Monday. Returns null outside
 * the (week-rounded) bounds.
 */
export function stepWeek(
  date: Date | null | undefined,
  key: "ArrowUp" | "ArrowDown",
  minDate?: Date | null,
  maxDate?: Date | null,
): Date | null {
  const next =
    date && isValid(date)
      ? addDays(date, key === "ArrowUp" ? -7 : 7)
      : startOfWeek(new Date(), { weekStartsOn: WEEK_STARTS_ON });
  return isWithinDateBounds(next, minDate, maxDate) ? next : null;
}
