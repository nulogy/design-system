import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { esmExternalRequirePlugin } from "vite";
import { defineConfig } from "vitest/config";

const PEER_DEPENDENCIES = {
  react: "React",
  "styled-components": "styled",
  "@nulogy/icons": "icons",
};

const GLOBALS = {
  ...PEER_DEPENDENCIES,
  "deep-equal": "deepEqual",
  "create-react-context": "createReactContext",
  warning: "warning",
  exenv: "exenv",
  classnames: "t",
  "html-parse-stringify2": "HTML",
  "react-fast-compare": "isEqual",
  "path-to-regexp": "pathToRegexp",
  "react-is": "reactIs",
  "react-dom": "reactDom",
  "react/jsx-runtime": "React",
  "react/jsx-dev-runtime": "React",
};

const externals = Object.keys(GLOBALS);

export default defineConfig({
  plugins: [react()],
  define: {
    ENV: JSON.stringify(process.env.NODE_ENV || "development"),
  },
  resolve: {
    extensions: [".js", ".jsx", ".ts", ".tsx", ".mjs"],
    alias: [
      // Vite's placeholder for a missing optional peer throws as soon as it is imported, and
      // preserveModules emits it as a module that every datepicker import loads. Use a stub instead.
      { find: /^date-fns-tz$/, replacement: resolve(import.meta.dirname, "scripts/stubs/date-fns-tz.cjs") },
    ],
  },
  build: {
    emptyOutDir: false,
    rolldownOptions: {
      input: resolve(import.meta.dirname, "src/index.ts"),
      plugins: [
        // Externalizes peer dependencies (and react/jsx-runtime, so any dependency using automatic
        // JSX gets the consumer's React). Unlike `external`, this also rewrites a bundled CommonJS
        // dependency's require() of an external into an import; otherwise Rolldown emits a runtime
        // `__require` that throws in ESM consumers (browsers, Vitest). Library build only: as a
        // top-level Vite plugin it would also externalize React from Storybook's bundle.
        esmExternalRequirePlugin({ external: externals }),
      ],
      preserveEntrySignatures: "strict",
      output: [
        // ESM with preserved modules — enables tree-shaking in consumers
        {
          format: "es",
          dir: "dist/esm",
          preserveModules: true,
          preserveModulesRoot: "src",
          entryFileNames: "[name].js",
          exports: "named",
        },
        // UMD monolith — retained for legacy/CDN use
        {
          format: "umd",
          dir: "dist",
          entryFileNames: "main.js",
          name: "NDSComponents",
          globals: GLOBALS,
          exports: "named",
        },
      ],
    },
    sourcemap: true,
    minify: false,
    target: "es2020",
  },
  test: {
    environment: "jsdom",
    globals: false,
    include: ["**/*.spec.tsx", "**/*.spec.ts"],
    exclude: ["**/node_modules/**", "**/cypress/**", "**/dist/**"],
    setupFiles: [resolve(import.meta.dirname, "spec/support/vitestAutoCleanup.ts")],
  },
});
