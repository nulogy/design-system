# @nulogy/components

[![Release](https://img.shields.io/github/actions/workflow/status/nulogy/design-system/release.yml?branch=main&label=release&style=flat-square)](https://github.com/nulogy/design-system/actions/workflows/release.yml)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](https://github.com/nulogy/design-system/blob/main/CONTRIBUTING.md)

> Built with React, components make it easy to create interfaces that conform to the principles of the Nulogy Design System.

## 📦 Installation

### 1. Add the package

`@nulogy/components` is published to [GitHub Packages](https://docs.github.com/en/packages) under the `@nulogy` scope. Point the scope at GitHub Packages in your `.npmrc`:

```
@nulogy:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_NPM_AUTH_TOKEN}
```

GitHub Packages requires authentication even for reads. No personal access token is needed — reuse your GitHub CLI login:

```sh
gh auth refresh -h github.com -s read:packages   # one-time
export GITHUB_NPM_AUTH_TOKEN=$(gh auth token)     # add to your shell profile
```

> **pnpm 12+** ignores environment variables in a project-level `.npmrc` auth line. Drop the `_authToken` line from the project `.npmrc` and pass the token through pnpm's config env var instead (also in your shell profile, after the line above):
>
> ```sh
> export pnpm_config__auth='{"https://npm.pkg.github.com":{"@nulogy":{"authToken":"${GITHUB_NPM_AUTH_TOKEN}"}}}'
> ```

Then add the package and its peer dependencies (React, ReactDOM, styled-components v6 and `@nulogy/icons` v4) with your package manager, e.g.:

```sh
pnpm add @nulogy/components @nulogy/icons styled-components@^6
```

Check that your versions match the `peerDependencies` listed in [package.json](./package.json).

### 2. Add fonts

Add [IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans:300,400,500,600) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Sans) to your application, however you prefer to load assets. An example using Google Fonts is shown below.

```html
<link href="https://fonts.googleapis.com/css?family=IBM+Plex+Sans:300,400,500,600" rel="stylesheet" />
<link href="https://fonts.googleapis.com/css?family=IBM+Plex+Mono" rel="stylesheet" />
```

If your application supports Simplified Chinese, you'll also need to load [Noto Sans SC](https://fonts.google.com/specimen/Noto+Sans+SC).

```html
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500&display=swap" rel="stylesheet" />
```

If your application supports Japanese, you'll also need to load [IBM Plex Sans JP](https://fonts.google.com/specimen/IBM+Plex+Sans+JP).

```html
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@300;400;500;600&display=swap" rel="stylesheet" />
```

Note that loading fonts from Google API is just an example and not the most performant way to load fonts for your application. You'll most likely want to include the font's inside your existing asset pipeline.

### 3. Wrap your application in our theme provider

Wrap your application in the NDSProvider component to access Nulogy's theme values and add typographic defaults.

```jsx
import React from "react";
import { NDSProvider } from "@nulogy/components";

export default function App() {
  return <NDSProvider>// your application</NDSProvider>;
}
```

### 4. Import desired components

```jsx
import { Button } from "@nulogy/components";

const SomeView = () => <Button>Click me</Button>;
```

## ✨ Usage

- See [nulogy.design](http://nulogy.design) for instructions on how best to use each component
- See the [Storybook](https://main--5f60c6c285eaad0022dce67f.chromatic.com) for usage examples

## 🌎 Localization

A `locale` prop can be passed to `<NDSProvider />` to change the language of aria-labels and strings inside our components. See the [Localization Guide](https://nulogy.design/guides/localization) for the full list of supported languages and their codes.

## ⚠️ Testing components

- See the [Testing Guide](https://nulogy.design/guides/testing) for information on how to test NDS components inside of your application.

## 🎨 UI Kit

Designers can use NDS through the design system's Figma library. Ask in [#design-system](slack://channel?team=T024N2KKA&id=CBAFQ4X7X) for access.

## 📚 Documentation

Component documentation and usage guides are published at [nulogy.design](https://nulogy.design) and stored in the [nulogy/nulogy.design](https://github.com/nulogy/nulogy.design) repository. Breaking changes and upgrade steps are listed in [MIGRATION.md](./MIGRATION.md).

## 👋 Work requests

If you encounter a bug, need a new component or new capability of an existing component, or need any other type of support please file a work request in [GitHub Issues](https://github.com/nulogy/design-system/issues). To learn more about how to file a request and what to expect please read [How to file NDS work request](https://github.com/nulogy/design-system/wiki/How-to-file-NDS-work-request).

- [#design-system](slack://channel?team=T024N2KKA&id=CBAFQ4X7X)

## 🙌 Contributing

Please see [CONTRIBUTING.md](./CONTRIBUTING.md) if you work at Nulogy and would like to contribute.

## 💬 Questions

- [#design-system](slack://channel?team=T024N2KKA&id=CBAFQ4X7X)

## 📦 Related Packages

The design-system is a collection of related packages. If you're looking for more packages, see below.

| Package | Description |
| --- | --- |
| [@nulogy/css](https://github.com/nulogy/nds-css)       | CSS components and utility classes for adding new styles to non-React applications |
| [@nulogy/icons](https://github.com/nulogy/nds-icons)   | A selection of Material Icon `svgs` used by Nulogy applications |
| [@nulogy/tokens](https://github.com/nulogy/nds-tokens) | Design language styles (e.g colours, type, spacing, shadows, etc.) |
