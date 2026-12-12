import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  displayInstallTarget,
  resolveBlockDistribution,
} from "../../registry/block-distribution.ts";
import { blockImplementations } from "../../registry/catalog.ts";

const project = process.cwd();
const registry =
  process.env.NAVUI_REGISTRY_URL ?? "http://127.0.0.1:3042/r/{name}.json";
const cli = path.join(project, "node_modules/shadcn/dist/index.js");
const config = JSON.parse(await readFile("components.json", "utf8"));
const compiler = JSON.parse(await readFile("package.json", "utf8"));

async function verify(slug) {
  const cwd = await mkdtemp(path.join(tmpdir(), "navui-header-consumer-"));
  const run = (command, args) =>
    execFileSync(command, args, {
      cwd,
      stdio: "inherit",
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    });
  const json = (file, value) =>
    writeFile(path.join(cwd, file), JSON.stringify(value, null, 2));
  const write = (file, value) => writeFile(path.join(cwd, file), value);
  console.log(`Verifying ${slug} in ${cwd}`);
  await mkdir(path.join(cwd, "app"));
  await json("package.json", {
    name: "navui-header-consumer",
    private: true,
    dependencies: Object.fromEntries(
      ["next", "react", "react-dom"].map((name) => [
        name,
        compiler.dependencies[name],
      ]),
    ),
    devDependencies: Object.fromEntries(
      [
        "typescript",
        "tailwindcss",
        "@tailwindcss/postcss",
        "@types/node",
        "@types/react",
        "@types/react-dom",
      ].map((name) => [name, compiler.devDependencies[name]]),
    ),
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
      noEmit: true,
      esModuleInterop: true,
      skipLibCheck: true,
      module: "esnext",
      moduleResolution: "bundler",
      jsx: "react-jsx",
      paths: { "@/*": ["./*"] },
    },
    include: ["**/*.ts", "**/*.tsx"],
    exclude: ["node_modules"],
  });
  await write(
    "postcss.config.mjs",
    'export default {plugins:{"@tailwindcss/postcss":{}}};',
  );
  await write(
    "app/globals.css",
    `@import "tailwindcss";
@theme inline {
  --color-card: var(--background);
  --color-card-foreground: var(--foreground);
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-border: var(--border);
  --color-ring: var(--ring);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
}
:root{--background:white;--foreground:#151515;--border:#ddd;--ring:#454545;--muted:#eee;--muted-foreground:#555;--primary:#202020;--primary-foreground:white}
.dark{--background:#151515;--foreground:white;--border:#444;--ring:#aaa;--muted:#272727;--muted-foreground:#bbb;--primary:white;--primary-foreground:#202020}
`,
  );
  await write(
    "app/layout.tsx",
    'import "./globals.css"; export default function Layout({children}: {children: React.ReactNode}) {return <html lang="en"><body>{children}</body></html>;}',
  );
  const block = blockImplementations.find((item) => item.slug === slug);
  const { item } = resolveBlockDistribution(block);
  const importPath = `@/${displayInstallTarget(item.files[0].target).replace(/\.tsx$/, "")}`;
  const hero = slug === "hero-section-one";
  const feature = slug.startsWith("feature-section-two");
  if (feature) {
    await write(
      "app/page.tsx",
      `import Feature from "${importPath}"; export default function Page() {return <Feature heading="Independent consumer" />;}`,
    );
  } else if (hero) {
    await write(
      "app/page.tsx",
      `import Hero from "${importPath}"; export default function Page() {return <Hero heading="Independent consumer" primaryAction={{label:"Read the brief",href:"/brief"}} preview={null} />;}`,
    );
  } else
    await write(
      "app/page.tsx",
      `import Header from "${importPath}"; export default function Page() {return <Header brand={{label:"Independent consumer",href:"/"}} />;}`,
    );
  run("pnpm", ["install", "--ignore-scripts"]);
  run(process.execPath, [
    cli,
    "add",
    `@navui/${item.name}`,
    "--cwd",
    cwd,
    "--yes",
  ]);
  if (slug.endsWith("-ui-sdk")) {
    const installed = JSON.parse(
      await readFile(path.join(cwd, "package.json"), "utf8"),
    );
    if (
      Object.keys(installed.dependencies).some((name) =>
        /^@base-ui\/|^@radix-ui\//.test(name),
      )
    ) {
      throw new Error("SDK consumer must not install Base UI or Radix");
    }
  }
  run(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit"]);
  run(process.execPath, [
    "node_modules/next/dist/bin/next",
    "build",
    "--webpack",
  ]);
  const html = await readFile(
    path.join(cwd, ".next/server/app/index.html"),
    "utf8",
  );
  if (
    !html.includes("Independent consumer") ||
    !html.includes(
      feature
        ? "Product capabilities"
        : hero
          ? "Read the brief"
          : "Primary navigation",
    )
  ) {
    throw new Error(`${slug} did not render in the independent consumer`);
  }
  console.log(
    `PASS: ${slug} installed independently, typechecked, built and rendered.`,
  );
}

const headerVariants = ["one", "two", "three", "four"].flatMap((number) => [
  `header-${number}`,
  `header-${number}-ui-sdk`,
]);
const requested = process.argv.slice(2);
for (const slug of requested.length ? requested : headerVariants) {
  if (
    ![
      ...headerVariants,
      "hero-section-one",
      "feature-section-two",
      "feature-section-two-ui-sdk",
    ].includes(slug)
  ) {
    throw new Error(`Unsupported reference block: ${slug}`);
  }
  await verify(slug);
}
