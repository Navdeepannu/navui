import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { blockImplementations } from "../../registry/catalog.ts";
import { selectBlocks } from "../../registry/block-selection.ts";

const family = process.argv[2];
assert.ok(family === "shadcn" || family === "ui-sdk", "Pass shadcn or ui-sdk");
const selection = selectBlocks(blockImplementations, { implementation: family });
const project = process.cwd();
const cwd = await mkdtemp(path.join(tmpdir(), `navui-base-${family}-`));
const source = JSON.parse(await readFile("package.json", "utf8"));
const config = JSON.parse(await readFile("components.json", "utf8"));
const cli = path.join(project, "node_modules/shadcn/dist/index.js");
const registry = process.env.NAVUI_REGISTRY_URL ?? "http://127.0.0.1:3000/r/{name}.json";
const write = (file, value) => writeFile(path.join(cwd, file), value);
const json = (file, value) => write(file, JSON.stringify(value, null, 2));
const pick = (record, names) => Object.fromEntries(names.map(name => [name, record[name]]));

function run(command, args) {
  execFileSync(command, args, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
}

console.log(`Installing ${selection.length} ${family} blocks in ${cwd}`);
await mkdir(path.join(cwd, "app"));
await json("package.json", {
  name: `navui-base-${family}-consumer`,
  private: true,
  dependencies: pick(source.dependencies, ["next", "react", "react-dom"]),
  devDependencies: pick(source.devDependencies, [
    "typescript", "tailwindcss", "@tailwindcss/postcss", "@types/node", "@types/react", "@types/react-dom",
  ]),
});
await json("components.json", {
  ...config,
  aliases: { ...config.aliases, utils: "@/lib/utils" },
  registries: { "@navui": registry },
});
await json("tsconfig.json", {
  compilerOptions: {
    target: "ES2022",
    lib: ["dom", "dom.iterable", "esnext"],
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    esModuleInterop: true,
    module: "esnext",
    moduleResolution: "bundler",
    jsx: "react-jsx",
    paths: { "@/*": ["./*"] },
  },
  include: ["**/*.ts", "**/*.tsx"],
  exclude: ["node_modules"],
});
await write("postcss.config.mjs", 'export default {plugins:{"@tailwindcss/postcss":{}}};');
await write("app/globals.css", '@import "tailwindcss";\n');
await write("app/layout.tsx", 'import "./globals.css"; export default function Layout({children}: {children: React.ReactNode}) {return <html lang="en"><body>{children}</body></html>;}');
await write("app/page.tsx", [
  ...selection.map((item, index) => `import Block${index} from "@/${item.registry.files[0].target.replace(/\.tsx$/, "")}";`),
  "export default function Page() { return <main>",
  ...selection.map((item, index) => `<section data-registry-block="${item.registryName}"><Block${index} /></section>`),
  "</main>; }",
].join("\n"));

run("pnpm", ["install", "--ignore-scripts"]);
run(process.execPath, [cli, "add", ...selection.map(item => `@navui/${item.registryName}`), "--cwd", cwd, "--yes"]);
for (const item of selection) {
  for (const file of item.registry.files) {
    const actual = await readFile(path.join(cwd, file.target), "utf8");
    assert.ok(actual.length > 0, file.target);
  }
}
if (family === "ui-sdk") {
  const installed = JSON.parse(await readFile(path.join(cwd, "package.json"), "utf8"));
  assert.ok(!Object.keys(installed.dependencies).some(name => /^@base-ui\/|^@radix-ui\//.test(name)));
}
run(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit"]);
run(process.execPath, ["node_modules/next/dist/bin/next", "build", "--webpack"]);
const html = await readFile(path.join(cwd, ".next/server/app/index.html"), "utf8");
for (const item of selection) assert.ok(html.includes(`data-registry-block="${item.registryName}"`), item.registryName);
console.log(`PASS: ${selection.length} ${family} blocks installed, typechecked, built, and rendered.`);
