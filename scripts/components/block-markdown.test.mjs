import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

import {
  getBlockDocumentation,
  getBlockMarkdown,
} from "../../components/blocks/block-documentation.ts";
import { blockImplementations } from "../../registry/catalog.ts";
import { getBlockInstallCommands } from "../../registry/install.ts";

// Next enforces this marker at build time; the handler is exercised directly in Node.
register(
  `data:text/javascript,${encodeURIComponent(`
  export async function resolve(specifier, context, next) {
    if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    return next(specifier, context);
  }
`)}`,
);
const { GET } =
  await import("../../app/(site)/blocks/[designSystem]/[category]/[block]/route.ts");

function request(designSystem, category, block) {
  return GET(new Request("http://localhost"), {
    params: Promise.resolve({ designSystem, category, block }),
  });
}

test("Markdown endpoints expose the selected published block with source, commands and implementation-specific links", async () => {
  for (const slug of ["one", "two", "three", "four"].flatMap((number) => [
    `header-${number}`,
    `header-${number}-ui-sdk`,
  ])) {
    const entry = blockImplementations.find((item) => item.slug === slug);
    const response = await request("base", "header", `${slug}.md`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /text\/markdown/);
    const markdown = await response.text();
    assert.ok(markdown.includes(getBlockInstallCommands(entry).pnpm));
    assert.ok(markdown.includes(getBlockDocumentation(entry).githubUrl));
    assert.ok(markdown.includes(`https://navui.dev/preview/base/${slug}`));
    assert.ok(
      markdown.includes(`components/blocks/${entry.canonicalSlug}.tsx`),
    );
    assert.match(markdown, /components\/blocks\/logo\.tsx/);
    assert.ok(markdown.startsWith(`# ${entry.canonicalTitle}\n`));
    assert.ok(!markdown.includes("<html"));
  }
});

test("renamed blocks serve the same exact installation bundle at the new and legacy Markdown URLs", async () => {
  const canonical = await request("base", "investors", "investor-one.md");
  const legacy = await request("base", "investors", "investor-index.md");
  assert.equal(canonical.status, 200);
  assert.equal(legacy.status, 200);
  const markdown = await canonical.text();
  assert.equal(await legacy.text(), markdown);
  for (const name of ["accel", "salesforce", "y-combinator-mark"])
    assert.ok(markdown.includes(`components/ui/svgs/${name}.tsx`));
  assert.match(markdown, /components\/ui\/button\.tsx/);
  assert.match(markdown, /base-investor-one/);
});

test("moved Content blocks serve the same bundle from their former and current category URLs", async () => {
  for (const [previous, category, slug] of [
    ["one", "features", "feature-section-three"],
    ["three", "interactive-features", "interactive-feature-three"],
    ["four", "bento-grid", "bento-grid-three"],
  ]) {
    const current = await request("base", category, `${slug}.md`);
    const old = await request(
      "base",
      "content",
      `content-section-${previous}.md`,
    );
    assert.equal(current.status, 200);
    assert.equal(old.status, 200);
    const markdown = await current.text();
    assert.equal(await old.text(), markdown);
    assert.ok(markdown.includes(`@navui/base-${slug}`));
    assert.ok(markdown.includes(`components/blocks/${slug}.tsx`));
  }
});

test("first blocks serve Series One documentation at canonical and former slugs", async () => {
  for (const [category, slug] of [
    ["announcement", "announcement"],
    ["bento-grid", "bento-grid"],
    ["features", "feature-section"],
  ]) {
    const canonical = await request("base", category, `${slug}-one.md`);
    const former = await request("base", category, `${slug}-two.md`);
    assert.equal(canonical.status, 200);
    assert.equal(former.status, 200);
    const markdown = await canonical.text();
    assert.equal(await former.text(), markdown);
    assert.ok(markdown.includes(`@navui/base-${slug}-one`));
  }
});

test("Markdown endpoints reject unknown, non-Markdown, unpublished and mismatched category requests", async () => {
  for (const params of [
    ["base", "header", "missing.md"],
    ["base", "product-showcase", "product-showcase-one.md"],
    ["base", "product-showcase", "product-showcase-three.md"],
    ["base", "content", "content-section-two.md"],
    ["base", "how-it-works", "how-it-works-three.md"],
    ["base", "content", "content-section-five.md"],
    ["base", "hero", "hero-section-four.md"],
    ["base", "hero", "hero-section-five.md"],
    ["base", "header", "header-two"],
    ["base", "hero", "header-two.md"],
    ["pro", "header", "header-two.md"],
    ["unknown", "header", "header-two.md"],
    ["base", "header", "../../../package.json"],
  ]) {
    assert.equal((await request(...params)).status, 404);
  }
});

test("shared block documentation keeps one payload and source containing backticks stays fenced", () => {
  const entry = blockImplementations.find(
    (item) =>
      item.status === "published" && item.implementation === "independent",
  );
  const documentation = getBlockDocumentation(entry);
  const code = "const example = ````tsx\ncontent\n```;";
  const markdown = getBlockMarkdown({
    title: entry.title,
    documentation,
    implementation: entry.implementation,
    previewPath: `/preview/base/${entry.slug}`,
    commands: getBlockInstallCommands(entry),
    dependencies: [],
    registryDependencies: [],
    sourceFiles: [{ target: "example.tsx", code, highlightedCode: "" }],
  });
  assert.match(markdown, /Shared payload for shadcn\/ui and UI SDK/);
  assert.ok(markdown.includes(`\n\`\`\`\`\`tsx\n${code}\n\`\`\`\`\``));
  assert.ok(!documentation.pagePath.includes("implementation="));
});
