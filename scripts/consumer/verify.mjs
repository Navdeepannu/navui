// Fresh, disposable consumer; never copies NavUI node_modules or implementation files.
import { mkdtemp, readFile, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
const root = process.cwd();
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 17))
  throw new Error(
    "Use NavUI's verified Node 22.17+ runtime for both baseline and installed builds.",
  );
const registry =
  process.env.NAVUI_REGISTRY_URL ?? "http://localhost:3000/r/{name}.json";
const dir = await mkdtemp(path.join(tmpdir(), "navui-forms-consumer-"));
const env = {
  ...process.env,
  PATH: `${path.dirname(process.execPath)}${path.delimiter}${process.env.PATH}`,
  NEXT_TELEMETRY_DISABLED: "1",
};
function run(command, args, cwd = dir) {
  const result = spawnSync(command, args, { cwd, env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(
      `${command} ${args.join(" ")} exited ${result.status}. Consumer retained at ${dir}`,
    );
}
const json = (filename, value) =>
  writeFile(path.join(dir, filename), JSON.stringify(value, null, 2) + "\n");
await mkdir(path.join(dir, "app"));
await json("package.json", {
  name: "navui-forms-consumer",
  version: "0.0.0",
  private: true,
  scripts: { build: "next build", typecheck: "tsc --noEmit" },
  dependencies: {
    next: "16.3.3",
    react: "19.2.8",
    "react-dom": "19.2.8",
    tailwindcss: "4.3.5",
  },
  devDependencies: {
    "@tailwindcss/postcss": "4.3.5",
    typescript: "5.9.3",
    "@types/node": "^22",
    "@types/react": "^19.2.10",
    "@types/react-dom": "^19",
  },
});
await writeFile(path.join(dir, ".nvmrc"), "22.17.0\n");
const config = JSON.parse(
  await readFile(path.join(root, "components.json"), "utf8"),
);
config.registries = { "@navui": registry };
await json("components.json", config);
await json("tsconfig.json", {
  compilerOptions: {
    target: "ES2017",
    lib: ["dom", "dom.iterable", "esnext"],
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    esModuleInterop: true,
    module: "esnext",
    moduleResolution: "bundler",
    jsx: "react-jsx",
    resolveJsonModule: true,
    isolatedModules: true,
    plugins: [{ name: "next" }],
    paths: { "@/*": ["./*"] },
  },
  include: ["**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  exclude: ["node_modules"],
});
await writeFile(
  path.join(dir, "postcss.config.mjs"),
  'export default { plugins: { "@tailwindcss/postcss": {} } };',
);
// Reuse neutral consumer tokens, without NavUI's CSS/package imports or site shell.
const css = (await readFile(path.join(root, "app/globals.css"), "utf8"))
  .split("@layer base")[0]
  .replace('@import "tw-animate-css";', "")
  .replace('@import "shadcn/tailwind.css";', "");
await writeFile(
  path.join(dir, "app/globals.css"),
  css +
    "\nbody {margin:0;background:var(--background);color:var(--foreground);font-family:system-ui,sans-serif}",
);
await writeFile(
  path.join(dir, "app/layout.tsx"),
  'import "./globals.css"; export default function Layout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }',
);
await writeFile(
  path.join(dir, "app/page.tsx"),
  "export default function Page(){return <main>Independent baseline</main>}",
);
console.log(
  `Consumer: ${dir}\nRuntime: ${process.execPath} (${process.version})\nPhase: baseline without NavUI`,
);
run("pnpm", ["install", "--ignore-scripts"]);
run(process.execPath, ["node_modules/next/dist/bin/next", "build"]);
const cli = path.join(root, "node_modules/shadcn/dist/index.js");
console.log("Phase: install actual registry payloads");
run(process.execPath, [
  cli,
  "add",
  "@navui/field",
  "@navui/input",
  "@navui/select",
  "@navui/checkbox",
  "@navui/switch",
  "@navui/button",
  "@navui/textarea",
  "@navui/radio-group",
  "@navui/combobox",
  "@navui/popover",
  "@navui/tooltip",
  "@navui/menu",
  "@navui/dialog",
  "@navui/tabs",
  "--cwd",
  dir,
  "--yes",
]);
const page = (
  await readFile(
    path.join(root, "app/playground/project-settings/page.tsx"),
    "utf8",
  )
).replaceAll("@/registry/components/", "@/components/navui/");
await writeFile(path.join(dir, "app/page.tsx"), page);
await mkdir(path.join(dir, "app/batch"));
const batch = (
  await readFile(path.join(root, "scripts/consumer/next-forms.tsx"), "utf8")
).replaceAll("@/registry/components/", "@/components/navui/");
await writeFile(path.join(dir, "app/batch/page.tsx"), batch);
await mkdir(path.join(dir, "app/overlays"));
const overlays = (
  await readFile(path.join(root, "scripts/consumer/overlays.tsx"), "utf8")
).replaceAll("@/registry/components/", "@/components/navui/");
await writeFile(path.join(dir, "app/overlays/page.tsx"), overlays);
await mkdir(path.join(dir, "components"), { recursive: true });
const composition = (
  await readFile(
    path.join(root, "scripts/testing/fixtures/foundation-settings.tsx"),
    "utf8",
  )
).replaceAll("@/registry/components/", "@/components/navui/");
await writeFile(
  path.join(dir, "components/foundation-settings.tsx"),
  composition,
);
await mkdir(path.join(dir, "app/foundation"));
await writeFile(
  path.join(dir, "app/foundation/page.tsx"),
  'import Settings from "@/components/foundation-settings"; export default function Page(){ return <Settings />; }',
);
for (const name of ["popover", "tooltip", "menu"]) {
  const installed = await readFile(
    path.join(dir, `components/navui/${name}.tsx`),
    "utf8",
  );
  if (/documentation|preview-agent|agent-view/.test(installed))
    throw new Error(`${name} contains documentation-only code`);
}

console.log("Phase: installed components under the SAME runtime");
run(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit"]);
run(process.execPath, ["node_modules/next/dist/bin/next", "build"]);
// A production HTTP smoke check, with a bounded startup wait and guaranteed cleanup.
const port = process.env.NAVUI_CONSUMER_PORT ?? "3100";
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    port,
  ],
  { cwd: dir, env, stdio: ["ignore", "pipe", "pipe"] },
);
let serverOutput = "";
server.stdout.on("data", (chunk) => {
  serverOutput += chunk;
});
server.stderr.on("data", (chunk) => {
  serverOutput += chunk;
});
try {
  let html;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null)
      throw new Error(`Production server exited: ${serverOutput}`);
    try {
      const response = await fetch(`http://127.0.0.1:${port}`);
      if (response.ok) {
        html = await response.text();
        break;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  if (!html)
    throw new Error(`Production server did not become ready: ${serverOutput}`);
  for (const slot of [
    "field",
    "input",
    "select-trigger",
    "checkbox",
    "switch",
    "button",
  ]) {
    if (!html.includes(`data-slot="${slot}"`))
      throw new Error(`Production response missing ${slot}`);
  }
  console.log(
    "PASS: production HTTP rendering includes all installed controls.",
  );
  const batchResponse = await fetch(`http://127.0.0.1:${port}/batch`);
  const batchHtml = await batchResponse.text();
  if (!batchResponse.ok) throw new Error("Batch consumer route failed");
  for (const slot of ["textarea", "radio-group", "radio", "combobox-input"]) {
    if (!batchHtml.includes(`data-slot="${slot}"`))
      throw new Error(`Batch response missing ${slot}`);
  }
  console.log(
    "PASS: Textarea, Radio Group, and generic multiple Combobox installed and rendered.",
  );
  const overlaysResponse = await fetch(`http://127.0.0.1:${port}/overlays`);
  const overlaysHtml = await overlaysResponse.text();
  if (!overlaysResponse.ok) throw new Error("Overlay consumer route failed");
  for (const [name, markup] of [
    [
      "Popover trigger",
      /<button\b[^>]*aria-haspopup="dialog"[^>]*>Project information<\/button>/,
    ],
    [
      "Tooltip description",
      /<div\b[^>]*role="tooltip"[^>]*>Save this preview locally<\/div>/,
    ],
    [
      "Menu trigger",
      /<button\b[^>]*aria-haspopup="menu"[^>]*>Project actions<\/button>/,
    ],
  ]) {
    if (!markup.test(overlaysHtml))
      throw new Error(`Overlay response missing ${name}`);
  }
  console.log(
    "PASS: Popover, Tooltip and Menu installed independently; generic payloads and selections typecheck.",
  );
  const foundationResponse = await fetch(`http://127.0.0.1:${port}/foundation`);
  const foundationHtml = await foundationResponse.text();
  if (
    !foundationResponse.ok ||
    !foundationHtml.includes("Foundation composition fixture") ||
    !foundationHtml.includes('data-slot="combobox-chips"')
  )
    throw new Error("Foundation composition did not render independently");
  console.log(
    "PASS: all 14 SDK primitives install and the internal foundation composition typechecks, builds and renders.",
  );
} finally {
  if (server.exitCode === null) {
    const stopped = new Promise((resolve) => server.once("exit", resolve));
    server.kill("SIGTERM");
    await stopped;
  }
}
await writeFile("/tmp/navui-forms-consumer-path", dir);
console.log(
  `PASS: baseline and installed TypeScript/build. Start production rendering with:\ncd ${dir}\n${process.execPath} node_modules/next/dist/bin/next start --port 3100\nRemove this disposable directory after review.`,
);
