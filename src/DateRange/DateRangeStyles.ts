import { addDays, differenceInDays, isBefore } from "date-fns";
import { createGlobalStyle } from "styled-components";

const START_DATE_CLASS = "nds-datepicker-day--start-date";
const END_DATE_CLASS = "nds-datepicker-day--end-date";
const IN_RANGE_CLASS = "nds-datepicker-day--in-range";
const TWO_DAY_RANGE_CLASS = "nds-datepicker-two-day-range";

const getAllDaysInRange = (startDate: Date, endDate: Date) => {
  if (endDate && startDate && isBefore(startDate, endDate)) {
    const days = Array(differenceInDays(new Date(endDate), new Date(startDate)) + 1);
    return days.fill(0).map((_, i) => addDays(new Date(startDate), i));
  }
  return [];
};

export const highlightDates = (startDate: Date, endDate: Date) => {
  const datesInRange = getAllDaysInRange(startDate, endDate);
  return [
    {
      [START_DATE_CLASS]: [new Date(startDate)],
    },
    {
      [END_DATE_CLASS]: [new Date(endDate)],
    },
    {
      [IN_RANGE_CLASS]: datesInRange,
    },
    {
      [TWO_DAY_RANGE_CLASS]: datesInRange.length === 2 ? datesInRange : [],
    },
  ];
};

// The calendar renders in a portal (outside `.nds-date-picker`), so these rules are scoped
// to the calendar itself. react-day-picker puts modifier classes on the day cell (`td`)
// and the visual day on its button.
const day = (...classes: string[]) => `.nds-calendar .rdp-day.${classes.join(".")} .rdp-day_button`;

export const DateRangeStyles = createGlobalStyle(({ theme }) => ({
  [day(IN_RANGE_CLASS)]: {
    backgroundColor: theme.colors.whiteGrey,
    color: theme.colors.black,
    borderRadius: 0,
    marginRight: 0,
    marginLeft: 0,
    paddingRight: theme.space.half,
    paddingLeft: theme.space.half,
  },
  [`${day(START_DATE_CLASS)}, ${day(END_DATE_CLASS)}`]: {
    color: theme.colors.white,
    background: theme.colors.darkBlue,
    borderRadius: theme.radii.medium,
    cursor: "initial",
    "&:hover": {
      color: theme.colors.white,
      background: theme.colors.darkBlue,
    },
  },
  [day(START_DATE_CLASS, TWO_DAY_RANGE_CLASS)]: {
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  [day(END_DATE_CLASS, TWO_DAY_RANGE_CLASS)]: {
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
}));
