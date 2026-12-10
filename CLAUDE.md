# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is `@nulogy/components`, a React component library (design system) for Nulogy applications. It is a single package (not a monorepo), built with TypeScript, styled-components, and styled-system.

## Commands

```bash
# Install dependencies (first time)
pnpm i && pnpm build

# Local development — starts Storybook at localhost:9999
pnpm start

# Build the package
pnpm build

# Run all tests
pnpm test

# Unit tests only (Vitest)
pnpm test:components

# Run a single test file
pnpm test:components -- src/Button/Button.spec.tsx

# Unit tests in watch mode
pnpm test:components:watch

# Type check, lint, and format validation
pnpm check

# Auto-fix lint and format issues
pnpm fix
```

## Architecture

### Stack
- **React** >=16.10.2 <20 (peer range; developed against React 19)
- **styled-components** v6 + **styled-system** for prop-based spacing/layout
- **@nulogy/tokens** — design tokens (colors, spacing, typography, radii, shadows)
- **@nulogy/icons** — Material Icons wrapper
- **@radix-ui** — accessible primitives (Tooltip, NavigationMenu)
- **@floating-ui/react** — positioning (Popper, DropdownMenu)
- **i18next / react-i18next** — internationalization
- **Vitest** — unit tests for pure utilities; Storybook `play()` tests run via Vitest + Playwright
- **Storybook 10** — component documentation and visual testing via Chromatic

### Provider System

All components must be wrapped in `NDSProvider`, which composes:
- `ThemeProvider` (styled-components) with the NDS theme from `@nulogy/tokens`
- `I18nextProvider` for localization
- `ComponentVariantContextProvider` — `"desktop" | "tablet" | "phone"` responsive variant
- `FeatureFlagsContextProvider` — experimental feature opt-in
- `GlobalStylesComposer` — global typography and font defaults

### Component Structure

Each component lives in `src/[ComponentName]/` and typically contains:
```
ComponentName/
├── ComponentName.tsx        # Component implementation
├── ComponentName.story.tsx  # Storybook stories (primary test surface)
└── index.ts                 # Re-exports
```

All public exports go through `src/index.ts`.

### Styling Conventions

Components use `styled-components` with styled-system utilities. Spacing props (`mt`, `mb`, `p`, etc.) use tokens via `space` from styled-system (e.g., `"x1"`, `"x2"`). Variants are declared with `variant()` from `@styled-system/variant`.

### Testing Conventions

Testing is **Storybook-first**. The three layers are:

- **Storybook `play()` functions** — primary home for component interaction tests (clicks, keyboard, focus, visible state changes). Import from `storybook/test`: `expect`, `userEvent`, `waitFor`, `within`. Every interactive component should have at least one story with a `play()` function covering its key behaviour. Note that these stories are tested via Chromatic and must be stable as they are tested for visual regressions (e.g. freeze time, consistent end state).
- **Vitest specs** — reserved strictly for **pure utility functions** (no component rendering). If a test mounts a component, it belongs in a `play()` function instead. Spec files live alongside the utility they test.
- **Chromatic visual snapshots** — every story is snapshotted automatically on CI.

**Selector priority**: Label → Placeholder → Text → Alt → Title → Role → TestID. Avoid class names and IDs.

Test IDs must be preserved across refactors to avoid breaking downstream consuming apps.

## Before Committing

Always run `pnpm check && pnpm test` before creating a commit. The pre-push hook runs `mise run check` (types + lint), so a failing check will block the push; tests are only enforced by CI. Run `pnpm fix` first to auto-correct any lint or formatting issues.

## Releases & Commits

Uses [Conventional Commits](https://www.conventionalcommits.org) with semantic-release for automated versioning.

- `fix:` → patch release
- `feat:` → minor release
- Breaking changes: include `BREAKING CHANGE:` in the **commit body** — using `!` alone (e.g., `feat!:`) is **not** sufficient for semantic-release to detect it.
