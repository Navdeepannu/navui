import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import ts from "typescript";

import { blockCatalog, componentCatalog, registryCatalog, retiredComponents, isCustomComponent, isRegistryItemAvailable, isDiscoverableComponent, getComponentRelationships } from "../../registry/catalog.ts";
import { validateBlockCatalog } from "./validate-catalog.mjs";

test("keeps the published inventory and existing Base names", () => {
  assert.equal(blockCatalog.length, 45);
  assert.ok(blockCatalog.every((item) => item.registryName === `base-${item.slug}`));
  assert.ok(componentCatalog.some(item => item.slug === 'button' && item.status === 'published'));
  assert.ok(componentCatalog.some(item => item.slug === 'tabs' && item.status === 'published'));
  for (const retired of retiredComponents) assert.ok(!componentCatalog.some(item => item.slug === retired.slug && item.status === 'published'));
  validateBlockCatalog(registryCatalog, { designSystemIds: ["base"], categoryIds: [...new Set(blockCatalog.map((item) => item.category))] });
});

test("every public import is declared, portable, and independent of demos", () => {
  for (const item of componentCatalog) {
    const closure = new Set();
    function include(entry) {
      if (closure.has(entry)) return;
      closure.add(entry);
      for (const dependency of entry.registry.registryDependencies) {
        if (!dependency.startsWith('@navui/')) continue;
        const local = componentCatalog.find(candidate => candidate.registryName === dependency.slice('@navui/'.length));
        assert.ok(local, `Unknown canonical dependency: ${dependency}`);
        include(local);
      }
    }
    include(item);
    const files = [...closure].flatMap(entry => entry.registry.files);
    const sources = new Set(files.map((file) => file.source));
    const dependencies = new Set([...closure].flatMap(entry => entry.registry.dependencies).map(dep => dep.includes('@', 1) ? dep.slice(0, dep.lastIndexOf('@')) : dep));
    for (const file of item.registry.files) {
      assert.doesNotMatch(file.source, /examples|\.demo\./);
      const code = readFileSync(file.source, "utf8");
      const ast = ts.createSourceFile(file.source, code, ts.ScriptTarget.Latest, true);
      for (const node of ast.statements) {
        if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier)) continue;
        const specifier = node.moduleSpecifier.text;
        if (specifier.startsWith(".")) {
          const base = path.posix.join(path.posix.dirname(file.source), specifier);
          assert.ok([".ts", ".tsx"].some(extension => sources.has(base + extension)), `${item.slug}: missing supporting file ${specifier}`);
        } else if (specifier.startsWith("@/")) {
          assert.ok(sources.has(`${specifier.slice(2)}.tsx`), `${item.slug}: hidden local dependency ${specifier}`);
        } else {
          const dependency = specifier.startsWith("@") ? specifier.split("/").slice(0, 2).join("/") : specifier.split("/")[0];
          assert.ok(dependency === "react" || dependencies.has(dependency), `${item.slug}: undeclared npm dependency ${dependency}`);
        }
      }
    }
    assert.ok(item.registry.files.some((file) => file.target.endsWith("/LICENSE")));
    assert.ok(readFileSync(item.preview, "utf8").length);
    for (const example of item.examples) assert.ok(readFileSync(example.source, "utf8").length);
  }
});

test("generated payloads preserve available source without exposing archived items in the public index", () => {
  const names = new Set(registryCatalog.filter(isRegistryItemAvailable).map((item) => item.registryName));
  for (const filename of readdirSync("public/r")) {
    if (!filename.endsWith(".json") || filename === "registry.json") continue;
    assert.ok(names.has(filename.slice(0, -5)), `Stale registry output: ${filename}`);
  }
  const publicIndex = JSON.parse(readFileSync("public/r/registry.json", "utf8"));
  assert.deepEqual(publicIndex.items.map(item => item.name), registryCatalog.filter(item => item.status === "published").map(item => item.registryName));
  for (const item of componentCatalog.filter(isRegistryItemAvailable)) {
    const payload = JSON.parse(readFileSync(`public/r/${item.registryName}.json`, "utf8"));
    assert.deepEqual(payload.dependencies, [...item.registry.dependencies]);
    assert.equal(payload.files.length, item.registry.files.length);
    for (const file of item.registry.files) {
      const generated = payload.files.find((entry) => entry.target === file.target);
      assert.ok(generated, `${item.slug}: missing generated file ${file.target}`);
      assert.equal(generated.content, readFileSync(file.source, "utf8"));
    }
  }
});

test("shared targets reject conflicting source and missing shared declarations", () => {
  const first = structuredClone(componentCatalog.find((item) => item.slug === "expandable-card"));
  const second = structuredClone(componentCatalog.find((item) => item.slug === "magnetic-button"));
  const options = { designSystemIds: ["base"], categoryIds: [] };
  assert.doesNotThrow(() => validateBlockCatalog([first, second], options));
  const helper = second.registry.files.find((file) => file.target.endsWith("/LICENSE"));
  helper.source = "registry/components/conflicting-button.tsx";
  assert.throws(() => validateBlockCatalog([first, second], options), /duplicate install target/);
  helper.source = first.registry.files.find((file) => file.target.endsWith("/LICENSE")).source;
  helper.shared = false;
  assert.throws(() => validateBlockCatalog([first, second], options), /duplicate install target/);
});

test('form batch publishes canonical SDK dependencies', () => {
  for (const name of ['field', 'input', 'select', 'checkbox', 'switch', 'textarea', 'radio-group', 'combobox', 'popover', 'tooltip', 'menu']) {
    const item = componentCatalog.find(item => item.registryName === name);
    assert.equal(item?.status, 'published', `${name} must be discoverable and distributable`);
    assert.ok(item.registry.dependencies.includes('@ui-sdk/react@0.1.0-beta.17'));
    assert.ok(item.registry.dependencies.includes('@ui-sdk/core@0.1.0-beta.17'));
    assert.ok(item.examples.length > 0, `${name} needs a useful state example`);
  }
  assert.ok(!componentCatalog.some(item => item.slug === 'package-manager-command'));
  assert.ok(componentCatalog.some(item => item.slug === 'segment-spotlight' && item.status === 'archived'));
});

test("experiment discovery preserves canonical routes and install names", () => {
  const experiments = componentCatalog.filter(isCustomComponent);
  for (const slug of ["animated-numbers", "contribution-graph", "keyboard-shortcut", "magnetic-button", "proximity-nav", "rail-nav", "segment-spotlight"]) {
    const item = experiments.find(item => item.slug === slug);
    assert.ok(item, slug);
    assert.equal(item.id, `components/${slug}`);
    assert.equal(item.registryName, slug);
  }
  for (const slug of ["button", "switch", "select", "tabs"]) {
    const item = componentCatalog.find(item => item.slug === slug);
    assert.ok(item && !isCustomComponent(item));
  }
});


test("collection policy archives weak compositions and retains direct-URL reference primitives", () => {
  assert.deepEqual(componentCatalog.filter(item => isDiscoverableComponent(item) && isCustomComponent(item)).map(item => item.slug), [
    "animated-numbers", "contribution-graph",
    "magnetic-button", "proximity-nav", "rail-nav", "rich-text-editor",
  ]);
  for (const slug of ["ai-review-workspace", "reasoning-trail", "search-filter-builder", "segment-spotlight", "expandable-card", "keyboard-shortcut"]) {
    const item = componentCatalog.find(item => item.slug === slug);
    assert.equal(item.status, "archived");
    assert.ok(isRegistryItemAvailable(item));
    assert.ok(!isDiscoverableComponent(item));
    assert.ok(retiredComponents.some(item => item.slug === slug));
    for (const foundation of getComponentRelationships(item).foundations) {
      assert.ok(!getComponentRelationships(foundation).compositions.some(item => item.slug === slug));
    }
  }
  for (const slug of ["resizable", "scroll-area", "progress", "collapsible"]) {
    const item = componentCatalog.find(item => item.slug === slug);
    assert.equal(item.status, "published");
    assert.ok(isRegistryItemAvailable(item));
    assert.ok(!isDiscoverableComponent(item));
  }
});


test("builtWith relationships name real declared imports and link only to published docs", () => {
  for (const item of componentCatalog) {
    const code = item.registry.files.map(file => readFileSync(file.source, "utf8")).join("\n");
    for (const slug of item.builtWith ?? []) {
      assert.ok(item.registry.registryDependencies.includes(`@navui/${slug}`), `${item.slug}: ${slug} is not a registry dependency`);
      assert.ok(code.includes(`"@/registry/components/${slug}"`) || code.includes(`"./${slug}"`) || code.includes(`'./${slug}'`), `${item.slug}: ${slug} is not imported`);
    }
    const { foundations, compositions } = getComponentRelationships(item);
    assert.ok([...foundations, ...compositions].every(item => item.status === "published"));
  }
});

test("Header One routes and install payloads resolve to the selected family", async () => {
  const { blockImplementations } = await import("../../registry/catalog.ts");
  const { selectBlocks, readBlockSelection } = await import("../../registry/block-selection.ts");
  const headers = blockImplementations.filter(item => item.concept === "header-one");
  assert.deepEqual(selectBlocks(headers, {}).map(item => item.registryName), ["base-header-one"]);
  const [base] = selectBlocks(headers, readBlockSelection({ collection: "marketing", implementation: "shadcn" }));
  const [sdk] = selectBlocks(headers, readBlockSelection({ collection: "marketing", implementation: "ui-sdk" }));
  assert.equal(sdk.registryName, "base-header-one-ui-sdk");
  assert.deepEqual(selectBlocks(headers, { collection: "product" }), []);
  assert.deepEqual(selectBlocks(headers.map(header => ({ ...header, status: "draft" })), {}), []);
  assert.ok(base.registry.dependencies.includes("@base-ui/react"));
  assert.deepEqual(base.registry.registryDependencies, ["button"]);
  assert.ok(sdk.registry.dependencies.includes("@ui-sdk/react@0.1.0-beta.17"));
  assert.deepEqual(sdk.registry.registryDependencies, []);
  for (const item of headers) {
    const payload = JSON.parse(readFileSync(`public/r/${item.registryName}.json`, "utf8"));
    assert.ok(payload.files.some(file => file.target.endsWith("/header-one-shared.tsx")));
    assert.ok(payload.files.every(file => file.target.startsWith("components/blocks/base/header/")));
    assert.deepEqual(payload.registryDependencies, [...item.registry.registryDependencies]);
  }
});

test("archived Hero One is absent from both families and retains its unlisted payload", async () => {
  const { blockImplementations } = await import("../../registry/catalog.ts");
  const { selectBlocks, readBlockSelection } = await import("../../registry/block-selection.ts");
  const heroes = blockImplementations.filter(item => item.category === "hero");
  const shadcn = selectBlocks(heroes, { implementation: "shadcn" });
  const sdk = selectBlocks(heroes, { implementation: "ui-sdk" });
  assert.equal(shadcn.length, 3);
  assert.equal(sdk.length, 3);
  assert.ok([...shadcn, ...sdk].every(item => item.slug !== "hero-section-one"));
  const archived = heroes.find(item => item.slug === "hero-section-one");
  assert.equal(archived.status, "archived");
  assert.equal(archived.registry.unlisted, true);
  const publicIndex = JSON.parse(readFileSync("public/r/registry.json", "utf8"));
  assert.ok(publicIndex.items.every(item => item.name !== archived.registryName));
  assert.equal(readBlockSelection({ implementation: "independent" }).implementation, undefined);
  const payload = JSON.parse(readFileSync("public/r/base-hero-section-one.json", "utf8"));
  assert.deepEqual(payload.dependencies, []);
  assert.deepEqual(payload.registryDependencies, []);
  assert.deepEqual(payload.files.map(file => file.target), ["components/blocks/base/hero/hero-section-one.tsx"]);
});

test("every Base concept resolves both implementations with portable source and dependencies", async () => {
  const { blockImplementations } = await import("../../registry/catalog.ts");
  const { selectBlocks } = await import("../../registry/block-selection.ts");
  const sharedCount = blockCatalog.filter(item => item.implementation === "independent").length;
  assert.equal(sharedCount, 20);
  assert.equal(blockImplementations.length, 70);

  for (const concept of blockCatalog.filter(item => item.status === "published")) {
    const matches = blockImplementations.filter(item => item.concept === concept.concept);
    const [shadcn] = selectBlocks(matches, { implementation: "shadcn" });
    const [sdk] = selectBlocks(matches, { implementation: "ui-sdk" });
    assert.equal(shadcn, concept);
    assert.ok(sdk, `${concept.slug} must resolve in the UI SDK family`);
    assert.equal(sdk.collection, shadcn.collection);
    assert.equal(sdk.category, shadcn.category);
    if (concept.implementation === "independent") assert.equal(sdk, shadcn);
    else assert.equal(sdk.registryName, `${shadcn.registryName}-ui-sdk`);

    const payload = JSON.parse(readFileSync(`public/r/${sdk.registryName}.json`, "utf8"));
    assert.deepEqual(payload.dependencies ?? [], [...sdk.registry.dependencies]);
    assert.deepEqual(payload.registryDependencies ?? [], []);
    const files = new Map(payload.files.map(file => [file.target, file.content]));
    const packageNames = (payload.dependencies ?? []).map(dependency =>
      dependency.includes("@", 1) ? dependency.slice(0, dependency.lastIndexOf("@")) : dependency,
    );
    for (const [target, source] of files) {
      const { importedFiles } = ts.preProcessFile(source, true, true);
      for (const { fileName } of importedFiles) {
        if (fileName.startsWith(".")) {
          const base = path.posix.join(path.posix.dirname(target), fileName);
          assert.ok([".ts", ".tsx"].some(extension => files.has(base + extension)), `${target} cannot resolve ${fileName} after installation`);
          continue;
        }
        assert.doesNotMatch(fileName, /^@\/|^@base-ui\/|^@radix-ui\//, target);
        const packageName = fileName.split("/").slice(0, fileName.startsWith("@") ? 2 : 1).join("/");
        assert.ok(["next", "react", "react-dom"].includes(packageName) || packageNames.includes(packageName), `${target} does not declare ${packageName}`);
      }
    }
  }
});
