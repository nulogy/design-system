import { de, enUS, zhCN } from "date-fns/locale";
import { describe, expect, it } from "vitest";
import {
  formatDateInput,
  HIGHLIGHTED_CLASS,
  highlightDatesToModifiers,
  isWithinDateBounds,
  parseDateInput,
  parseWeekInput,
  roundMaxDateToWeekEnd,
  roundMinDateToWeekStart,
  stepDate,
  stepWeek,
  withTimeOf,
} from "./dateInput";

describe("formatDateInput", () => {
  it("formats with the date-fns locale", () => {
    expect(formatDateInput(new Date(2019, 2, 5), "MMMM d, yyyy", de)).toBe("März 5, 2019");
  });

  it("returns an empty string for missing or invalid dates", () => {
    expect(formatDateInput(undefined, "yyyy-MMM-dd")).toBe("");
    expect(formatDateInput(new Date("nope"), "yyyy-MMM-dd")).toBe("");
  });
});

describe("parseDateInput", () => {
  it("parses complete text", () => {
    expect(parseDateInput("2019-Jan-05", "yyyy-MMM-dd")).toEqual(new Date(2019, 0, 5));
    expect(parseDateInput("März 5, 2019", "MMMM d, yyyy", de)).toEqual(new Date(2019, 2, 5));
  });

  it("rejects partial or non-canonical text (strict parsing)", () => {
    expect(parseDateInput("2019-Jan-0", "yyyy-MMM-dd")).toBeNull();
    expect(parseDateInput("2019-Jan-5", "yyyy-MMM-dd")).toBeNull();
    expect(parseDateInput("2019-Feb-30", "yyyy-MMM-dd")).toBeNull();
    expect(parseDateInput("19-Jan-05", "yyyy-MMM-dd")).toBeNull();
    expect(parseDateInput("", "yyyy-MMM-dd")).toBeNull();
  });
});

describe("isWithinDateBounds / stepDate", () => {
  const min = new Date(2019, 0, 3, 5);
  const max = new Date(2019, 0, 10, 5);

  it("compares at day precision", () => {
    expect(isWithinDateBounds(new Date(2019, 0, 3), min, max)).toBe(true);
    expect(isWithinDateBounds(new Date(2019, 0, 10, 23), min, max)).toBe(true);
    expect(isWithinDateBounds(new Date(2019, 0, 2), min, max)).toBe(false);
    expect(isWithinDateBounds(new Date(2019, 0, 11), min, max)).toBe(false);
  });

  it("steps within bounds and refuses to leave them", () => {
    expect(stepDate(new Date(2019, 0, 5), 1, min, max)).toEqual(new Date(2019, 0, 6));
    expect(stepDate(new Date(2019, 0, 10), 1, min, max)).toBeNull();
    expect(stepDate(new Date(2019, 0, 3), -1, min, max)).toBeNull();
  });
});

describe("highlightDatesToModifiers", () => {
  it("maps class names to modifiers, merging repeats, and gives bare dates the default class", () => {
    const a = new Date(2019, 0, 1);
    const b = new Date(2019, 0, 2);
    const { modifiers, modifiersClassNames } = highlightDatesToModifiers([{ start: [a] }, { start: [b], end: [b] }, a]);
    const byClass = Object.fromEntries(Object.entries(modifiersClassNames).map(([key, cls]) => [cls, modifiers[key]]));
    expect(byClass).toEqual({ start: [a, b], end: [b], [HIGHLIGHTED_CLASS]: [a] });
  });

  it("drops invalid dates", () => {
    const { modifiers } = highlightDatesToModifiers([{ end: [new Date("nope")] }]);
    expect(Object.values(modifiers)).toEqual([[]]);
  });
});

describe("withTimeOf", () => {
  it("keeps the source's time of day on the new date", () => {
    expect(withTimeOf(new Date(2019, 0, 5), new Date(2019, 0, 1, 15, 30, 10, 5))).toEqual(
      new Date(2019, 0, 5, 15, 30, 10, 5),
    );
  });

  it("returns the date unchanged without a valid source", () => {
    const date = new Date(2019, 0, 5);
    expect(withTimeOf(date, undefined)).toBe(date);
    expect(withTimeOf(date, new Date("nope"))).toBe(date);
  });
});

describe("parseWeekInput", () => {
  it("parses the translated week formats strictly", () => {
    expect(parseWeekInput("W02 - Jan 9, 2019", "'W'ww - MMM d, yyyy", enUS)).toEqual(new Date(2019, 0, 9));
    expect(parseWeekInput("KW02 - 9. Jan. 2019", "'KW'ww - d. MMM yyyy", de)).toEqual(new Date(2019, 0, 9));
    expect(parseWeekInput("周02 - 2019年1月 9日", "'周'ww - yyyy年MMM d日", zhCN)).toEqual(new Date(2019, 0, 9));
  });

  it("rejects partial text and a week number that doesn't match the date", () => {
    expect(parseWeekInput("W02 - Jan 9, 201", "'W'ww - MMM d, yyyy", enUS)).toBeNull();
    expect(parseWeekInput("W2 - Jan 9, 2019", "'W'ww - MMM d, yyyy", enUS)).toBeNull();
    expect(parseWeekInput("W05 - Jan 9, 2019", "'W'ww - MMM d, yyyy", enUS)).toBeNull();
    expect(parseWeekInput("", "'W'ww - MMM d, yyyy", enUS)).toBeNull();
  });

  it("parses week-only formats with plain strict parsing", () => {
    // ISO-style week 6 of 2025 in German starts on Monday 3 February.
    expect(parseWeekInput("KW06 2025", "'KW'ww Y", de)).toEqual(new Date(2025, 1, 3));
    expect(parseWeekInput("KW6 2025", "'KW'ww Y", de)).toBeNull();
  });

  it("ignores a quoted w and falls back to plain parsing without a week token", () => {
    expect(parseWeekInput("w 2019-Jan-09", "'w' yyyy-MMM-dd", enUS)).toEqual(new Date(2019, 0, 9));
  });
});

describe("week rounding and stepping", () => {
  it("rounds min/max inwards to whole Monday-Sunday weeks", () => {
    // Wed 2019-01-09 → next Monday; Monday itself → following Monday (as before).
    expect(roundMinDateToWeekStart(new Date(2019, 0, 9))).toEqual(new Date(2019, 0, 14));
    // Wed 2019-01-23 → the previous Sunday.
    expect(roundMaxDateToWeekEnd(new Date(2019, 0, 23))).toEqual(new Date(2019, 0, 20));
    expect(roundMinDateToWeekStart(undefined)).toBeUndefined();
  });

  it("ArrowUp goes a week earlier, ArrowDown a week later, within bounds", () => {
    const min = new Date(2019, 0, 7);
    const max = new Date(2019, 0, 27);
    expect(stepWeek(new Date(2019, 0, 16), "ArrowUp", min, max)).toEqual(new Date(2019, 0, 9));
    expect(stepWeek(new Date(2019, 0, 16), "ArrowDown", min, max)).toEqual(new Date(2019, 0, 23));
    expect(stepWeek(new Date(2019, 0, 9), "ArrowUp", min, max)).toBeNull();
    expect(stepWeek(new Date(2019, 0, 23), "ArrowDown", min, max)).toBeNull();
  });
});
