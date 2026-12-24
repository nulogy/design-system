import { forwardRef } from "react";
import { Calendar } from "./shared/components/Calendar";
import { PickerField } from "./shared/components/PickerField";
import { formatDateInput, isWithinDateBounds, parseDateInput, stepDate } from "./shared/dateInput";
import type { DatePickerHandle, DatePickerProps } from "./shared/types";

const DEFAULT_DATE_FORMAT = "yyyy-MMM-dd";
const DEFAULT_PLACEHOLDER = "YYYY-Mon-DD";

export type { DatePickerHandle };

type Props = DatePickerProps & {
  name?: string;
  required?: boolean;
};

const DatePicker = forwardRef<DatePickerHandle, Props>(
  ({ dateFormat = DEFAULT_DATE_FORMAT, minDate, maxDate, highlightDates, ...props }, ref) => (
    <PickerField
      {...props}
      ref={ref}
      placeholder={dateFormat === DEFAULT_DATE_FORMAT ? DEFAULT_PLACEHOLDER : dateFormat}
      formatValue={(date, locale) => formatDateInput(date, dateFormat, locale)}
      parseValue={(text, locale) => parseDateInput(text, dateFormat, locale)}
      isSelectable={(date) => isWithinDateBounds(date, minDate, maxDate)}
      stepValue={(current, key) => stepDate(current, key === "ArrowUp" ? 1 : -1, minDate, maxDate)}
      renderCalendar={({ selected, month, onMonthChange, onSelect, locale }) => (
        <Calendar
          locale={locale}
          selected={selected}
          onSelect={onSelect}
          month={month}
          onMonthChange={onMonthChange}
          minDate={minDate}
          maxDate={maxDate}
          highlightDates={highlightDates}
        />
      )}
    />
  ),
);

export default DatePicker;
