import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  {
    // Keep the supplied financial model byte-identical to its source.
    files: ["public/assets/bov-ppm-logic.js"],
    rules: { "import/no-anonymous-default-export": "off" },
  },
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Precompiled React and JSX output bundled with the standalone freight demo.
    "public/assets/freight-runtime.js",
    "public/assets/freight-workflows.js",
  ]),
]);

export default eslintConfig;
