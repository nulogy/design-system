# Testing

Testing in NDS is Storybook-first. There are three layers:

| Layer                       | Tool                                  | What it covers                                                     |
| --------------------------- | ------------------------------------- | ------------------------------------------------------------------ |
| Interaction tests           | Storybook `play()` functions          | Clicks, keyboard, focus, and visible state changes in components   |
| Unit tests                  | Vitest                                | Pure utility functions only — no component rendering               |
| Visual regression tests     | Chromatic                             | A snapshot of every story, on every PR                             |

Run them with:

- `pnpm test` — everything
- `pnpm test:storybook` — `play()` tests, run in headless Chromium via Playwright
- `pnpm test:components` — Vitest unit specs

## Component API testing

All parts of the component API should be tested. If a prop only results in a visual change it may be covered by visual tests alone. If there are behavioural differences, cover them with a `play()` function.

### Interaction tests (`play()` functions)

Every interactive component should have at least one story with a `play()` function covering its key behaviour, such as event handlers being called with the correct arguments. Import test utilities from `storybook/test`:

```tsx
import { expect, fn, userEvent, within } from "storybook/test";

export const Clickable = {
  args: { onClick: fn() },
  render: (args) => <Button {...args}>Save</Button>,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Save"));
    await expect(args.onClick).toHaveBeenCalled();
  },
};
```

These stories are also snapshotted by Chromatic, so they must end in a stable, deterministic state (e.g. freeze time, wait for animations to settle).

### Visual tests

Chromatic snapshots every story. Include as many visual variations of the component in its stories as are useful.
Some stories are useful for testing but not as component documentation, for example a component with exceptionally long text. Stories just for testing can be added to the `src/VisualTests` folder.

### Unit tests

Vitest specs are reserved for **pure utility functions**. If a test needs to mount a component, it belongs in a `play()` function instead.

Any complex logic a component relies on should be extracted into a function so it can be tested with a variety of arguments. Spec files live alongside the utility they test (e.g. `src/utils/foo.ts` → `src/utils/foo.spec.ts`).

## Selector priority

There are lots of ways to interact with an element in the DOM, but not all are as resilient to change as others. We try to write our selectors in a way that resembles how a user interacts with components or pages. Our users don't care about the class names we use, so neither should our tests.

In light of this, we try to use selectors based on the following priority, as recommended by [Testing Library](https://testing-library.com/docs/queries/about#priority):

- Label
- Placeholder
- Text contents
- Alt text
- Title
- Display value
- Role
- Test ID

And we avoid using:

- Class names
- IDs
- Most HTML tags

Test IDs are added when other options are hard to use.
Test IDs must be maintained while refactoring to avoid breaking tests in consuming applications.
