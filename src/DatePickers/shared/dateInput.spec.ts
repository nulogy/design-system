import { de } from "date-fns/locale";
import { describe, expect, it } from "vitest";
import {
  formatDateInput,
  HIGHLIGHTED_CLASS,
  highlightDatesToModifiers,
  isWithinDateBounds,
  parseDateInput,
  stepDate,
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
