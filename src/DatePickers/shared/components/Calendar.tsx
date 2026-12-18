import { createContext, useContext, useMemo } from "react";
import {
  type DayButtonProps,
  DayPicker,
  type Matcher,
  type MonthCaptionProps,
  DayButton as RdpDayButton,
  useDayPicker,
} from "react-day-picker";
import { styled } from "styled-components";
import { NDS_TO_DATE_FN_LOCALES_MAP } from "../../../locales.const";
import { highlightDatesToModifiers } from "../dateInput";
import type { HighlightDates } from "../types";
import { DatePickerHeader } from "./DatePickerHeader";

export const CALENDAR_CLASS = "nds-calendar";

const CalendarLocaleContext = createContext<string | undefined>(undefined);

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
};

/**
 * Month/year header built on the existing NDS `DatePickerHeader`. Rendered in place of
 * react-day-picker's caption; its own nav is hidden (`hideNavigation`).
 */
function MonthCaption({ calendarMonth, displayIndex: _displayIndex, ...props }: MonthCaptionProps) {
  const { goToMonth, previousMonth, nextMonth } = useDayPicker();
  const ndsLocale = useContext(CalendarLocaleContext);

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

const components = { MonthCaption, DayButton };

export function Calendar({
  locale,
  selected,
  onSelect,
  month,
  onMonthChange,
  minDate,
  maxDate,
  highlightDates,
}: CalendarProps) {
  const { modifiers, modifiersClassNames } = useMemo(() => highlightDatesToModifiers(highlightDates), [highlightDates]);

  const disabled = useMemo(() => {
    const matchers: Matcher[] = [];
    if (minDate) matchers.push({ before: minDate });
    if (maxDate) matchers.push({ after: maxDate });
    return matchers;
  }, [minDate, maxDate]);

  return (
    <CalendarLocaleContext.Provider value={locale}>
      <StyledCalendar className={CALENDAR_CLASS}>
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
          components={components}
        />
      </StyledCalendar>
    </CalendarLocaleContext.Provider>
  );
}

const StyledCalendar = styled.div(({ theme }) => ({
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
}));
