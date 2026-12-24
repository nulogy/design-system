import { useMergeRefs } from "@floating-ui/react";
import propTypes from "@styled-system/prop-types";
import { isSameDay, isValid } from "date-fns";
import type React from "react";
import { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Field } from "../Form";
import { InputField, InputFieldDefaultProps } from "../Input/InputField";
import { NDS_TO_DATE_FN_LOCALES_MAP } from "../locales.const";
import { useComponentVariant } from "../NDSProvider/ComponentVariantContext";
import { useLocale } from "../NDSProvider/LocaleContext";
import { getSubset } from "../utils/subset";
import { InlineValidation } from "../Validation";
import { Calendar } from "./shared/components/Calendar";
import { DatePickerPopover } from "./shared/components/DatePickerPopover";
import { formatDateInput, isWithinDateBounds, parseDateInput, stepDate, withTimeOf } from "./shared/dateInput";
import type { DatePickerHandle, DatePickerProps } from "./shared/types";

const DEFAULT_DATE_FORMAT = "yyyy-MMM-dd";
const DEFAULT_PLACEHOLDER = "YYYY-Mon-DD";

export type { DatePickerHandle };

type Props = DatePickerProps & {
  name?: string;
  required?: boolean;
};

const DatePicker = forwardRef<DatePickerHandle, Props>(
  (
    {
      selected,
      dateFormat = DEFAULT_DATE_FORMAT,
      onChange,
      onInputChange,
      onBlur,
      onFocus,
      errorMessage,
      errorList,
      inputProps,
      minDate,
      maxDate,
      disableFlipping,
      className,
      highlightDates,
      locale,
      name,
      required,
      ...props
    },
    ref,
  ) => {
    const { locale: contextLocale } = useLocale();
    const currentLocale = locale || contextLocale;
    const dateFnsLocale = NDS_TO_DATE_FN_LOCALES_MAP[currentLocale];
    const componentVariant = useComponentVariant();
    const { i18n } = useTranslation();
    const t = useMemo(() => i18n.getFixedT(currentLocale), [i18n, currentLocale]);

    const [selectedDate, setSelectedDate] = useState<Date | null>(selected ?? null);
    const [inputValue, setInputValue] = useState(() => formatDateInput(selected, dateFormat, dateFnsLocale));
    const [isOpen, setIsOpen] = useState(false);
    const [month, setMonth] = useState<Date>(() => (selected && isValid(selected) ? selected : new Date()));
    const [inputElement, setInputElement] = useState<HTMLInputElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    // Set while focus returns to the input after Escape, so that focus doesn't reopen the calendar.
    const skipOpenOnFocus = useRef(false);
    const popoverId = useId();

    useEffect(() => {
      setSelectedDate(selected ?? null);
    }, [selected]);

    // Keep the text and the visible month in step with the selected date (also covers
    // `dateFormat`/locale changes). Typed text that parses to the same date reformats to
    // itself, so this never fights the user's typing.
    const selectedTime = selectedDate && isValid(selectedDate) ? selectedDate.getTime() : null;
    // biome-ignore lint/correctness/useExhaustiveDependencies: keyed on the timestamp, not the Date identity.
    useEffect(() => {
      setInputValue(formatDateInput(selectedDate, dateFormat, dateFnsLocale));
      if (selectedDate && isValid(selectedDate)) setMonth(selectedDate);
    }, [selectedTime, dateFormat, dateFnsLocale]);

    const revertInput = () => setInputValue(formatDateInput(selectedDate, dateFormat, dateFnsLocale));

    const changeDate = (date: Date | null) => {
      setSelectedDate(date);
      onChange?.(date);
    };

    const setOpen = (open: boolean) => {
      if (open) {
        setMonth(selectedDate && isValid(selectedDate) ? selectedDate : new Date());
      } else {
        revertInput();
      }
      setIsOpen(open);
    };

    useImperativeHandle(ref, () => ({
      focus: () => inputRef.current?.focus(),
      setOpen,
    }));

    const setInputRef = (node: HTMLInputElement | null) => {
      inputRef.current = node;
      setInputElement(node);
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const text = event.target.value;
      setInputValue(text);
      onInputChange?.(text);

      if (!text.trim()) {
        if (selectedDate) changeDate(null);
        return;
      }
      const typed = parseDateInput(text, dateFormat, dateFnsLocale);
      const parsed = typed && withTimeOf(typed, selectedDate);
      if (parsed && isWithinDateBounds(parsed, minDate, maxDate)) {
        if (!selectedDate || !isSameDay(parsed, selectedDate)) changeDate(parsed);
        setMonth(parsed);
      }
    };

    const step = (amount: number) => {
      const next = stepDate(selectedDate, amount, minDate, maxDate);
      if (next) changeDate(next);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      switch (event.key) {
        case "ArrowUp":
          event.preventDefault();
          step(1);
          break;
        case "ArrowDown":
          event.preventDefault();
          step(-1);
          break;
        case "Enter":
          event.preventDefault();
          setOpen(!isOpen);
          break;
        case "Escape":
          // While open, the popover's dismiss handles Escape (closing reverts the text).
          if (!isOpen) revertInput();
          break;
      }
    };

    const handleFocus = (event: React.FocusEvent<HTMLInputElement>) => {
      if (skipOpenOnFocus.current) {
        skipOpenOnFocus.current = false;
      } else {
        setOpen(true);
      }
      onFocus?.(event);
    };

    const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
      setOpen(false);
      onBlur?.(event);
    };

    const handleDaySelect = (day: Date) => {
      const date = withTimeOf(day, selectedDate);
      // Set the text explicitly: re-picking the selected day leaves its timestamp unchanged,
      // so the formatting effect would not replace any half-typed text.
      setInputValue(formatDateInput(date, dateFormat, dateFnsLocale));
      changeDate(date);
      setIsOpen(false);
    };

    const {
      placeholder,
      onChange: inputOnChange,
      onKeyDown: inputOnKeyDown,
      onClick: inputOnClick,
      onFocus: inputOnFocus,
      onBlur: inputOnBlur,
      ref: inputPropsRef,
      required: _defaultRequired,
      ...inputFieldProps
    } = {
      ...InputFieldDefaultProps,
      inputWidth: componentVariant === "touch" ? "280px" : "184px",
      error: !!(errorMessage || errorList),
      ...inputProps,
    };
    const resolvedPlaceholder = placeholder || (dateFormat === DEFAULT_DATE_FORMAT ? DEFAULT_PLACEHOLDER : dateFormat);

    // A ref passed through `inputProps` still receives the input, alongside the picker's own.
    const mergedInputRef = useMergeRefs([setInputRef, inputPropsRef]);

    const spaceProps = getSubset(props, propTypes.space);

    return (
      <Field className={`${className} nds-date-picker`} {...spaceProps}>
        <InputField
          aria-label={t("select a date")}
          autoComplete="off"
          iconRight="calendarToday"
          iconRightSize="x2"
          variant={componentVariant}
          name={name}
          {...inputFieldProps}
          // An explicit `inputProps.required` wins; otherwise the picker's own `required`.
          required={inputProps?.required ?? required}
          ref={mergedInputRef}
          value={inputValue}
          placeholder={resolvedPlaceholder}
          // Handlers passed through `inputProps` run after the picker's own.
          onChange={(event) => {
            handleInputChange(event);
            inputOnChange?.(event);
          }}
          onKeyDown={(event) => {
            handleKeyDown(event);
            inputOnKeyDown?.(event);
          }}
          onClick={(event) => {
            if (!isOpen) setOpen(true);
            inputOnClick?.(event);
          }}
          onFocus={(event) => {
            handleFocus(event);
            inputOnFocus?.(event);
          }}
          onBlur={(event) => {
            handleBlur(event);
            inputOnBlur?.(event);
          }}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={isOpen ? popoverId : undefined}
        />
        <DatePickerPopover
          id={popoverId}
          label={t("calendar")}
          open={isOpen}
          onOpenChange={(open, reason) => {
            if (!open && reason === "escape-key" && document.activeElement !== inputElement) {
              skipOpenOnFocus.current = true;
            }
            setOpen(open);
          }}
          referenceElement={inputElement}
          disableFlipping={disableFlipping}
          locale={currentLocale}
        >
          <Calendar
            locale={currentLocale}
            selected={selectedDate}
            onSelect={handleDaySelect}
            month={month}
            onMonthChange={setMonth}
            minDate={minDate}
            maxDate={maxDate}
            highlightDates={highlightDates}
          />
        </DatePickerPopover>
        <InlineValidation mt="x1" errorMessage={errorMessage} errorList={errorList} />
      </Field>
    );
  },
);

export default DatePicker;
