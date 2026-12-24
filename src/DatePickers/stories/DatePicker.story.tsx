import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { action } from "storybook/actions";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { Button, NDSProvider } from "../..";
import { DatePicker, type DatePickerHandle } from "../index";

const selectedDateExamples = [
  new Date("2019-01-01T05:00:00.000Z"),
  new Date("2019-02-05T05:00:00.000Z"),
  new Date("2019-03-07T05:00:00.000Z"),
];

export default {
  title: "Components/DatePickers/DatePicker",
  component: DatePicker,
} satisfies Meta<typeof DatePicker>;

type Story = StoryObj<typeof DatePicker>;

// The calendar renders in a portal on document.body, so it is queried via `screen`.
const calendar = () => screen.queryByTestId("date-picker-calendar");
const findCalendar = () => screen.findByTestId("date-picker-calendar");

export const Default: Story = {
  args: {
    selected: selectedDateExamples[0],
    onChange: action("date changed"),
    onFocus: action("date selector focused"),
    onBlur: action("date selector blurred"),
    onInputChange: action("input changed"),
    inputProps: { labelText: "Expiry Date" },
  },
  argTypes: {
    selected: {
      control: { type: "select" },
      options: selectedDateExamples,
    },
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step("has the correct date selected by default", async () => {
      await expect(canvas.getByLabelText("select a date")).toHaveValue("2019-Jan-01");
    });
    await step("can open a calendar on click", async () => {
      expect(calendar()).toBeNull();
      await userEvent.click(canvas.getByLabelText("select a date"));
      await findCalendar();
    });
    await step("closes the calendar after selecting a date", async () => {
      await userEvent.click(screen.getByRole("button", { name: /January 2nd, 2019/ }));
      await waitFor(() => expect(calendar()).not.toBeInTheDocument());
      await expect(canvas.getByLabelText("select a date")).toHaveValue("2019-Jan-02");
      await expect(canvas.getByLabelText("select a date")).toHaveFocus();
    });
    await step("re-picking the selected day restores half-typed text", async () => {
      const input = canvas.getByLabelText("select a date");
      await userEvent.click(input);
      await findCalendar();
      await userEvent.type(input, "x");
      await userEvent.click(screen.getByRole("button", { name: /January 2nd, 2019/ }));
      await waitFor(() => expect(calendar()).not.toBeInTheDocument());
      await expect(input).toHaveValue("2019-Jan-02");
    });
  },
};

// Opens the calendar and leaves it open so Chromatic captures the open popper.
// The `Default` story closes the calendar (it selects a date), so no snapshot
// ever covered the open calendar — which is how a font regression in the
// portaled calendar (see DatePickers/shared/styles.ts) slipped through.
export const OpenCalendar: Story = {
  args: {
    selected: selectedDateExamples[0],
    inputProps: { labelText: "Expiry Date" },
  },
  parameters: {
    // Give the portaled popper a beat to position before Chromatic snapshots.
    chromatic: { delay: 300 },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByLabelText("select a date"));
    const popover = await findCalendar();
    // Regression guard: the calendar renders in a portal on document.body, outside
    // NDSProvider's font wrapper, so it must declare the NDS font itself. Without it
    // the calendar falls back to the browser default (serif).
    await expect(getComputedStyle(popover).fontFamily).toContain("IBM Plex Sans");
    await expect(getComputedStyle(within(popover).getAllByRole("button")[0]).fontFamily).toContain("IBM Plex Sans");
  },
};

// Regression guard: the calendar always renders six week rows, so its height
// (and the month buttons when it opens above the input) stays put between months.
export const FixedHeightCalendar: Story = {
  args: {
    // February 2026 needs only four rows.
    selected: new Date(2026, 1, 15),
    inputProps: { labelText: "Expiry Date" },
  },
  parameters: {
    chromatic: { delay: 300 },
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // The weekday header row is aria-hidden, so every accessible row is a week.
    const weekCount = () => within(calendar()).getAllByRole("row").length;

    await userEvent.click(canvas.getByLabelText("select a date"));
    await findCalendar();

    await step("renders six rows for a four-row month", async () => {
      await expect(weekCount()).toBe(6);
    });
    await step("keeps six rows after moving to a six-row month", async () => {
      await userEvent.click(within(document.body).getByLabelText("Go to next month"));
      await userEvent.click(within(document.body).getByLabelText("Go to next month"));
      await userEvent.click(within(document.body).getByLabelText("Go to next month"));
      await waitFor(() => expect(document.body).toHaveTextContent("May 2026"));
      await expect(weekCount()).toBe(6);
    });
  },
};

export const WithCustomDateFormat: Story = {
  args: {
    selected: selectedDateExamples[0],
    dateFormat: "MMMM d, yyyy",
    onChange: action("date changed"),
    onFocus: action("date selector focused"),
    onBlur: action("date selector blurred"),
    onInputChange: action("input changed"),
    inputProps: { labelText: "Expiry Date" },
  },
  argTypes: {
    selected: {
      control: { type: "select" },
      options: selectedDateExamples,
    },
  },
};

export const WithCustomPlaceholder = () => (
  <DatePicker
    dateFormat="MMMM d, yyyy"
    onFocus={action("date selector focused")}
    onBlur={action("date selector blurred")}
    onChange={action("date changed")}
    onInputChange={action("input changed")}
    inputProps={{ labelText: "Expiry Date", placeholder: "Month day, year" }}
  />
);

export const WithErrorState = () => (
  <DatePicker
    dateFormat="MMMM d, yyyy"
    onFocus={action("date selector focused")}
    onBlur={action("date selector blurred")}
    onChange={action("date changed")}
    onInputChange={action("input changed")}
    inputProps={{ labelText: "Expiry Date" }}
    errorMessage="The date is invalid"
  />
);

export const WithMinAndMaxDate = {
  render: () => (
    <DatePicker
      selected={new Date("2019-01-05T05:00:00.000Z")}
      minDate={new Date("2019-01-03T05:00:00.000Z")}
      maxDate={new Date("2019-01-10T05:00:00.000Z")}
      onFocus={action("date selector focused")}
      onBlur={action("date selector blurred")}
      onChange={action("date changed")}
      onInputChange={action("input changed")}
      inputProps={{ labelText: "Expiry Date" }}
    />
  ),
  name: "with min and max date",
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step("has the correct date selected", async () => {
      await expect(canvas.getByLabelText("select a date")).toHaveValue("2019-Jan-05");
    });
    await step("cannot navigate past the max date with arrow keys", async () => {
      const input = canvas.getByLabelText("select a date");
      await userEvent.click(input);
      for (let i = 0; i < 6; i++) {
        await userEvent.keyboard("{ArrowUp}");
      }
      await expect(input).toHaveValue("2019-Jan-10");
    });
    await step("cannot navigate past the min date with arrow keys", async () => {
      const input = canvas.getByLabelText("select a date");
      for (let i = 0; i < 10; i++) {
        await userEvent.keyboard("{ArrowDown}");
      }
      await expect(input).toHaveValue("2019-Jan-03");
    });
    await step("disables days outside min and max in the calendar", async () => {
      const popover = within(await findCalendar());
      await expect(popover.getByRole("button", { name: /January 2nd, 2019/ })).toBeDisabled();
      await expect(popover.getByRole("button", { name: /January 11th, 2019/ })).toBeDisabled();
      await expect(popover.getByRole("button", { name: /January 3rd, 2019/ })).toBeEnabled();
      await expect(popover.getByRole("button", { name: /January 10th, 2019/ })).toBeEnabled();
      await expect(popover.getByLabelText("Go to previous month")).toBeDisabled();
      await expect(popover.getByLabelText("Go to next month")).toBeDisabled();
    });
    await step("ignores typed dates outside min and max", async () => {
      const input = canvas.getByLabelText("select a date");
      await userEvent.clear(input);
      await userEvent.type(input, "2019-Jan-20");
      await expect(input).toHaveValue("2019-Jan-20");
      await userEvent.tab();
      await expect(input).toHaveValue("");
    });
  },
};

export const DisableFlipping: Story = {
  args: {
    selected: selectedDateExamples[0],
    onBlur: action("date selector blurred"),
    onFocus: action("date selector focused"),
    onChange: action("date changed"),
    onInputChange: action("input changed"),
    inputProps: { labelText: "Expiry Date" },
    disableFlipping: true,
  },
  argTypes: {
    selected: {
      control: { type: "select" },
      options: selectedDateExamples,
    },
    disableFlipping: {
      control: { type: "boolean" },
    },
  },
};

export const TypingADate: Story = {
  args: {
    selected: selectedDateExamples[0],
    onChange: fn(),
    onInputChange: fn(),
    onBlur: fn(),
    inputProps: { labelText: "Expiry Date", onChange: fn(), onBlur: fn() },
  },
  play: async ({ args, canvasElement, step }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("select a date");
    await step("partial text does not change the date", async () => {
      await userEvent.clear(input);
      await userEvent.type(input, "2019-Mar-1");
      await expect(args.onInputChange).toHaveBeenLastCalledWith("2019-Mar-1");
      await expect(args.onChange).toHaveBeenLastCalledWith(null);
    });
    await step("a complete date selects it and moves the calendar", async () => {
      await userEvent.type(input, "5");
      await expect(args.onChange).toHaveBeenLastCalledWith(new Date(2019, 2, 15));
      await expect(screen.getByText("March 2019")).toBeInTheDocument();
      await expect(screen.getByRole("button", { name: /March 15th, 2019, selected/ })).toBeInTheDocument();
    });
    await step("clearing the input calls onChange with null", async () => {
      await userEvent.clear(input);
      await expect(args.onChange).toHaveBeenLastCalledWith(null);
      await expect(input).toHaveValue("");
    });
    await step("invalid text reverts when the input loses focus", async () => {
      await userEvent.type(input, "2019-Apr-30");
      await userEvent.type(input, "{Backspace}");
      await expect(input).toHaveValue("2019-Apr-3");
      await userEvent.tab();
      await expect(input).toHaveValue("2019-Apr-30");
      await expect(calendar()).not.toBeInTheDocument();
    });
    await step("inputProps handlers run alongside the picker's own", async () => {
      await expect(args.inputProps?.onChange).toHaveBeenCalled();
      await expect(args.inputProps?.onBlur).toHaveBeenCalledTimes(1);
      await expect(args.onBlur).toHaveBeenCalledTimes(1);
    });
  },
};

export const KeyboardToggleAndDismiss: Story = {
  args: {
    selected: selectedDateExamples[0],
    inputProps: { labelText: "Expiry Date" },
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("select a date");
    await step("focusing the input opens the calendar", async () => {
      await userEvent.tab();
      await expect(input).toHaveFocus();
      await findCalendar();
    });
    await step("the input announces and controls the calendar popup", async () => {
      const popup = screen.getByRole("dialog", { name: "Calendar" });
      await expect(input).toHaveAttribute("aria-haspopup", "dialog");
      await expect(input).toHaveAttribute("aria-expanded", "true");
      await expect(input).toHaveAttribute("aria-controls", popup.id);
    });
    await step("Enter toggles the calendar", async () => {
      await userEvent.keyboard("{Enter}");
      await waitFor(() => expect(calendar()).not.toBeInTheDocument());
      await userEvent.keyboard("{Enter}");
      await findCalendar();
    });
    await step("Escape dismisses the calendar, keeps focus and reverts invalid text", async () => {
      await userEvent.type(input, "xyz");
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(calendar()).not.toBeInTheDocument());
      await expect(input).toHaveFocus();
      await expect(input).toHaveValue("2019-Jan-01");
    });
    await step("the calendar is not in the tab order", async () => {
      await userEvent.keyboard("{Enter}");
      await findCalendar();
      for (const button of within(calendar()).getAllByRole("button")) {
        await expect(button).toHaveAttribute("tabindex", "-1");
      }
    });
    await step("Escape reverts invalid text while the calendar is closed", async () => {
      await userEvent.keyboard("{Enter}");
      await waitFor(() => expect(calendar()).not.toBeInTheDocument());
      await userEvent.type(input, "xyz");
      await userEvent.keyboard("{Escape}");
      await expect(input).toHaveValue("2019-Jan-01");
      await expect(calendar()).not.toBeInTheDocument();
    });
    await step("clicking outside dismisses the calendar", async () => {
      await userEvent.keyboard("{Enter}");
      await findCalendar();
      await userEvent.click(document.body);
      await waitFor(() => expect(calendar()).not.toBeInTheDocument());
    });
  },
};

export const TouchVariant = {
  render: () => (
    <NDSProvider variant="touch">
      <DatePicker selected={new Date(2019, 0, 1)} inputProps={{ labelText: "Expiry Date" }} />
    </NDSProvider>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText("select a date");
    await expect(input.getBoundingClientRect().width).toBe(280);
  },
};

// `inputProps.value` controls the displayed text (as with react-datepicker), e.g. to show a
// custom summary of the selection.
export const ControlledInputValue = {
  render: () => (
    <DatePicker selected={new Date(2019, 0, 1)} inputProps={{ labelText: "Expiry Date", value: "New Year's Day" }} />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("select a date")).toHaveValue("New Year's Day");
  },
};

// A new selection replaces stale typed text even when the format hides what changed.
export const CoarseFormatResync: Story = {
  args: { selected: new Date(2019, 0, 15), dateFormat: "yyyy-MM", inputProps: { labelText: "Expiry Date" } },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText("select a date");
    await userEvent.type(input, "x");
    await expect(input).toHaveValue("2019-01x");
    await userEvent.keyboard("{ArrowUp}");
    await expect(input).toHaveValue("2019-01");
  },
};

const FormIntegrationExample = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <form aria-label="Delivery form">
      <DatePicker name="deliveryDate" required inputProps={{ labelText: "Delivery Date", ref: inputRef }} />
      <Button type="button" onClick={() => inputRef.current?.focus()}>
        Focus via inputProps ref
      </Button>
    </form>
  );
};

// `name`, `required` and a ref passed through `inputProps` all reach the native input.
export const FormIntegration = {
  render: () => <FormIntegrationExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("select a date");
    await expect(input).toBeRequired();
    await expect(input).toHaveAttribute("name", "deliveryDate");
    await expect(canvas.getByRole("form", { name: "Delivery form" })).not.toBeValid();
    await userEvent.click(canvas.getByRole("button", { name: "Focus via inputProps ref" }));
    await expect(input).toHaveFocus();
    await userEvent.keyboard("{Escape}");
  },
};

const UsingRefExample = () => {
  const ref = useRef<DatePickerHandle>(null);

  return (
    <>
      <DatePicker
        dateFormat="MMMM d, yyyy"
        selected={new Date(2019, 0, 1)}
        onChange={action("date changed")}
        onFocus={action("date selector focused")}
        onBlur={action("date selector blurred")}
        onInputChange={action("input changed")}
        inputProps={{ labelText: "Expiry Date" }}
        ref={ref}
      />
      <Button onClick={() => ref.current?.focus()}>Focus the Toggle</Button>
      <Button ml="x1" onClick={() => ref.current?.setOpen(true)}>
        Open the calendar
      </Button>
    </>
  );
};

export const UsingRefToControlFocus = {
  render: () => <UsingRefExample />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step("setOpen(true) opens the calendar", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Open the calendar" }));
      await findCalendar();
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(calendar()).not.toBeInTheDocument());
    });
    await step("focus() focuses the input", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Focus the Toggle" }));
      await expect(canvas.getByLabelText("select a date")).toHaveFocus();
    });
  },
};
