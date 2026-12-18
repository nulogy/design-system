import type { FieldProps } from "../../Form/Field";
import type { InputFieldProps } from "../../Input/InputField";

type OmittedFieldProps = "onChange" | "onBlur" | "onFocus";

/**
 * Dates to highlight in the calendar. Each object maps a class name to the dates that
 * receive it (e.g. `[{ "my-holiday": [new Date(2026, 11, 25)] }]`). A bare `Date` gets the
 * default `nds-datepicker-day--highlighted` class.
 */
export type HighlightDates = Array<Date | { [className: string]: Date[] }>;

export interface DatePickerProps extends Omit<FieldProps, OmittedFieldProps> {
  className?: string;
  dateFormat?: string;
  disableFlipping?: boolean;
  errorList?: string[];
  errorMessage?: string;
  highlightDates?: HighlightDates;
  inputProps?: InputFieldProps;
  locale?: string;
  maxDate?: Date;
  minDate?: Date;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  // Called with `null` when the input is cleared (typed loosely to keep the existing public signature).
  onChange?: (date: Date) => void;
  onInputChange?: (value: string) => void;
  selected?: Date;
}

/** Imperative handle exposed through DatePicker's `ref`. */
export interface DatePickerHandle {
  /** Moves focus to the date input. */
  focus(): void;
  /** Opens or closes the calendar. */
  setOpen(open: boolean): void;
}
