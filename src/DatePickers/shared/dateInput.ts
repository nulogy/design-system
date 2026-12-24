import {
  addDays,
  endOfDay,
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
