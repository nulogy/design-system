import { endOfWeek, getWeek, getYear, isValid, startOfWeek } from "date-fns";
import type React from "react";
import { forwardRef, useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { FieldProps } from "../Form/Field";
import type { InputFieldProps } from "../Input/InputField";
import { useLocale } from "../NDSProvider/LocaleContext";
import { Calendar } from "./shared/components/Calendar";
import { PickerField } from "./shared/components/PickerField";
import {
  formatDateInput,
  isWithinDateBounds,
  parseWeekInput,
  roundMaxDateToWeekEnd,
  roundMinDateToWeekStart,
  stepWeek,
  WEEK_STARTS_ON,
} from "./shared/dateInput";
import type { DatePickerHandle } from "./shared/types";

type OmittedFieldProps = "onChange" | "onBlur" | "onFocus";

interface WeekRange {
  startDate: Date;
  endDate: Date;
  weekNumber: number;
  year: number;
}

interface WeekPickerProps extends Omit<FieldProps, OmittedFieldProps> {
  selected?: Date | null;
  onChange?: (weekRange: WeekRange) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onInputChange?: (value: string) => void;
  dateFormat?: string;
  inputProps?: InputFieldProps;
  errorMessage?: string;
  errorList?: string[];
  minDate?: Date;
  maxDate?: Date;
  locale?: string;
  disableFlipping?: boolean;
}

const toWeekRange = (date: Date): WeekRange => ({
  startDate: startOfWeek(date, { weekStartsOn: WEEK_STARTS_ON }),
  endDate: endOfWeek(date, { weekStartsOn: WEEK_STARTS_ON }),
  weekNumber: getWeek(date, { weekStartsOn: WEEK_STARTS_ON }),
  year: getYear(date),
});

const WeekPicker = forwardRef<DatePickerHandle, WeekPickerProps>(
  ({ dateFormat, minDate, maxDate, locale, onChange, ...props }, ref) => {
    const { locale: contextLocale } = useLocale();
    const currentLocale = locale || contextLocale;
    const { i18n } = useTranslation();
    const t = useMemo(() => i18n.getFixedT(currentLocale), [i18n, currentLocale]);

    const defaultDateFormat = t("weekPicker date format");
    const finalDateFormat = dateFormat || defaultDateFormat;

    // A min or max in the middle of a week makes that whole week unselectable.
    const roundedMinDate = roundMinDateToWeekStart(minDate);
    const roundedMaxDate = roundMaxDateToWeekEnd(maxDate);

    return (
      <PickerField
        {...props}
        ref={ref}
        locale={locale}
        onChange={(date) => {
          if (date && isValid(date)) onChange?.(toWeekRange(date));
        }}
        // Emptying the input doesn't clear the week: the text reverts on blur (as before).
        clearable={false}
        // No default width: the input sizes to its (long) week text, as before.
        defaultInputWidth="fit-content"
        placeholder={finalDateFormat === defaultDateFormat ? t("weekPicker placeholder") : finalDateFormat}
        formatValue={(date, dateFnsLocale) => formatDateInput(date, finalDateFormat, dateFnsLocale)}
        parseValue={(text, dateFnsLocale) => parseWeekInput(text, finalDateFormat, dateFnsLocale)}
        isSelectable={(date) => isWithinDateBounds(date, roundedMinDate, roundedMaxDate)}
        stepValue={(current, key) => stepWeek(current, key, roundedMinDate, roundedMaxDate)}
        renderCalendar={({ selected, month, onMonthChange, onSelect, locale: calendarLocale }) => (
          <Calendar
            locale={calendarLocale}
            selected={selected}
            onSelect={onSelect}
            month={month}
            onMonthChange={onMonthChange}
            minDate={roundedMinDate}
            maxDate={roundedMaxDate}
            weekPicker={{ weekLabel: t("week shorthand") }}
          />
        )}
      />
    );
  },
);

export default WeekPicker;
