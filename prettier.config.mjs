/** @type {import("prettier").Config} */
const config = {
  endOfLine: "lf",
  semi: true,
  singleQuote: false,
  jsxSingleQuote: false,
  tabWidth: 2,
  useTabs: false,
  trailingComma: "all",
  printWidth: 80,
  bracketSpacing: true,
  bracketSameLine: false,
  arrowParens: "always",

  importOrder: [
    "<BUILTIN_MODULES>",
    "",
    "^react(-dom)?(/.*)?$",
    "^next(/.*)?$",
    "<THIRD_PARTY_MODULES>",
    "",
    "^@/config(/.*)?$",
    "^@/lib(/.*)?$",
    "^@/hooks(/.*)?$",
    "",
    "^@/components/ui(/.*)?$",
    "^@/registry/components(/.*)?$",
    "^@/registry/blocks(/.*)?$",
    "^@/registry(/.*)?$",
    "^@/components(/.*)?$",
    "^@/app(/.*)?$",
    "^@/",
    "",
    "^[.]",
  ],

  importOrderParserPlugins: ["typescript", "jsx"],
  importOrderTypeScriptVersion: "5.0.0",
  importOrderCaseSensitive: false,

  plugins: [
    "@ianvs/prettier-plugin-sort-imports",
    "prettier-plugin-tailwindcss",
  ],

  tailwindStylesheet: "./app/globals.css",
  tailwindFunctions: ["cn", "cva", "clsx", "twMerge"],
};

export default config;
