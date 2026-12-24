import { format } from "date-fns";
import { useState } from "react";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import { Text } from "../../Type";
import WeekPicker from "../WeekPicker";
export default {
  title: "Components/DatePickers/WeekPicker",
};

// The calendar renders in a portal on document.body, so it is queried via `screen`.
const calendar = () => screen.queryByTestId("date-picker-calendar");
const findCalendar = () => screen.findByTestId("date-picker-calendar");
const SELECTED_WEEK = ".nds-calendar__selected-week";
/** The days of the calendar row that contains `dayName` (a day button's accessible name). */
const weekRowOf = (dayName: RegExp) => within(screen.getByRole("button", { name: dayName }).closest("tr"));

export const Default = {
  // Fixed `selected` date so the play opens the calendar to a deterministic month.
  // Without it `openToDate` is undefined and the calendar defaults to `new Date()`,
  // so the open-calendar snapshot would drift every month.
  render: () => <WeekPicker inputProps={{ labelText: "Expiry Date" }} selected={new Date(2025, 0, 15)} />,
  name: "Default",
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step("can open a calendar on click", async () => {
      expect(calendar()).toBeNull();
      await userEvent.click(canvas.getByLabelText("select a date"));
      await findCalendar();
    });
    await step("shows ISO week numbers in the calendar", async () => {
      const weekNumbers = within(calendar()).getAllByRole("rowheader");
      await expect(weekNumbers).toHaveLength(6);
      await expect(weekNumbers.map((cell) => cell.textContent)).toEqual(["1", "2", "3", "4", "5", "6"]);
    });
    await step("highlights the whole selected week", async () => {
      await expect(weekRowOf(/January 15th, 2025/).getAllByRole("gridcell")).toHaveLength(7);
      await expect(calendar().querySelectorAll(SELECTED_WEEK)).toHaveLength(7);
    });
    await step("renders the calendar with NDS styles applied", async () => {
      // Regression guard: the calendar portals to document.body, outside NDSProvider's
      // font wrapper, so it must declare the NDS font itself.
      await expect(getComputedStyle(calendar()).fontFamily).toContain("IBM Plex Sans");
    });
  },
};

export const WithError = () => (
  <WeekPicker inputProps={{ labelText: "Week Selection" }} errorMessage="Please select a valid week" />
);

export const WithMinMaxDates = {
  render: () => (
    <>
      <Text mb="x2">If a min or a max day falls in the middle of the week, no day in the week will be selectable.</Text>
      <WeekPicker
        inputProps={{ labelText: "Select Week" }}
        minDate={new Date("01/15/2025")}
        maxDate={new Date("01/29/2025")}
      />
    </>
  ),
  name: "with min max dates",
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step("disables dates outside min/max range", async () => {
      await userEvent.click(canvas.getByLabelText("select a date"));
      const popup = await findCalendar();
      await expect(
        within(popup)
          .getAllByRole("button")
          .some((button) => button.hasAttribute("disabled")),
      ).toBe(true);
    });
  },
};

export const WithCustomDateFormat = () => (
  <WeekPicker inputProps={{ labelText: "Week", inputWidth: "320px" }} dateFormat="'Week starting' dd/MM/yyyy" />
);

export const WithPreselectedDate = () => (
  <WeekPicker inputProps={{ labelText: "Selected Week" }} selected={new Date("01/21/2025")} />
);

export const WithCustomLocale = {
  // Fixed `selected` date so the opened calendar shows a deterministic month
  // rather than drifting with `new Date()` (the play leaves the calendar open).
  render: () => <WeekPicker inputProps={{ labelText: "Semaine" }} locale="fr_FR" selected={new Date(2025, 0, 15)} />,
  name: "with custom locale",
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step("displays weekdays in French", async () => {
      await userEvent.click(canvas.getByLabelText("select a date"));
      const popup = await findCalendar();
      // The weekday header row is aria-hidden, so query its text directly. Weeks start on Monday.
      const dayNames = popup.querySelectorAll(".rdp-weekday");
      await expect(dayNames[0].textContent).toContain("lu");
      // The popup's accessible name is translated too.
      await expect(screen.getByRole("dialog", { name: "Calendrier" })).toBe(popup);
    });
  },
};

export const Disabled = {
  render: () => (
    <WeekPicker
      inputProps={{
        labelText: "Week Selection",
        disabled: true,
      }}
    />
  ),
  name: "disabled",
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step("has a disabled input", async () => {
      await expect(canvas.getByLabelText("select a date")).toBeDisabled();
    });
    await step("cannot open the calendar when disabled", async () => {
      await userEvent.click(canvas.getByLabelText("select a date"), {
        pointerEventsCheck: 0,
      });
      expect(calendar()).toBeNull();
    });
  },
};

export const PickingADay = {
  args: { onChange: fn() },
  render: (args) => (
    <WeekPicker inputProps={{ labelText: "Week" }} selected={new Date(2025, 0, 15)} onChange={args.onChange} />
  ),
  name: "picking a day selects its week",
  play: async ({ args, canvasElement, step }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("select a date");
    await step("clicking a day selects its Monday-Sunday week", async () => {
      await userEvent.click(input);
      await findCalendar();
      await userEvent.click(screen.getByRole("button", { name: /January 23rd, 2025/ }));
      await waitFor(() => expect(calendar()).not.toBeInTheDocument());
      await expect(args.onChange).toHaveBeenLastCalledWith({
        startDate: new Date(2025, 0, 20),
        endDate: new Date(2025, 0, 26, 23, 59, 59, 999),
        weekNumber: 4,
        year: 2025,
      });
      await expect(input).toHaveValue("W04 - Jan 23, 2025");
    });
    await step("the new week is highlighted when reopened", async () => {
      await userEvent.keyboard("{Enter}");
      await findCalendar();
      for (const cell of weekRowOf(/January 23rd, 2025/).getAllByRole("gridcell")) {
        await expect(cell).toHaveClass("nds-calendar__selected-week");
      }
    });
    await step("clicking a week number selects that week", async () => {
      const weekNumber = within(calendar())
        .getAllByRole("rowheader")
        .find((cell) => cell.textContent === "2");
      await userEvent.click(weekNumber);
      await waitFor(() => expect(calendar()).not.toBeInTheDocument());
      await expect(input).toHaveValue("W02 - Jan 6, 2025");
    });
  },
};

export const KeyboardAndTyping = {
  args: { onChange: fn(), onInputChange: fn() },
  render: (args) => (
    <WeekPicker
      inputProps={{ labelText: "Week" }}
      selected={new Date(2025, 0, 15)}
      onChange={args.onChange}
      onInputChange={args.onInputChange}
    />
  ),
  name: "keyboard and typing",
  play: async ({ args, canvasElement, step }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("select a date");
    await step("Enter toggles the calendar", async () => {
      await userEvent.click(input);
      await findCalendar();
      await userEvent.keyboard("{Enter}");
      await waitFor(() => expect(calendar()).not.toBeInTheDocument());
      await userEvent.keyboard("{Enter}");
      await findCalendar();
    });
    await step("Escape closes the calendar and reverts invalid text", async () => {
      await userEvent.type(input, "xyz");
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(calendar()).not.toBeInTheDocument());
      await expect(input).toHaveValue("W03 - Jan 15, 2025");
    });
    await step("ArrowUp goes a week earlier, ArrowDown a week later", async () => {
      await userEvent.keyboard("{ArrowUp}");
      await expect(input).toHaveValue("W02 - Jan 8, 2025");
      await userEvent.keyboard("{ArrowDown}{ArrowDown}");
      await expect(input).toHaveValue("W04 - Jan 22, 2025");
    });
    await step("typing a complete week selects it; partial text does not", async () => {
      await userEvent.clear(input);
      await userEvent.type(input, "W06 - Feb 5, 202");
      await expect(args.onInputChange).toHaveBeenLastCalledWith("W06 - Feb 5, 202");
      await expect(args.onChange).not.toHaveBeenCalledWith(expect.objectContaining({ weekNumber: 6 }));
      await userEvent.type(input, "5");
      await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ weekNumber: 6, year: 2025 }));
    });
    await step("a week number that doesn't match the date is rejected", async () => {
      await userEvent.clear(input);
      await userEvent.type(input, "W09 - Feb 5, 2025");
      await userEvent.tab();
      await expect(input).toHaveValue("W06 - Feb 5, 2025");
    });
    await step("emptying the input doesn't clear the week", async () => {
      const calls = args.onChange.mock.calls.length;
      await userEvent.clear(input);
      await userEvent.tab();
      await expect(input).toHaveValue("W06 - Feb 5, 2025");
      await expect(args.onChange).toHaveBeenCalledTimes(calls);
    });
  },
};

export const MinMaxRounding = {
  render: () => (
    <WeekPicker
      inputProps={{ labelText: "Week" }}
      selected={new Date(2025, 0, 22)}
      // Wednesdays: the partial weeks they fall in are not selectable.
      minDate={new Date(2025, 0, 15)}
      maxDate={new Date(2025, 0, 29)}
    />
  ),
  name: "min and max round to whole weeks",
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("select a date");
    await step("only whole weeks inside min/max are enabled", async () => {
      await userEvent.click(input);
      const popup = within(await findCalendar());
      await expect(popup.getByRole("button", { name: /January 19th, 2025/ })).toBeDisabled();
      await expect(popup.getByRole("button", { name: /January 20th, 2025/ })).toBeEnabled();
      await expect(popup.getByRole("button", { name: /January 26th, 2025/ })).toBeEnabled();
      await expect(popup.getByRole("button", { name: /January 27th, 2025/ })).toBeDisabled();
    });
    await step("arrow keys stop at the rounded bounds", async () => {
      await userEvent.keyboard("{ArrowUp}");
      await expect(input).toHaveValue("W04 - Jan 22, 2025");
      await userEvent.keyboard("{ArrowDown}");
      await expect(input).toHaveValue("W04 - Jan 22, 2025");
    });
    await step("typed dates in a partial week are ignored", async () => {
      await userEvent.clear(input);
      await userEvent.type(input, "W03 - Jan 16, 2025");
      await userEvent.tab();
      await expect(input).toHaveValue("W04 - Jan 22, 2025");
    });
  },
};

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
        "MM/dd/yyyy",
      )})`,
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
