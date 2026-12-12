import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import ts from "typescript";

import {
  displayInstallTarget,
  resolveBlockDistribution,
  resolveIllustrationDistribution,
} from "../../registry/block-distribution.ts";
import { blockImplementations } from "../../registry/catalog.ts";
import { illustrationCatalog } from "../../registry/illustration-catalog.ts";
import { pageCatalog } from "../../registry/page-catalog.ts";
import { pageCategories } from "../../registry/page-categories.ts";

const illustrations = illustrationCatalog.filter((item) =>
  ["connection-knot", "brand-connection"].includes(item.slug),
);
const distributions = [
  ...pageCatalog.map((item) => resolveBlockDistribution(item)),
  ...illustrations.map((item) => resolveIllustrationDistribution(item)),
];

test("pages are a separate catalog and only real implementations are published", () => {
  assert.equal(pageCategories.length, 22);
  assert.equal(pageCatalog.length, 4);
  assert.ok(
    pageCatalog.every(
      (item) => item.collection === "page" && item.status === "published",
    ),
  );
  assert.ok(
    !blockImplementations.some((item) => item.category === "customer-story"),
  );
  assert.ok(!pageCatalog.some((item) => item.implementation === "ui-sdk"));
  assert.ok(
    pageCategories.some(
      (category) => !pageCatalog.some((item) => item.category === category.id),
    ),
  );
});

test("customer story resolves BrandConnection, ConnectionKnot and only its required SVGs", () => {
  const story = distributions[0];
  assert.ok(
    story.item.registryDependencies.includes("@navui/brand-connection"),
  );
  const brand = story.shared.find((item) => item.name === "brand-connection");
  assert.ok(brand.registryDependencies.includes("@navui/connection-knot"));
  assert.deepEqual(
    story.files
      .filter((file) => file.source.startsWith("components/ui/svgs/"))
      .map((file) => path.basename(file.source))
      .sort(),
    ["linear.tsx", "openai.tsx"],
  );
  const knot = resolveIllustrationDistribution(
    illustrations.find((item) => item.slug === "connection-knot"),
  );
  assert.deepEqual(knot.item.registryDependencies, []);
  assert.deepEqual(knot.dependencies, ["cn"]);
  assert.ok(
    !knot.files.some((file) => /canvas|webgl|motion/.test(file.content)),
  );
});

test("every new item installs and typechecks in an isolated consumer source tree", () => {
  for (const distribution of distributions) {
    const directory = mkdtempSync(path.join(tmpdir(), "navui-page-consumer-"));
    try {
      symlinkSync(
        path.join(process.cwd(), "node_modules"),
        path.join(directory, "node_modules"),
        "dir",
      );
      const names = new Set();
      const targets = new Set();
      const files = [];
      for (const item of [distribution.item, ...distribution.shared]) {
        assert.ok(
          !names.has(item.name),
          `duplicate registry name ${item.name}`,
        );
        names.add(item.name);
        const payload = JSON.parse(
          readFileSync(`public/r/${item.name}.json`, "utf8"),
        );
        assert.deepEqual(
          payload.registryDependencies,
          item.registryDependencies,
        );
        for (const file of item.files) {
          const target = displayInstallTarget(file.target);
          assert.ok(!targets.has(target), `duplicate target ${target}`);
          targets.add(target);
          assert.doesNotMatch(
            file.content,
            /@\/registry\/|@\/app\/|@\/components\/(?:site|library|documentation)\//,
          );
          const filename = path.join(directory, target);
          mkdirSync(path.dirname(filename), { recursive: true });
          writeFileSync(filename, file.content);
          files.push(filename);
        }
      }
      for (const item of [distribution.item, ...distribution.shared]) {
        for (const dependency of item.registryDependencies)
          assert.ok(names.has(dependency.replace("@navui/", "")), dependency);
      }
      const program = ts.createProgram(files, {
        noEmit: true,
        strict: true,
        skipLibCheck: true,
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2020,
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        esModuleInterop: true,
        baseUrl: directory,
        paths: { "@/*": ["./*"] },
      });
      const diagnostics = ts.getPreEmitDiagnostics(program);
      assert.equal(
        diagnostics.length,
        0,
        ts.formatDiagnosticsWithColorAndContext(diagnostics, {
          getCurrentDirectory: () => directory,
          getCanonicalFileName: (name) => name,
          getNewLine: () => "\n",
        }),
      );
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  }
});

test("legacy customer story install names retain the migrated page source", () => {
  const page = pageCatalog.find((item) => item.slug === "customer-story-one");
  const canonical = JSON.parse(
    readFileSync(`public/r/${page.registryName}.json`, "utf8"),
  );
  for (const name of page.legacyRegistryNames) {
    const alias = JSON.parse(readFileSync(`public/r/${name}.json`, "utf8"));
    assert.deepEqual(alias.registryDependencies, [`@navui/${canonical.name}`]);
    assert.match(
      alias.files[0].content,
      /from "@\/components\/pages\/customer-story-one"/,
    );
    assert.match(alias.files[0].target, /components\/blocks\//);
  }
});
