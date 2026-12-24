import { endOfISOWeek, isAfter, isBefore, startOfDay, startOfISOWeek } from "date-fns";
import { createContext, useContext, useMemo } from "react";
import {
  type DayButtonProps,
  DayPicker,
  type Matcher,
  type MonthCaptionProps,
  DayButton as RdpDayButton,
  useDayPicker,
  type WeekNumberProps,
} from "react-day-picker";
import { type CSSObject, type DefaultTheme, styled } from "styled-components";
import { NDS_TO_DATE_FN_LOCALES_MAP } from "../../../locales.const";
import { highlightDatesToModifiers } from "../dateInput";
import type { HighlightDates } from "../types";
import { DatePickerHeader } from "./DatePickerHeader";

export const CALENDAR_CLASS = "nds-calendar";

export const SELECTED_WEEK_CLASS = "nds-calendar__selected-week";

type CalendarContextValue = {
  locale: string;
  onSelect: (date: Date) => void;
  minDate?: Date | null;
  maxDate?: Date | null;
};

const CalendarContext = createContext<CalendarContextValue | undefined>(undefined);

type CalendarProps = {
  /** NDS locale key, e.g. "en_US". */
  locale: string;
  selected?: Date | null;
  onSelect: (date: Date) => void;
  /** The month on display (controlled). */
  month: Date;
  onMonthChange: (month: Date) => void;
  minDate?: Date | null;
  maxDate?: Date | null;
  highlightDates?: HighlightDates;
  /**
   * Week mode (WeekPicker): ISO weeks (Monday start) with a week-number column headed by
   * `weekLabel`; the selection's whole week is highlighted and rows are the hover target.
   */
  weekPicker?: { weekLabel: string };
};

/**
 * Month/year header built on the existing NDS `DatePickerHeader`. Rendered in place of
 * react-day-picker's caption; its own nav is hidden (`hideNavigation`).
 */
function MonthCaption({ calendarMonth, displayIndex: _displayIndex, ...props }: MonthCaptionProps) {
  const { goToMonth, previousMonth, nextMonth } = useDayPicker();
  const ndsLocale = useContext(CalendarContext)?.locale;

  return (
    <div {...props}>
      <DatePickerHeader
        date={calendarMonth.date}
        locale={ndsLocale}
        decreaseMonth={() => previousMonth && goToMonth(previousMonth)}
        increaseMonth={() => nextMonth && goToMonth(nextMonth)}
        prevMonthButtonDisabled={!previousMonth}
        nextMonthButtonDisabled={!nextMonth}
        buttonTabIndex={-1}
      />
    </div>
  );
}

/**
 * The input owns keyboard interaction (Enter toggles, ArrowUp/ArrowDown step a day), so day
 * buttons stay out of the tab order and never take focus on click.
 */
function DayButton(props: DayButtonProps) {
  return <RdpDayButton {...props} tabIndex={-1} />;
}

/**
 * Week-number cell. Clicking it selects the week's first selectable day, as react-datepicker's
 * week picker did; it is mouse-only, like the day buttons (the input owns the keyboard).
 */
function WeekNumber({ week, ...props }: WeekNumberProps) {
  const context = useContext(CalendarContext);
  const firstSelectable = week.days
    .map((day) => day.date)
    .find(
      (date) =>
        (!context?.minDate || !isBefore(date, startOfDay(context.minDate))) &&
        (!context?.maxDate || !isAfter(date, context.maxDate)),
    );
  return (
    <th
      {...props}
      data-selectable={firstSelectable ? true : undefined}
      onClick={firstSelectable ? () => context?.onSelect(firstSelectable) : undefined}
    />
  );
}

const components = { MonthCaption, DayButton };
const weekComponents = { MonthCaption, DayButton, WeekNumber };

export function Calendar({
  locale,
  selected,
  onSelect,
  month,
  onMonthChange,
  minDate,
  maxDate,
  highlightDates,
  weekPicker,
}: CalendarProps) {
  const selectedTime = selected?.getTime();
  // biome-ignore lint/correctness/useExhaustiveDependencies: keyed on the timestamp, not the Date identity.
  const { modifiers, modifiersClassNames } = useMemo(() => {
    const highlights = highlightDatesToModifiers(highlightDates);
    if (!weekPicker || !selected) return highlights;
    return {
      modifiers: {
        ...highlights.modifiers,
        selectedWeek: { from: startOfISOWeek(selected), to: endOfISOWeek(selected) },
      },
      modifiersClassNames: { ...highlights.modifiersClassNames, selectedWeek: SELECTED_WEEK_CLASS },
    };
  }, [highlightDates, weekPicker, selectedTime]);

  const formatters = useMemo(
    () =>
      weekPicker
        ? {
            formatWeekNumberHeader: () => weekPicker.weekLabel,
            // Unpadded, as react-datepicker showed them (react-day-picker pads to two digits).
            formatWeekNumber: (weekNumber: number) => String(weekNumber),
          }
        : undefined,
    [weekPicker],
  );

  const disabled = useMemo(() => {
    const matchers: Matcher[] = [];
    if (minDate) matchers.push({ before: minDate });
    if (maxDate) matchers.push({ after: maxDate });
    return matchers;
  }, [minDate, maxDate]);

  return (
    <CalendarContext.Provider value={{ locale, onSelect, minDate, maxDate }}>
      <StyledCalendar className={CALENDAR_CLASS} $weekPicker={!!weekPicker}>
        <DayPicker
          mode="single"
          required
          selected={selected ?? undefined}
          onSelect={(date) => date && onSelect(date)}
          month={month}
          onMonthChange={onMonthChange}
          startMonth={minDate ?? undefined}
          endMonth={maxDate ?? undefined}
          disabled={disabled}
          modifiers={modifiers}
          modifiersClassNames={modifiersClassNames}
          locale={NDS_TO_DATE_FN_LOCALES_MAP[locale] ?? NDS_TO_DATE_FN_LOCALES_MAP.en_US}
          showOutsideDays
          fixedWeeks
          hideNavigation
          components={weekPicker ? weekComponents : components}
          showWeekNumber={!!weekPicker}
          ISOWeek={!!weekPicker}
          formatters={formatters}
        />
      </StyledCalendar>
    </CalendarContext.Provider>
  );
}

const StyledCalendar = styled.div<{ $weekPicker: boolean }>(({ theme, $weekPicker }) => ({
  backgroundColor: theme.colors.white,
  border: `1px solid ${theme.colors.blue}`,
  boxShadow: theme.shadows.focus,
  borderRadius: theme.radii.medium,
  display: "inline-block",
  padding: theme.space.x2,

  ".rdp-month_grid": {
    borderCollapse: "collapse",
    borderSpacing: 0,
  },

  ".rdp-weekday": {
    textTransform: "uppercase",
    fontSize: theme.fontSizes.smaller,
    fontWeight: "normal",
    width: theme.space.x5,
    padding: 0,
    paddingTop: theme.space.x2,
    // Matches the old header row height (react-datepicker laid these out inline at base size).
    lineHeight: theme.space.x2_5,
    verticalAlign: "bottom",
    color: theme.colors.darkGrey,
    textAlign: "center",
  },

  ".rdp-day": {
    padding: 0,
    textAlign: "center",
  },

  ".rdp-day_button": {
    appearance: "none",
    background: "none",
    fontFamily: "inherit",
    fontSize: theme.fontSizes.base,
    borderRadius: theme.radii.medium,
    color: theme.colors.darkGrey,
    border: "2px solid transparent",
    display: "inline-block",
    lineHeight: theme.space.x4,
    textAlign: "center",
    width: `calc(${theme.space.x3} + ${theme.space.half})`,
    margin: theme.space.half,
    padding: 0,
    boxSizing: "content-box",
    cursor: "pointer",
    "&:hover": {
      backgroundColor: theme.colors.lightBlue,
      color: theme.colors.black,
    },
    "&:focus-visible": {
      outline: "none",
    },
  },

  ".rdp-today .rdp-day_button": {
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.black,
  },

  ".rdp-outside .rdp-day_button": {
    color: theme.colors.midGrey,
    fontSize: theme.fontSizes.small,
  },

  ".rdp-disabled .rdp-day_button": {
    color: theme.colors.grey,
    cursor: "default",
    "&:hover": {
      color: theme.colors.grey,
      backgroundColor: "transparent",
    },
  },

  ".nds-datepicker-day--highlighted .rdp-day_button": {
    backgroundColor: theme.colors.darkBlue,
    color: theme.colors.white,
    "&:hover": {
      backgroundColor: theme.colors.darkBlue,
      color: theme.colors.white,
    },
  },

  ".rdp-selected .rdp-day_button": {
    color: theme.colors.white,
    background: theme.colors.darkBlue,
    border: `2px solid ${theme.colors.darkBlue}`,
    cursor: "initial",
    "&:hover": {
      color: theme.colors.white,
      background: theme.colors.darkBlue,
    },
  },

  ...($weekPicker ? weekPickerStyles(theme) : {}),
}));

/**
 * WeekPicker layout, carried over from the react-datepicker week styles: one column model
 * shared by the header and the grid, a week-number rail with a divider, Monday nudged clear
 * of the rail, and the whole row as the hover/selection target. Declared after the base
 * rules so it wins on equal specificity.
 */
const weekPickerStyles = (theme: DefaultTheme): CSSObject => {
  const columnWidth = `calc(${theme.space.x3} + ${theme.space.half})`; // cell content width
  const columnPadX = `calc(${theme.space.half} + 2px)`; // horizontal padding per cell
  const mondayPadLeft = theme.space.x3; // Monday is nudged right to clear the rail
  const railPadLeft = theme.space.x1;
  const railPadRight = theme.space.x3;
  const rowRadius = theme.radii.large;
  const cell: CSSObject = {
    boxSizing: "content-box",
    width: columnWidth,
    paddingLeft: columnPadX,
    paddingRight: columnPadX,
  };
  const rail: CSSObject = {
    width: columnWidth,
    paddingLeft: railPadLeft,
    paddingRight: railPadRight,
    borderRight: `1px solid ${theme.colors.grey}`,
  };

  return {
    ".rdp-weekday, .rdp-week_number_header": {
      ...cell,
      paddingTop: `calc(${theme.space.x1} - 1px)`,
      paddingBottom: theme.space.x1_5,
      lineHeight: theme.space.x2,
      textTransform: "uppercase",
      fontSize: theme.fontSizes.smaller,
      fontWeight: "normal",
      color: theme.colors.darkGrey,
      textAlign: "center",
    },
    ".rdp-week_number_header": rail,
    // The gap above the header sits outside the cells, so the rail's divider starts at the header text.
    // (Repeats the base table rules: this key replaces the base one in the merged object.)
    ".rdp-month_grid": { borderCollapse: "collapse", borderSpacing: 0, marginTop: theme.space.x2 },
    ".rdp-weekday:nth-child(2)": { paddingLeft: mondayPadLeft },

    ".rdp-day_button, .rdp-day_button:hover": {
      ...cell,
      margin: 0,
      border: "none",
      borderRadius: 0,
      background: "none",
      paddingTop: theme.space.x1_5,
      paddingBottom: theme.space.x1_5,
      lineHeight: theme.lineHeights.base,
      color: "inherit",
    },
    ".rdp-day": {
      padding: 0,
      color: theme.colors.darkGrey,
      fontSize: theme.fontSizes.base,
    },
    ".rdp-week .rdp-day:nth-child(2) .rdp-day_button": { paddingLeft: mondayPadLeft },
    ".rdp-today": { fontWeight: theme.fontWeights.bold, color: theme.colors.black },
    ".rdp-disabled": { color: theme.colors.grey },
    // The base rules style these on the button; in week mode the row carries the state.
    ".rdp-today .rdp-day_button, .rdp-outside .rdp-day_button, .rdp-disabled .rdp-day_button, .rdp-selected .rdp-day_button":
      { color: "inherit", background: "none", border: "none", fontSize: "inherit", fontWeight: "inherit" },

    ".rdp-week_number": {
      ...rail,
      boxSizing: "content-box",
      paddingTop: theme.space.x1_5,
      paddingBottom: theme.space.x1_5,
      lineHeight: theme.lineHeights.base,
      fontSize: theme.fontSizes.base,
      fontWeight: "normal",
      textAlign: "center",
      color: theme.colors.grey,
      "&[data-selectable]": { color: theme.colors.darkGrey, cursor: "pointer" },
    },

    // The whole week row is the interactive unit: rounded ends, hover, and selection.
    ".rdp-week > :first-child": { borderTopLeftRadius: rowRadius, borderBottomLeftRadius: rowRadius },
    ".rdp-week > :last-child": { borderTopRightRadius: rowRadius, borderBottomRightRadius: rowRadius },
    ".rdp-week:not(:has(.rdp-disabled)):hover > *": {
      backgroundColor: theme.colors.lightBlue,
      cursor: "pointer",
    },
    [`.rdp-week:has(.${SELECTED_WEEK_CLASS}) > *, .rdp-week:has(.${SELECTED_WEEK_CLASS}):hover > *`]: {
      backgroundColor: theme.colors.darkBlue,
      color: theme.colors.white,
      cursor: "initial",
    },
  };
};
