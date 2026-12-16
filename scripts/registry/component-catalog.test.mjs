import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import ts from "typescript";

import {
  displayInstallTarget,
  resolveBlockDistribution,
} from "../../registry/block-distribution.ts";
import {
  blockCatalog,
  componentCatalog,
  getComponentRelationships,
  isCustomComponent,
  isDiscoverableComponent,
  isRegistryItemAvailable,
  registryCatalog,
  retiredComponents,
} from "../../registry/catalog.ts";
import { pageCategories } from "../../registry/page-categories.ts";
import { validateBlockCatalog } from "./validate-catalog.mjs";

test("keeps the published inventory and existing Base names", () => {
  assert.ok(blockCatalog.length >= 64);
  assert.ok(
    blockCatalog.every((item) => item.registryName === `base-${item.slug}`),
  );
  assert.ok(
    componentCatalog.some(
      (item) => item.slug === "button" && item.status === "published",
    ),
  );
  assert.ok(
    componentCatalog.some(
      (item) => item.slug === "tabs" && item.status === "published",
    ),
  );
  for (const retired of retiredComponents)
    assert.ok(
      !componentCatalog.some(
        (item) => item.slug === retired.slug && item.status === "published",
      ),
    );
  validateBlockCatalog(registryCatalog, {
    designSystemIds: ["base"],
    categoryIds: [...new Set(blockCatalog.map((item) => item.category))],
    pageCategoryIds: pageCategories.map((item) => item.id),
  });
});

test("every public import is declared, portable, and independent of demos", () => {
  for (const item of componentCatalog) {
    const closure = new Set();
    function include(entry) {
      if (closure.has(entry)) return;
      closure.add(entry);
      for (const dependency of entry.registry.registryDependencies) {
        if (!dependency.startsWith("@navui/")) continue;
        const local = componentCatalog.find(
          (candidate) =>
            candidate.registryName === dependency.slice("@navui/".length),
        );
        assert.ok(local, `Unknown canonical dependency: ${dependency}`);
        include(local);
      }
    }
    include(item);
    const files = [...closure].flatMap((entry) => entry.registry.files);
    const sources = new Set(files.map((file) => file.source));
    const dependencies = new Set(
      [...closure]
        .flatMap((entry) => entry.registry.dependencies)
        .map((dep) =>
          dep.includes("@", 1) ? dep.slice(0, dep.lastIndexOf("@")) : dep,
        ),
    );
    for (const file of item.registry.files) {
      assert.doesNotMatch(file.source, /examples|\.demo\./);
      const code = readFileSync(file.source, "utf8");
      const ast = ts.createSourceFile(
        file.source,
        code,
        ts.ScriptTarget.Latest,
        true,
      );
      for (const node of ast.statements) {
        if (
          !ts.isImportDeclaration(node) ||
          !ts.isStringLiteral(node.moduleSpecifier)
        )
          continue;
        const specifier = node.moduleSpecifier.text;
        if (specifier.startsWith(".")) {
          const base = path.posix.join(
            path.posix.dirname(file.source),
            specifier,
          );
          assert.ok(
            [".ts", ".tsx"].some((extension) => sources.has(base + extension)),
            `${item.slug}: missing supporting file ${specifier}`,
          );
        } else if (specifier.startsWith("@/")) {
          assert.ok(
            sources.has(`${specifier.slice(2)}.tsx`),
            `${item.slug}: hidden local dependency ${specifier}`,
          );
        } else {
          const dependency = specifier.startsWith("@")
            ? specifier.split("/").slice(0, 2).join("/")
            : specifier.split("/")[0];
          assert.ok(
            dependency === "react" || dependencies.has(dependency),
            `${item.slug}: undeclared npm dependency ${dependency}`,
          );
        }
      }
    }
    assert.ok(
      item.registry.files.some((file) => file.target.endsWith("/LICENSE")),
    );
    assert.ok(readFileSync(item.preview, "utf8").length);
    for (const example of item.examples)
      assert.ok(readFileSync(example.source, "utf8").length);
  }
});

test("generated payloads preserve available source without exposing archived items in the public index", () => {
  const names = new Set(
    JSON.parse(readFileSync("registry.json", "utf8")).items.map(
      (item) => item.name,
    ),
  );
  for (const filename of readdirSync("public/r")) {
    if (!filename.endsWith(".json") || filename === "registry.json") continue;
    assert.ok(
      names.has(filename.slice(0, -5)),
      `Stale registry output: ${filename}`,
    );
  }
  const publicIndex = JSON.parse(
    readFileSync("public/r/registry.json", "utf8"),
  );
  assert.deepEqual(
    publicIndex.items.map((item) => item.name),
    registryCatalog
      .filter((item) => item.status === "published")
      .map((item) => item.canonicalRegistryName ?? item.registryName),
  );
  for (const item of componentCatalog.filter(isRegistryItemAvailable)) {
    const payload = JSON.parse(
      readFileSync(`public/r/${item.registryName}.json`, "utf8"),
    );
    assert.deepEqual(payload.dependencies, [...item.registry.dependencies]);
    assert.equal(payload.files.length, item.registry.files.length);
    for (const file of item.registry.files) {
      const generated = payload.files.find(
        (entry) => entry.target === file.target,
      );
      assert.ok(
        generated,
        `${item.slug}: missing generated file ${file.target}`,
      );
      assert.equal(generated.content, readFileSync(file.source, "utf8"));
    }
  }
});

test("shared targets reject conflicting source and missing shared declarations", () => {
  const first = structuredClone(
    componentCatalog.find((item) => item.slug === "expandable-card"),
  );
  const second = structuredClone(
    componentCatalog.find((item) => item.slug === "magnetic-button"),
  );
  const options = { designSystemIds: ["base"], categoryIds: [] };
  assert.doesNotThrow(() => validateBlockCatalog([first, second], options));
  const helper = second.registry.files.find((file) =>
    file.target.endsWith("/LICENSE"),
  );
  helper.source = "registry/components/conflicting-button.tsx";
  assert.throws(
    () => validateBlockCatalog([first, second], options),
    /duplicate install target/,
  );
  helper.source = first.registry.files.find((file) =>
    file.target.endsWith("/LICENSE"),
  ).source;
  helper.shared = false;
  assert.throws(
    () => validateBlockCatalog([first, second], options),
    /duplicate install target/,
  );
});

test("form batch publishes canonical SDK dependencies", () => {
  for (const name of [
    "field",
    "input",
    "select",
    "checkbox",
    "switch",
    "textarea",
    "radio-group",
    "combobox",
    "popover",
    "tooltip",
    "menu",
  ]) {
    const item = componentCatalog.find((item) => item.registryName === name);
    assert.equal(
      item?.status,
      "published",
      `${name} must be discoverable and distributable`,
    );
    assert.ok(
      item.registry.dependencies.includes("@ui-sdk/react@0.1.0-beta.17"),
    );
    assert.ok(
      item.registry.dependencies.includes("@ui-sdk/core@0.1.0-beta.17"),
    );
    assert.ok(item.examples.length > 0, `${name} needs a useful state example`);
  }
  assert.ok(
    !componentCatalog.some((item) => item.slug === "package-manager-command"),
  );
  assert.ok(
    componentCatalog.some(
      (item) => item.slug === "segment-spotlight" && item.status === "archived",
    ),
  );
});

test("experiment discovery preserves canonical routes and install names", () => {
  const experiments = componentCatalog.filter(isCustomComponent);
  for (const slug of [
    "animated-numbers",
    "contribution-graph",
    "keyboard-shortcut",
    "magnetic-button",
    "proximity-nav",
    "rail-nav",
    "segment-spotlight",
  ]) {
    const item = experiments.find((item) => item.slug === slug);
    assert.ok(item, slug);
    assert.equal(item.id, `components/${slug}`);
    assert.equal(item.registryName, slug);
  }
  for (const slug of ["button", "switch", "select", "tabs"]) {
    const item = componentCatalog.find((item) => item.slug === slug);
    assert.ok(item && !isCustomComponent(item));
  }
});

test("collection policy archives weak compositions and retains direct-URL reference primitives", () => {
  assert.deepEqual(
    componentCatalog
      .filter(
        (item) => isDiscoverableComponent(item) && isCustomComponent(item),
      )
      .map((item) => item.slug),
    [
      "animated-numbers",
      "contribution-graph",
      "magnetic-button",
      "proximity-nav",
      "rail-nav",
      "rich-text-editor",
    ],
  );
  for (const slug of [
    "ai-review-workspace",
    "reasoning-trail",
    "search-filter-builder",
    "segment-spotlight",
    "expandable-card",
    "keyboard-shortcut",
  ]) {
    const item = componentCatalog.find((item) => item.slug === slug);
    assert.equal(item.status, "archived");
    assert.ok(isRegistryItemAvailable(item));
    assert.ok(!isDiscoverableComponent(item));
    assert.ok(retiredComponents.some((item) => item.slug === slug));
    for (const foundation of getComponentRelationships(item).foundations) {
      assert.ok(
        !getComponentRelationships(foundation).compositions.some(
          (item) => item.slug === slug,
        ),
      );
    }
  }
  for (const slug of ["resizable", "scroll-area", "progress", "collapsible"]) {
    const item = componentCatalog.find((item) => item.slug === slug);
    assert.equal(item.status, "published");
    assert.ok(isRegistryItemAvailable(item));
    assert.ok(!isDiscoverableComponent(item));
  }
});

test("builtWith relationships name real declared imports and link only to published docs", () => {
  for (const item of componentCatalog) {
    const code = item.registry.files
      .map((file) => readFileSync(file.source, "utf8"))
      .join("\n");
    for (const slug of item.builtWith ?? []) {
      assert.ok(
        item.registry.registryDependencies.includes(`@navui/${slug}`),
        `${item.slug}: ${slug} is not a registry dependency`,
      );
      assert.ok(
        code.includes(`"@/registry/components/${slug}"`) ||
          code.includes(`"./${slug}"`) ||
          code.includes(`'./${slug}'`),
        `${item.slug}: ${slug} is not imported`,
      );
    }
    const { foundations, compositions } = getComponentRelationships(item);
    assert.ok(
      [...foundations, ...compositions].every(
        (item) => item.status === "published",
      ),
    );
  }
});

test("published header variants preserve their installs and share the canonical logo", async () => {
  const { blockImplementations } = await import("../../registry/catalog.ts");
  const { selectBlocks } = await import("../../registry/block-selection.ts");
  const headers = blockImplementations.filter(
    (item) => item.category === "header",
  );
  assert.equal(headers.length, 8);
  const base = headers.find((item) => item.slug === "header-one");
  const sdk = headers.find((item) => item.slug === "header-one-ui-sdk");
  assert.equal(base.registryName, "base-header-one");
  assert.equal(sdk.registryName, "base-header-one-ui-sdk");
  assert.deepEqual(base.registry.registryDependencies, ["button", "sheet"]);
  assert.ok(sdk.registry.dependencies.includes("@ui-sdk/react@0.1.0-beta.17"));
  const publicIndex = JSON.parse(
    readFileSync("public/r/registry.json", "utf8"),
  );
  for (const item of headers) {
    assert.equal(item.status, "published");
    assert.deepEqual(
      selectBlocks(
        headers.filter((header) => header.concept === item.concept),
        { implementation: item.implementation },
      ),
      [item],
    );
    assert.ok(
      publicIndex.items.some((listed) => listed.name === item.registryName),
    );

    const payload = JSON.parse(
      readFileSync(`public/r/${item.registryName}.json`, "utf8"),
    );
    assert.equal(
      payload.files[0].target,
      `@components/blocks/${item.slug}.tsx`,
    );
    const logoFile = payload.files.find(
      (file) => file.target === "@components/blocks/logo.tsx",
    );
    assert.equal(
      logoFile?.content,
      readFileSync("components/blocks/logo.tsx", "utf8"),
    );
    assert.equal(payload.files.length, item.concept === "header-four" ? 3 : 2);
    const distribution = resolveBlockDistribution(item);
    assert.deepEqual(
      payload.registryDependencies,
      distribution.item.registryDependencies,
    );
    const expectedDependencies =
      item.implementation === "shadcn"
        ? ["@navui/block-ui-button"]
        : ["@navui/block-sdk-button"];
    if (item === base) expectedDependencies.push("@navui/block-ui-sheet");
    if (["header-three", "header-four"].includes(item.concept)) {
      expectedDependencies.push(
        `${expectedDependencies[0].replace(/button$/, "")}navigation-menu`,
      );
    }
    assert.deepEqual(payload.registryDependencies.sort(), expectedDependencies);
    assert.equal(
      distribution.files.filter(
        (file) => file.target === "@components/blocks/logo.tsx",
      ).length,
      1,
    );
  }
});

test("hero collection contains only the three renumbered designs, newest first", async () => {
  const { blockImplementations } = await import("../../registry/catalog.ts");
  const { selectBlocks } = await import("../../registry/block-selection.ts");
  const heroes = blockImplementations.filter(
    (item) => item.category === "hero",
  );
  const shadcn = selectBlocks(heroes, { implementation: "shadcn" });
  const sdk = selectBlocks(heroes, { implementation: "ui-sdk" });
  assert.deepEqual(
    shadcn.map((item) => item.slug),
    ["hero-section-one", "hero-section-two", "hero-section-three"],
  );
  assert.deepEqual(
    sdk.map((item) => item.slug),
    ["hero-section-two-ui-sdk", "hero-section-three-ui-sdk"],
  );
  assert.ok(heroes.every((item) => item.status === "published"));
  const publicIndex = JSON.parse(
    readFileSync("public/r/registry.json", "utf8"),
  );
  assert.deepEqual(
    publicIndex.items
      .filter((item) => item.meta?.category === "hero")
      .map((item) => item.name)
      .sort(),
    heroes.map((item) => item.registryName).sort(),
  );
  for (const [index, heading] of [
    "Everything connected",
    "Spend smarter.",
    "Take control of your health",
  ].entries()) {
    const distribution = resolveBlockDistribution(shadcn[index]);
    assert.equal(shadcn[index].seriesNumber, index + 1);
    assert.ok(distribution.item.files[0].content.includes(heading));
  }
  for (const name of [
    "base-hero-section-four",
    "base-hero-section-four-ui-sdk",
    "base-hero-section-five",
  ]) {
    assert.equal(existsSync(`public/r/${name}.json`), false);
  }
});

const shadcnOnlyMarketing = {
  hero: "hero-section-one",
  announcement: "release-notice",
  "secondary-hero": "release-archive-intro",
  "logo-cloud": "toolchain-index",
  "interactive-features": "review-lens",
  "product-showcase": "deployment-inspector",
  "how-it-works": "release-sequence",
  integrations: "integration-handoff",
  "code-demo": "code-demo-one",
  comparison: "release-methods-table",
  security: "release-control-evidence",
  newsletter: "release-dispatch",
  content: "release-practice-essay",
  blog: "engineering-field-notes",
  investors: "investor-index",
  "open-roles": "open-role-index",
};

test("code demos have distinct canonical sources and portable install payloads", () => {
  const demos = blockCatalog.filter((item) => item.category === "code-demo");
  assert.deepEqual(
    demos.map((item) => item.slug),
    ["code-demo-one", "code-demo-two"],
  );
  assert.ok(!blockCatalog.some((item) => item.slug === "webhook-payload"));
  assert.equal(existsSync("public/r/base-webhook-payload.json"), false);
  for (const demo of demos) {
    assert.equal(demo.id, `base/${demo.slug}`);
    assert.equal(demo.canonicalSlug, demo.slug);
    assert.equal(demo.formerCanonicalSlug, undefined);
    const { item, dependencies } = resolveBlockDistribution(demo);
    assert.equal(item.name, `base-${demo.slug}`);
    assert.equal(
      item.files[0].source,
      `registry/blocks/base/code-demo/${demo.slug}/${demo.slug}.tsx`,
    );
    assert.ok(dependencies.includes("shiki"));
    assert.deepEqual(item.registryDependencies.sort(), [
      "@navui/block-ui-button",
      "@navui/block-ui-tabs",
    ]);
    const payload = JSON.parse(
      readFileSync(`public/r/${item.name}.json`, "utf8"),
    );
    assert.deepEqual(
      payload.files.map((file) => [file.path, file.target, file.content]),
      item.files.map((file) => [file.source, file.target, file.content]),
    );
  }
  const two = resolveBlockDistribution(demos[1]).item;
  assert.equal(two.files[1].source, "components/code-block.tsx");
  assert.equal(two.files[1].target, "@components/blocks/code-block.tsx");
  assert.match(
    two.files[0].content,
    /from "@\/components\/blocks\/code-block"/,
  );
});

test("the new Base marketing blocks fill each requested shadcn gap once", async () => {
  const { blockImplementations } = await import("../../registry/catalog.ts");
  const { blockCategories } = await import("../../registry/categories.ts");
  const { selectBlocks } = await import("../../registry/block-selection.ts");
  for (const [category, slug] of Object.entries(shadcnOnlyMarketing)) {
    const entries = blockImplementations.filter(
      (item) =>
        item.category === category &&
        item.collection === "marketing" &&
        item.status === "published",
    );
    const shadcn = entries.filter((item) => item.implementation === "shadcn");
    assert.ok(shadcn.some((item) => item.slug === slug));
    assert.ok(
      selectBlocks(entries, { implementation: "shadcn" }).some(
        (item) => item.slug === slug,
      ),
    );
    assert.ok(
      !selectBlocks(entries, { implementation: "ui-sdk" }).some(
        (item) => item.concept === slug,
      ),
    );
    const thumbnail = blockCategories.find(
      (item) => item.id === category,
    )?.thumbnail;
    assert.ok(
      entries.some((item) => item.slug === thumbnail),
      `${category}: missing thumbnail source`,
    );
  }
});

test("existing Base concepts resolve both implementations with portable source and dependencies", async () => {
  const { blockImplementations } = await import("../../registry/catalog.ts");
  const { selectBlocks } = await import("../../registry/block-selection.ts");
  const sharedCount = blockCatalog.filter(
    (item) => item.implementation === "independent",
  ).length;
  assert.equal(sharedCount, 23);
  assert.ok(blockImplementations.length >= 89);

  for (const concept of blockCatalog.filter(
    (item) => item.status === "published",
  )) {
    const matches = blockImplementations.filter(
      (item) => item.concept === concept.concept,
    );
    const [shadcn] = selectBlocks(matches, { implementation: "shadcn" });
    const [sdk] = selectBlocks(matches, { implementation: "ui-sdk" });
    assert.equal(shadcn, concept);
    if (
      shadcnOnlyMarketing[concept.category] === concept.slug ||
      ["integration-one", "code-demo-two"].includes(concept.slug)
    ) {
      assert.equal(sdk, undefined);
      continue;
    }
    assert.ok(sdk, `${concept.slug} must resolve in the UI SDK family`);
    assert.equal(sdk.collection, shadcn.collection);
    assert.equal(sdk.category, shadcn.category);
    if (concept.implementation === "independent") assert.equal(sdk, shadcn);
    else assert.equal(sdk.registryName, `${shadcn.registryName}-ui-sdk`);

    assert.equal(sdk.logicalId, shadcn.logicalId);
    assert.equal(sdk.seriesNumber, shadcn.seriesNumber);
  }
});

test("every canonical block resolves exact, deduplicated install files and declared imports", async () => {
  const { blockImplementations } = await import("../../registry/catalog.ts");
  const knownTargets = new Map();
  const canonicalSlugs = new Set();
  for (const block of blockImplementations.filter(isRegistryItemAvailable)) {
    const { item, shared, files, dependencies } =
      resolveBlockDistribution(block);
    const slug = `${block.designSystem}/${block.canonicalSlug}`;
    assert.ok(!canonicalSlugs.has(slug), slug);
    canonicalSlugs.add(slug);
    assert.match(item.files[0].target, /^@components\/blocks\/[^/]+\.tsx$/);
    assert.equal(
      item.files[0].source,
      `registry/blocks/${block.designSystem}/${block.category}/${block.logicalId}/${block.canonicalSlug}.tsx`,
    );
    assert.equal(item.name, block.canonicalRegistryName);
    const targets = new Set(
      files.map((file) => displayInstallTarget(file.target)),
    );
    assert.equal(targets.size, files.length);
    const packages = new Set(
      dependencies.map((dep) => dep.replace(/@[^@/]+$/, "")),
    );
    for (const entry of [item, ...shared]) {
      const payload = JSON.parse(
        readFileSync(`public/r/${entry.name}.json`, "utf8"),
      );
      assert.deepEqual(payload.dependencies, entry.dependencies);
      assert.deepEqual(
        payload.registryDependencies,
        entry.registryDependencies,
      );
      assert.deepEqual(
        payload.files.map((file) => [file.path, file.target, file.content]),
        entry.files.map((file) => [file.source, file.target, file.content]),
      );
    }
    for (const file of files) {
      const previous = knownTargets.get(file.target);
      if (previous) assert.equal(previous, file.source);
      knownTargets.set(file.target, file.source);
      const target = displayInstallTarget(file.target);
      if (file.target.startsWith("@ui/")) {
        assert.notEqual(block.implementation, "ui-sdk");
        assert.equal(file.content, readFileSync(file.source, "utf8"));
      }
      for (const { fileName } of ts.preProcessFile(file.content, true, true)
        .importedFiles) {
        if (fileName.startsWith(".") || fileName.startsWith("@/")) {
          const base = fileName.startsWith(".")
            ? path.posix.join(path.posix.dirname(target), fileName)
            : fileName.slice(2);
          assert.ok(
            ["", ".ts", ".tsx", "/index.tsx", "/index.ts"].some((extension) =>
              targets.has(base + extension),
            ),
            `${target}: missing ${fileName}`,
          );
        } else {
          const pkg = fileName
            .split("/")
            .slice(0, fileName.startsWith("@") ? 2 : 1)
            .join("/");
          assert.ok(
            ["next", "react", "react-dom"].includes(pkg) || packages.has(pkg),
            `${target}: missing npm dependency ${pkg}`,
          );
          if (block.implementation === "ui-sdk")
            assert.doesNotMatch(pkg, /^@base-ui\/|^@radix-ui\//);
        }
      }
    }
    if (
      block.registryName !== block.canonicalRegistryName &&
      block.slug !== block.formerCanonicalSlug
    ) {
      const legacy = JSON.parse(
        readFileSync(`public/r/${block.registryName}.json`, "utf8"),
      );
      if (block.previousCategory) {
        const previousRoot = `@components/blocks/${block.concept}`;
        assert.deepEqual(
          legacy.files.map((file) => file.target),
          [
            `@components/blocks/${block.slug}.tsx`,
            ...block.registry.files
              .slice(1)
              .map(
                (file) => `${previousRoot}/${path.posix.basename(file.target)}`,
              ),
          ],
        );
        assert.match(
          legacy.files[0].content,
          new RegExp(` as ${block.title.replaceAll(" ", "")}`),
        );
      } else {
        assert.equal(legacy.files[0].target, block.registry.files[0].target);
      }
    }
  }
  const investor = blockImplementations.find(
    (block) => block.canonicalRegistryName === "base-investor-one",
  );
  assert.deepEqual(
    resolveBlockDistribution(investor)
      .files.map((file) => file.target)
      .sort(),
    [
      "@components/blocks/investor-one.tsx",
      "@ui/button.tsx",
      "@ui/svgs/accel.tsx",
      "@ui/svgs/salesforce.tsx",
      "@ui/svgs/y-combinator-mark.tsx",
    ],
  );
});

test("registry dependencies follow shared imports transitively and deduplicate across branches", () => {
  const cwd = process.cwd();
  const fixture = mkdtempSync(path.join(tmpdir(), "navui-registry-graph-"));
  try {
    process.chdir(fixture);
    mkdirSync("components/ui", { recursive: true });
    mkdirSync("registry/blocks", { recursive: true });
    writeFileSync(
      "registry/blocks/example.tsx",
      [
        'import { Button } from "@/components/ui/button";',
        'import { shared } from "@/components/ui/shared";',
        "export default function Example() { return <Button>{shared}</Button>; }",
      ].join("\n"),
    );
    writeFileSync(
      "components/ui/button.tsx",
      'export { shared as Button } from "./shared";',
    );
    writeFileSync(
      "components/ui/shared.tsx",
      'export { cva as shared } from "class-variance-authority";',
    );

    const example = blockCatalog.find(
      (block) => block.logicalId === "investor-one",
    );
    const result = resolveBlockDistribution({
      ...example,
      registry: {
        ...example.registry,
        files: [
          {
            source: "registry/blocks/example.tsx",
            target: "components/blocks/example.tsx",
            type: "registry:component",
          },
        ],
      },
    });

    assert.deepEqual(result.item.registryDependencies, [
      "@navui/block-ui-button",
      "@navui/block-ui-shared",
    ]);
    assert.deepEqual(
      result.shared.find((item) => item.name === "block-ui-button")
        .registryDependencies,
      ["@navui/block-ui-shared"],
    );
    assert.deepEqual(
      result.files.map((file) => file.target),
      [
        "@components/blocks/investor-one.tsx",
        "@ui/button.tsx",
        "@ui/shared.tsx",
      ],
    );
    assert.deepEqual(result.dependencies, ["class-variance-authority"]);
  } finally {
    process.chdir(cwd);
    rmSync(fixture, { recursive: true, force: true });
  }
});

test("single-block categories retain their published numbers and previous Series Two items are compatibility aliases", async () => {
  const { blockImplementations } = await import("../../registry/catalog.ts");
  const groups = Map.groupBy(
    blockCatalog,
    (block) => `${block.designSystem}/${block.category}`,
  );
  for (const [category, blocks] of groups) {
    if (blocks.length === 1)
      assert.equal(
        blocks[0].series,
        category === "base/content" ? "six" : "one",
        category,
      );
  }

  const publicNames = new Set(
    JSON.parse(readFileSync("public/r/registry.json", "utf8")).items.map(
      (item) => item.name,
    ),
  );
  for (const block of blockImplementations.filter(
    (item) => item.formerCanonicalSlug,
  )) {
    const alias = resolveBlockDistribution(block, "former").item;
    const payload = JSON.parse(
      readFileSync(`public/r/${alias.name}.json`, "utf8"),
    );
    assert.ok(publicNames.has(block.canonicalRegistryName));
    assert.ok(!publicNames.has(alias.name));
    assert.equal(
      payload.files[0].target,
      `@components/blocks/${block.formerCanonicalSlug}.tsx`,
    );
    assert.equal(payload.files[0].path, block.registry.files[0].source);
  }
});
