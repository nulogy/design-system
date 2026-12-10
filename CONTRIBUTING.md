This is a guide for Nulogy employees who wish to contribute to the Design System.

## Before starting development

Before you begin working on a feature or a new component, ensure that the proposed changes align with the design system's vision by having a discussion with the design system team in [#design-system](slack://channel?team=T024N2KKA&id=CBAFQ4X7X).
Additionally, verify that the new component has already been added to the design system's Figma library before opening a pull request.

## Prerequisites

1. Install [mise](https://mise.jdx.dev/getting-started.html). It installs the pinned Node version from `mise.toml`, enables pnpm through corepack, and exports a GitHub Packages read token from your GitHub CLI login (see below).
2. Install the [GitHub CLI](https://cli.github.com/) and log in with `gh auth login`.
3. `@nulogy/*` dependencies install from GitHub Packages, which requires authentication even for reads — no personal access token needed. You just need the `read:packages` scope on your `gh` login once (if you authenticated `gh` with a bare token rather than the web flow, ensure it carries `read:packages`):

   ```sh
   gh auth refresh -h github.com -s read:packages
   ```

## Getting set up

```sh
git clone git@github.com:nulogy/design-system.git
cd design-system
mise trust && mise install
pnpm install
pnpm build
```

Always use `pnpm` — not npm or yarn.

## Development

| Command                       | What it does                                                         |
| ----------------------------- | -------------------------------------------------------------------- |
| `pnpm start`                  | Watches the build and runs Storybook at [localhost:9999](http://localhost:9999) |
| `pnpm build`                  | Builds the package into `dist/`                                      |
| `pnpm test`                   | Runs all tests (Vitest unit specs + Storybook `play()` tests)        |
| `pnpm test:components`        | Runs the Vitest unit specs only                                      |
| `pnpm test:storybook`         | Runs the Storybook `play()` tests in a headless browser (Playwright) |
| `pnpm check`                  | Type check, lint and format check                                    |
| `pnpm fix`                    | Auto-fixes lint and formatting issues (Biome)                        |

The first time you run the Storybook tests you may need to install the Playwright browser: `pnpm exec playwright install chromium`.

`mise run ci` runs the same build, check and test steps as CI.

### Writing components

Each component lives in `src/[ComponentName]/` with its implementation, a `ComponentName.story.tsx` file, and an `index.ts` re-export. Every public export must also be added to `src/index.ts`.

Components are styled with [styled-components](https://styled-components.com/) and [styled-system](https://styled-system.com/), using theme values from `@nulogy/tokens`. Everything must render inside `NDSProvider`.

### Testing

Testing is Storybook-first: interactions are tested with `play()` functions in stories, Vitest is reserved for pure utility functions, and every story is snapshotted by Chromatic. See [TESTING.md](./TESTING.md) for details.

## Pull requests

1. If you don't already have access to the [Design System Collaborators](https://github.com/orgs/nulogy/teams/design-system-collaborators/members) team on GitHub, request access in [#design-system](slack://channel?team=T024N2KKA&id=CBAFQ4X7X).
2. Do your work on a branch and open a PR against `main` describing the changes you've made and why you've made them. Fill out the PR template.
3. Run `pnpm fix`, `pnpm check` and `pnpm test` before pushing. A pre-push hook runs `mise run check` (type check + lint) and will block the push if it fails.
4. CI runs the build, checks and tests, and Chromatic runs visual regression tests on every story. Review and accept any intended visual changes in Chromatic.

### Commit messages

NDS follows the [Conventional Commits](https://www.conventionalcommits.org) specification. PRs with only one commit should have the appropriate prefix (e.g. `fix:`). PRs with multiple commits should have the prefix in the PR title.

- `fix:` → patch release
- `feat:` → minor release
- `chore:`, `docs:`, `ci:`, `test:`, `refactor:` → no release

**WARNING**: using a `!` after the type (e.g. `feat!:`) is not sufficient for [semantic-release](https://semantic-release.gitbook.io/semantic-release/recipes/release-workflow/maintenance-releases#releasing-a-breaking-change) to detect a breaking change. `BREAKING CHANGE:` needs to be explicitly included in the body of the commit message. Add migration notes for breaking changes to [MIGRATION.md](./MIGRATION.md).

## Releasing

Releases are fully automated. When a PR is merged to `main`, [semantic-release](https://semantic-release.gitbook.io/) determines the next version from the commit messages, updates `CHANGELOG.md`, creates a GitHub release, and publishes `@nulogy/components` to GitHub Packages. Pushes to the `next` and `beta` branches publish prereleases.

## Documentation

- Usage guidelines: [nulogy.design](https://nulogy.design), managed in the [nulogy/nulogy.design](https://github.com/nulogy/nulogy.design) repository.
- Component examples: [Storybook](https://main--5f60c6c285eaad0022dce67f.chromatic.com), deployed by Chromatic from `main`.
- Component-specific notes live in a `README.md` alongside some components (e.g. `src/Navigation/README.md`).

## Resources

- [#design-system](slack://channel?team=T024N2KKA&id=CBAFQ4X7X)
