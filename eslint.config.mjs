import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import next from "@next/eslint-plugin-next";
import hooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";
import globals from "globals";

export default defineConfig([
  globalIgnores([
    ".next/**",
    "out/**",
    "next-env.d.ts",
    "test-results/**",
    "playwright-report/**",
  ]),
  js.configs.recommended,
  { files: ["**/*.ts", "**/*.tsx"], extends: tseslint.configs.recommended },
  {
    files: ["src/**/*.tsx"],
    extends: [next.configs["core-web-vitals"], hooks.configs.flat.recommended],
  },
  { files: ["tests/live/*.mjs"], languageOptions: { globals: globals.node } },
  {
    files: ["public/theme-init.js"],
    languageOptions: { globals: globals.browser },
  },
]);
