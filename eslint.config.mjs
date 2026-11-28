import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { plugin as shadcn } from "@shadcn/lint";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  {
    files: ["**/*.{js,jsx,ts,tsx}"],

    plugins: { shadcn },

    settings: {
      shadcn: {
        componentImports: ["^@/registry/components(/|$)"],
        note: "Follow docs/component-authoring.md for NavUI design conventions.",
      },
    },

    rules: {
      "shadcn/no-restyle": ["warn", { allow: ["layout"] }],
      "shadcn/no-raw-colors": "warn",
    },
  },

  {
    files: ["registry/components/**", "components/ui/**"],
    rules: {
      "shadcn/no-restyle": "off",
    },
  },

  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
