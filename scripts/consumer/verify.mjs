// Fresh, disposable consumer; never copies NavUI node_modules or implementation files.
import { spawn, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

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
console.log("Phase: verify unlisted AI Review Workspace compatibility");
run(process.execPath, [
  cli,
  "add",
  "@navui/ai-review-workspace",
  "--cwd",
  dir,
  "--yes",
]);
await mkdir(path.join(dir, "app/review"));
const review = (
  await readFile(
    path.join(root, "scripts/consumer/review-workspace.tsx"),
    "utf8",
  )
).replaceAll("@/registry/components/", "@/components/navui/");
await writeFile(path.join(dir, "app/review/page.tsx"), review);
run(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit"]);
console.log(
  "PASS: AI Review Workspace installs independently with its complete primitive closure.",
);
console.log(
  "Phase: verify Rich Text Editor and unlisted composition compatibility",
);
run(process.execPath, [
  cli,
  "add",
  "@navui/rich-text-editor",
  "@navui/search-filter-builder",
  "@navui/reasoning-trail",
  "@navui/segment-spotlight",
  "--cwd",
  dir,
  "--yes",
]);
await mkdir(path.join(dir, "app/creative"));
const creative = (
  await readFile(
    path.join(root, "scripts/consumer/creative-compositions.tsx"),
    "utf8",
  )
).replaceAll("@/registry/components/", "@/components/navui/");
await writeFile(path.join(dir, "app/creative/page.tsx"), creative);
run(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit"]);
console.log(
  "PASS: three creative compositions install independently with their declared foundations.",
);
console.log(
  "Phase: install six active originals and two archived compatibility items, including unlisted compatibility dependencies",
);
run(process.execPath, [
  cli,
  "add",
  "@navui/animated-numbers",
  "@navui/contribution-graph",
  "@navui/expandable-card",
  "@navui/keyboard-shortcut",
  "@navui/magnetic-button",
  "@navui/proximity-nav",
  "@navui/rail-nav",
  "@navui/rich-text-editor",
  "--cwd",
  dir,
  "--yes",
]);
await mkdir(path.join(dir, "app/originals"));
const originals = (
  await readFile(
    path.join(root, "scripts/consumer/original-collection.tsx"),
    "utf8",
  )
).replaceAll("@/registry/components/", "@/components/navui/");
await writeFile(path.join(dir, "app/originals/page.tsx"), originals);
run(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit"]);
console.log(
  "PASS: six active originals and two archived compatibility items install and typecheck in a clean consumer.",
);
console.log(
  "Phase: independently install numeric control and feedback payloads",
);
run(process.execPath, [
  cli,
  "add",
  "@navui/slider",
  "@navui/progress",
  "--cwd",
  dir,
  "--yes",
]);
await mkdir(path.join(dir, "app/numeric"));
const numeric = (
  await readFile(
    path.join(root, "scripts/consumer/numeric-feedback.tsx"),
    "utf8",
  )
).replaceAll("@/registry/components/", "@/components/navui/");
await writeFile(path.join(dir, "app/numeric/page.tsx"), numeric);
run(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit"]);
console.log(
  "PASS: Slider and Progress install and typecheck before any other NavUI primitives.",
);
console.log("Phase: independently install disclosure and scrolling payloads");
run(process.execPath, [
  cli,
  "add",
  "@navui/accordion",
  "@navui/collapsible",
  "@navui/scroll-area",
  "--cwd",
  dir,
  "--yes",
]);
await mkdir(path.join(dir, "app/disclosures"));
const disclosures = (
  await readFile(
    path.join(root, "scripts/consumer/disclosures-scroll-area.tsx"),
    "utf8",
  )
).replaceAll("@/registry/components/", "@/components/navui/");
await writeFile(path.join(dir, "app/disclosures/page.tsx"), disclosures);
run(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit"]);
console.log(
  "PASS: Accordion, Collapsible and Scroll Area install and typecheck before the form/overlay foundation.",
);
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
    path.join(root, "scripts/testing/fixtures/project-settings.tsx"),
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
  const disclosuresResponse = await fetch(
    `http://127.0.0.1:${port}/disclosures`,
  );
  const disclosuresHtml = await disclosuresResponse.text();
  if (!disclosuresResponse.ok)
    throw new Error("Disclosure consumer route failed");
  for (const slot of [
    "accordion",
    "accordion-item",
    "accordion-panel",
    "collapsible",
    "collapsible-panel",
    "scroll-area",
    "scroll-area-viewport",
    "scroll-area-content",
    "scroll-area-scrollbar",
    "scroll-area-corner",
  ]) {
    if (!disclosuresHtml.includes(`data-slot="${slot}"`))
      throw new Error(`Disclosure consumer response missing ${slot}`);
  }
  console.log(
    "PASS: typed controlled disclosures, custom trigger rendering and both scroll axes build and render independently.",
  );
  const numericResponse = await fetch(`http://127.0.0.1:${port}/numeric`);
  const numericHtml = await numericResponse.text();
  if (!numericResponse.ok) throw new Error("Numeric consumer route failed");
  for (const slot of [
    "slider",
    "slider-control",
    "slider-track",
    "slider-thumb",
    "progress",
    "progress-label",
    "progress-indicator",
  ]) {
    if (!numericHtml.includes(`data-slot="${slot}"`))
      throw new Error(`Numeric response missing ${slot}`);
  }
  if (
    !numericHtml.includes('role="progressbar"') ||
    !numericHtml.includes('type="range"')
  )
    throw new Error("Numeric accessibility semantics missing");
  console.log(
    "PASS: scalar/range Slider generics and unknown Progress build and render independently.",
  );
  const foundationResponse = await fetch(`http://127.0.0.1:${port}/foundation`);
  const foundationHtml = await foundationResponse.text();
  if (
    !foundationResponse.ok ||
    !foundationHtml.includes("Foundation composition fixture") ||
    !foundationHtml.includes('data-slot="combobox-chips"')
  )
    throw new Error("Foundation composition did not render independently");
  const reviewResponse = await fetch("http://127.0.0.1:" + port + "/review");
  const reviewHtml = await reviewResponse.text();
  if (
    !reviewResponse.ok ||
    !reviewHtml.includes("Independent review item") ||
    !reviewHtml.includes("Commands")
  )
    throw new Error("Review Workspace did not render independently");
  console.log("PASS: AI Review Workspace production HTTP render.");
  const creativeResponse = await fetch(
    "http://127.0.0.1:" + port + "/creative",
  );
  const creativeHtml = await creativeResponse.text();
  if (
    !creativeResponse.ok ||
    !creativeHtml.includes('aria-label="Rich text editor"') ||
    !creativeHtml.includes("Add filter") ||
    !creativeHtml.includes("Review source")
  )
    throw new Error("Creative compositions did not render independently");
  console.log(
    "PASS: creative composition routes render in the production consumer.",
  );
  console.log(
    "PASS: all 19 SDK primitives install and the internal foundation composition typechecks, builds and renders.",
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
