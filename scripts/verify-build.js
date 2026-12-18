#!/usr/bin/env node
/**
 * Verifies that the build output contains all expected files
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const rootDir = join(__dirname, "..");
const distDir = join(rootDir, "dist");

// Read package.json to get expected paths
const packageJson = JSON.parse(readFileSync(join(rootDir, "package.json"), "utf-8"));

const requiredFiles = [
  packageJson.main, // dist/main.js
  packageJson.module, // dist/main.module.js
  packageJson.typings, // dist/src/index.d.ts
];

let hasErrors = false;

console.log("Verifying build output...\n");

// Check each required file
for (const file of requiredFiles) {
  const filePath = join(rootDir, file);
  if (existsSync(filePath)) {
    console.log(`✓ ${file}`);
  } else {
    console.error(`✗ ${file} - MISSING`);
    hasErrors = true;
  }
}

// Check that src directory exists with declaration files
const srcDir = join(distDir, "src");
if (existsSync(srcDir)) {
  console.log(`✓ dist/src/ directory exists`);
} else {
  console.error(`✗ dist/src/ directory - MISSING`);
  hasErrors = true;
}

// Check for source maps
const sourceMaps = [join(distDir, "main.js.map"), join(distDir, "main.module.js.map")];

for (const mapFile of sourceMaps) {
  const fileName = mapFile.replace(`${distDir}/`, "");
  if (existsSync(mapFile)) {
    console.log(`✓ ${fileName}`);
  } else {
    console.warn(`⚠ ${fileName} - missing (optional but recommended)`);
  }
}

// ESM consumers (browsers, Vitest) have no `require`, so the ESM build must never call it at
// runtime, nor import a Vite placeholder that throws on load for a missing optional peer.
const esmDir = join(distDir, "esm");
const esmFiles = readdirSync(esmDir, { recursive: true }).filter((file) => file.endsWith(".js"));

for (const file of esmFiles) {
  if (file.includes("_rolldown/runtime.js")) continue;

  if (file.includes("__vite-optional-peer-dep")) {
    console.error(`✗ dist/esm/${file} - throws on import; stub the optional peer instead`);
    hasErrors = true;
  } else if (/\b__require\(/.test(readFileSync(join(esmDir, file), "utf-8"))) {
    console.error(`✗ dist/esm/${file} - calls require() at runtime; externalize it via esmExternalRequirePlugin`);
    hasErrors = true;
  }
}

console.log(`✓ dist/esm/ makes no runtime require() calls (${esmFiles.length} files checked)`);
console.log("");

if (hasErrors) {
  console.error("❌ Build verification failed!");
  process.exit(1);
} else {
  console.log("✅ Build verification passed!");
  process.exit(0);
}
