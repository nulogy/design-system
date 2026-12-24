import { useMergeRefs } from "@floating-ui/react";
import propTypes from "@styled-system/prop-types";
import { isValid, type Locale } from "date-fns";
import type React from "react";
import { forwardRef, type ReactNode, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Field } from "../../../Form";
import type { FieldProps } from "../../../Form/Field";
import { InputField, InputFieldDefaultProps, type InputFieldProps } from "../../../Input/InputField";
import { NDS_TO_DATE_FN_LOCALES_MAP } from "../../../locales.const";
import { useComponentVariant } from "../../../NDSProvider/ComponentVariantContext";
import { useLocale } from "../../../NDSProvider/LocaleContext";
import { getSubset } from "../../../utils/subset";
import { InlineValidation } from "../../../Validation";
import { withTimeOf } from "../dateInput";
import type { DatePickerHandle } from "../types";
import { DatePickerPopover } from "./DatePickerPopover";

/** What `renderCalendar` receives to drive the calendar inside the popup. */
export interface PickerCalendarApi {
  /** The current selection, or null. */
  selected: Date | null;
  /** The month on display. */
  month: Date;
  onMonthChange: (month: Date) => void;
  /** Call when the user picks a date: selects it, updates the text and closes the popup. */
  onSelect: (date: Date) => void;
  /** NDS locale key in effect (prop or NDSProvider). */
  locale: string;
}

type OmittedFieldProps = "onChange" | "onBlur" | "onFocus";

export interface PickerFieldProps extends Omit<FieldProps, OmittedFieldProps> {
  /** Selected value. Kept in sync when it changes. */
  selected?: Date | null;
  /** Called with the new value, or `null` when the input is cleared (if `clearable`). */
  onChange?: (date: Date | null) => void;
  /** Text shown in the input for a value. */
  formatValue: (date: Date, dateFnsLocale: Locale | undefined) => string;
  /** Strictly parses typed text; return null for partial or invalid text (no change). */
  parseValue: (text: string, dateFnsLocale: Locale | undefined) => Date | null;
  /** Typed values for which this returns false are ignored. Default: everything is selectable. */
  isSelectable?: (date: Date) => boolean;
  /**
   * ArrowUp/ArrowDown handler: return the next value, or null to leave it unchanged.
   * Omit to give the arrow keys no special meaning.
   */
  stepValue?: (current: Date | null, key: "ArrowUp" | "ArrowDown") => Date | null;
  /** When false, emptying the input doesn't clear the value: the text reverts on blur/Escape. Default true. */
  clearable?: boolean;
  /**
   * Default input width (`inputProps.inputWidth` wins). Omit for the date-picker default
   * (280px touch / 184px desktop); `null` lets the input size to its content.
   */
  defaultInputWidth?: string | null;
  /** Default placeholder; `inputProps.placeholder` wins. */
  placeholder: string;
  /** Default accessible name of the input; `inputProps["aria-label"]` wins. Default `t("select a date")`. */
  inputLabel?: string;
  /** Accessible name of the popup. Default `t("calendar")`. */
  popupLabel?: string;
  /** Renders the calendar inside the popup. */
  renderCalendar: (calendar: PickerCalendarApi) => ReactNode;

  className?: string;
  disableFlipping?: boolean;
  errorList?: string[];
  errorMessage?: string;
  inputProps?: InputFieldProps;
  /** NDS locale key; defaults to NDSProvider's. */
  locale?: string;
  name?: string;
  required?: boolean;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onInputChange?: (value: string) => void;
}

/**
 * Shared input + popup for the date pickers. Owns the text, strict parsing (through
 * `parseValue`), the keyboard (Enter toggles, Escape reverts/closes, arrows via `stepValue`),
 * open/close and focus rules, and the `DatePickerHandle` ref. The calendar is supplied by
 * the picker via `renderCalendar`.
 */
export const PickerField = forwardRef<DatePickerHandle, PickerFieldProps>(
  (
    {
      selected,
      onChange,
      formatValue,
      parseValue,
      isSelectable,
      stepValue,
      clearable = true,
      defaultInputWidth,
      placeholder: defaultPlaceholder,
      inputLabel,
      popupLabel,
      renderCalendar,
      onInputChange,
      onBlur,
      onFocus,
      errorMessage,
      errorList,
      inputProps,
      disableFlipping,
      className,
      locale,
      name,
      required,
      ...props
    },
    ref,
  ) => {
    const { locale: contextLocale } = useLocale();
    const currentLocale = locale || contextLocale;
    const { i18n } = useTranslation();
    const t = useMemo(() => i18n.getFixedT(currentLocale), [i18n, currentLocale]);
    const componentVariant = useComponentVariant();
    const dateFnsLocale: Locale | undefined = NDS_TO_DATE_FN_LOCALES_MAP[currentLocale];

    const format = (date: Date | null | undefined) => (date && isValid(date) ? formatValue(date, dateFnsLocale) : "");

    const [selectedDate, setSelectedDate] = useState<Date | null>(selected ?? null);
    const [inputValue, setInputValue] = useState(() => format(selected));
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

    // Keep the text in step with the selection, and with format/locale changes. It is keyed on
    // the timestamp too, so a new selection discards stale edits even when the format hides
    // what changed (e.g. stepping a day with a month-only format). Typed text that parses to
    // the selection formats to itself, so this never fights the user's typing.
    const formattedSelection = format(selectedDate);
    const selectedTime = selectedDate && isValid(selectedDate) ? selectedDate.getTime() : null;
    // biome-ignore lint/correctness/useExhaustiveDependencies: keyed on the timestamp, not the Date identity.
    useEffect(() => {
      setInputValue(formattedSelection);
    }, [formattedSelection, selectedTime]);

    // Show the selection's month when the selection changes.
    // biome-ignore lint/correctness/useExhaustiveDependencies: keyed on the timestamp, not the Date identity.
    useEffect(() => {
      if (selectedDate && isValid(selectedDate)) setMonth(selectedDate);
    }, [selectedTime]);

    const revertInput = () => setInputValue(formattedSelection);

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
        if (clearable && selectedDate) changeDate(null);
        return;
      }
      const typed = parseValue(text, dateFnsLocale);
      // Typing a day keeps the selection's time of day, as react-datepicker did.
      const parsed = typed && withTimeOf(typed, selectedDate);
      if (parsed && (!isSelectable || isSelectable(parsed))) {
        if (!selectedDate || parsed.getTime() !== selectedDate.getTime()) changeDate(parsed);
        setMonth(parsed);
      }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      switch (event.key) {
        case "ArrowUp":
        case "ArrowDown": {
          if (!stepValue) break;
          event.preventDefault();
          const next = stepValue(selectedDate, event.key);
          if (next) changeDate(next);
          break;
        }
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

    const handleCalendarSelect = (picked: Date) => {
      const date = withTimeOf(picked, selectedDate);
      // Set the text explicitly: re-picking the selection leaves its timestamp unchanged,
      // so the formatting effect would not replace any half-typed text.
      setInputValue(format(date));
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
      value: controlledValue,
      ...inputFieldProps
    } = {
      ...InputFieldDefaultProps,
      inputWidth:
        defaultInputWidth === undefined
          ? componentVariant === "touch"
            ? "280px"
            : "184px"
          : (defaultInputWidth ?? undefined),
      error: !!(errorMessage || errorList),
      ...inputProps,
    };

    // A ref passed through `inputProps` still receives the input, alongside the picker's own.
    const mergedInputRef = useMergeRefs([setInputRef, inputPropsRef]);

    const spaceProps = getSubset(props, propTypes.space);

    return (
      <Field className={`${className} nds-date-picker`} {...spaceProps}>
        <InputField
          aria-label={inputLabel ?? t("select a date")}
          autoComplete="off"
          iconRight="calendarToday"
          iconRightSize="x2"
          variant={componentVariant}
          name={name}
          {...inputFieldProps}
          // An explicit `inputProps.required` wins; otherwise the picker's own `required`.
          required={inputProps?.required ?? required}
          ref={mergedInputRef}
          // `inputProps.value` lets a consumer control the displayed text (as before).
          value={controlledValue ?? inputValue}
          placeholder={placeholder || defaultPlaceholder}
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
          label={popupLabel ?? t("calendar")}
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
          {renderCalendar({
            selected: selectedDate,
            month,
            onMonthChange: setMonth,
            onSelect: handleCalendarSelect,
            locale: currentLocale,
          })}
        </DatePickerPopover>
        <InlineValidation mt="x1" errorMessage={errorMessage} errorList={errorList} />
      </Field>
    );
  },
);
