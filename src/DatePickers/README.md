# WeekPicker

The WeekPicker is a specialized date picker that allows users to select an entire week at once. It is ideal for use-cases that involves reporting, filtering or scheduling by week periods.

## Basic Usage

```tsx
import { WeekPicker } from "@nulogy/components";

function MyComponent() {
  return <WeekPicker />;
}
```

## Props

| Prop              | Type                                    | Description                                                                | Default                  |
| ----------------- | --------------------------------------- | -------------------------------------------------------------------------- | ------------------------ |
| `selected`        | `Date \| null`                          | The currently selected date (any date within the desired week)             | -                        |
| `onChange`        | `(weekRange: WeekRange) => void`        | Callback when a week is selected, provides complete week range information | -                        |
| `onBlur`          | `(event: FocusEvent<HTMLInputElement>)` | Callback when the input loses focus                                        | -                        |
| `onFocus`         | `(event: FocusEvent<HTMLInputElement>)` | Callback when the input gains focus                                        | -                        |
| `onInputChange`   | `(value: string) => void`               | Callback when the input value changes                                      | -                        |
| `dateFormat`      | `string`                                | Format for displaying the selected date                                    | Locale-specific format   |
| `inputProps`      | `InputFieldProps`                       | Props to pass to the underlying input field                                | -                        |
| `errorMessage`    | `string`                                | Error message to display                                                   | -                        |
| `errorList`       | `string[]`                              | List of error messages to display                                          | -                        |
| `minDate`         | `Date`                                  | Minimum selectable date                                                    | -                        |
| `maxDate`         | `Date`                                  | Maximum selectable date                                                    | -                        |
| `locale`          | `string`                                | Locale for date formatting and translations                                | From NDSProvider context |
| `disableFlipping` | `boolean`                               | Prevents the calendar from flipping when near viewport edges               | `false`                  |

## Types

### WeekRange

The `onChange` callback provides an object of type `WeekRange` with the following properties:

| Property     | Type     | Description                                 |
| ------------ | -------- | ------------------------------------------- |
| `startDate`  | `Date`   | The first day of the selected week (Monday) |
| `endDate`    | `Date`   | The last day of the selected week (Sunday)  |
| `weekNumber` | `number` | The ISO week number of the selected week    |
| `year`       | `number` | The year of the selected week               |

## Ref

The ref is a small imperative handle, `DatePickerHandle` (shared with `DatePicker`):

| Method          | Description                  |
| --------------- | ---------------------------- |
| `focus()`       | Moves focus to the input     |
| `setOpen(open)` | Opens or closes the calendar |

## Accessibility

- Focus stays in the input, which owns the keyboard:
  - ArrowUp moves to the previous week, ArrowDown to the next (within min/max)
  - Enter opens and closes the calendar
  - Escape closes the calendar, or restores the selected week's text if it is already closed
- The calendar opens on focus or click and is a non-modal dialog (`aria-haspopup`, `aria-expanded`, `aria-controls` on the input). Its days and week numbers are clickable with the mouse but stay out of the tab order.

## Typing a week

- Typed text is parsed strictly against `dateFormat`: it must be the complete text, exactly as it would be displayed (for example `W03 - Jan 15, 2025`), and the week number must match the date. Anything else is ignored and the text reverts to the selected week when the input loses focus.
- Emptying the input does not clear the selection; the text reverts on blur and `onChange` is not called.

## Technical Considerations

- Weeks always start on Monday, and the calendar shows ISO week numbers
- Clicking a day selects its whole week; clicking a week number selects that week
- If a min or a max day falls in the middle of the week, that week will not be selectable.
- The component is fully controlled through the `selected` prop
- Internationalization support through the NDSProvider's locale context

## Best Practices

1. Provide clear `labelText` that describes what the week selection is for

## Advanced Usage

```tsx
export const AdvancedUsage = () => {
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [hasError, setHasError] = useState(false);

  const handleWeekChange = (weekRange) => {
    setSelectedWeek(weekRange);
    setHasError(false);

    // Format for display: "Week 12, 2023 (Mar 20 - Mar 26)"
    setInputValue(
      `Week ${weekRange.weekNumber}, ${weekRange.year} (${format(weekRange.startDate, "MM/dd/yyyy")} - ${format(
        weekRange.endDate,
        "MM/dd/yyyy"
      )})`
    );
  };

  const handleInputChange = (value) => {
    setInputValue(value);
    // Custom validation could be implemented here
  };

  return (
    <WeekPicker
      selected={selectedWeek?.startDate}
      onChange={handleWeekChange}
      onInputChange={handleInputChange}
      minDate={new Date(2023, 0, 1)}
      maxDate={new Date()}
      errorMessage={hasError ? "Please select a valid week" : undefined}
      inputProps={{
        value: inputValue,
        inputWidth: "560px",
        placeholder: "Select a week",
        labelText: "Reporting Week",
        requirementText: "(Required)",
        helpText: "Select the week for your weekly report submission",
      }}
    />
  );
};
```

# MonthPicker

The MonthPicker is a specialized date picker that allows users to select an entire month at once. It is ideal for use-cases that involve monthly reporting, filtering data by month, or scheduling activities on a monthly basis.

## Basic Usage

```tsx
import { MonthPicker } from "@nulogy/components";

function MyComponent() {
  return <MonthPicker />;
}
```

## Props

| Prop              | Type                                    | Description                                                     | Default                   |
| ----------------- | --------------------------------------- | --------------------------------------------------------------- | ------------------------- |
| `selected`        | `Date \| null`                          | The currently selected date (any date within the desired month) | -                         |
| `onChange`        | `(date: Date) => void`                  | Callback when a month is selected, provides the selected date   | -                         |
| `onBlur`          | `(event: FocusEvent<HTMLInputElement>)` | Callback when the input loses focus                             | -                         |
| `onFocus`         | `(event: FocusEvent<HTMLInputElement>)` | Callback when the input gains focus                             | -                         |
| `onInputChange`   | `(value: string) => void`               | Callback when the input value changes                           | -                         |
| `dateFormat`      | `string`                                | Format for displaying the selected date                         | `"yyyy-MMM"`              |
| `inputProps`      | `InputFieldProps`                       | Props to pass to the underlying input field                     | -                         |
| `errorMessage`    | `string`                                | Error message to display                                        | -                         |
| `errorList`       | `string[]`                              | List of error messages to display                               | -                         |
| `minDate`         | `Date`                                  | Minimum selectable date                                         | -                         |
| `maxDate`         | `Date`                                  | Maximum selectable date                                         | -                         |
| `locale`          | `string`                                | Locale for date formatting and translations                     | NDSProvider context value |
| `disableFlipping` | `boolean`                               | Prevents the calendar from flipping when near viewport edges    | -                         |

## Accessibility

- Enter key toggles the calendar dropdown
- Maintains focus management for keyboard users
- Year navigation with left/right arrow buttons in the header

## Technical Considerations

- The component is fully controlled through the `selected` prop

## Best Practices

1. Provide clear `labelText` that describes what the month selection is for
2. Consider using a custom date format that makes sense for your use case

## Advanced Usage

```tsx
export const AdvancedUsage = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [hasError, setHasError] = useState(false);

  const handleMonthChange = (date) => {
    setSelectedDate(date);
    setHasError(false);

    // Format for display: "January 2023"
    setInputValue(format(date, "MMMM yyyy"));
  };

  const handleInputChange = (value) => {
    setInputValue(value);
    // Custom validation could be implemented here
  };

  return (
    <MonthPicker
      selected={selectedDate}
      onChange={handleMonthChange}
      onInputChange={handleInputChange}
      minDate={new Date(2023, 0, 1)}
      maxDate={new Date()}
      errorMessage={hasError ? "Please select a valid month" : undefined}
      inputProps={{
        value: inputValue,
        inputWidth: "300px",
        placeholder: "Select a month",
        labelText: "Reporting Month",
        requirementText: "(Required)",
        helpText: "Select the month for your monthly report submission",
      }}
    />
  );
};
```
