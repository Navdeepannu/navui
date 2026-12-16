import { readdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { designSystems } from "../../config/design-systems.ts";
import {
  resolveBlockDistribution,
  resolveIllustrationDistribution,
} from "../../registry/block-distribution.ts";
import {
  isRegistryItemAvailable,
  registryCatalog,
} from "../../registry/catalog.ts";
import { blockCategories } from "../../registry/categories.ts";
import { illustrationCatalog } from "../../registry/illustration-catalog.ts";
import { pageCategories } from "../../registry/page-categories.ts";
import { validateBlockCatalog } from "./validate-catalog.mjs";

validateBlockCatalog(registryCatalog, {
  designSystemIds: designSystems.map((system) => system.id),
  categoryIds: blockCategories.map((category) => category.id),
  pageCategoryIds: pageCategories.map((category) => category.id),
});

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "navui",
  homepage: "https://navui.dev",
  items: [],
};
const payloads = new Map();
const listed = new Set();
const checkOnly = process.argv.includes("--check");
const sourceOnly = process.argv.includes("--source-only");
if (process.argv.includes("--only"))
  throw new Error("Use --only=item-name,legacy-item-name.");
const scopeArgument = process.argv.find((argument) =>
  argument.startsWith("--only="),
);
const scope = scopeArgument
  ? new Set(scopeArgument.slice("--only=".length).split(","))
  : null;
if (scope && [...scope].some((name) => !/^[a-z0-9][a-z0-9-]*$/.test(name))) {
  throw new Error("--only requires comma-separated registry item names.");
}

const payloadDir = "public/r";

function addItem(item, isListed) {
  const {
    name,
    type,
    title,
    description,
    dependencies,
    registryDependencies,
    meta,
  } = item;
  const files = item.files.map(({ source, target, type, content }) => ({
    path: source,
    content,
    type,
    target,
  }));
  const payload = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    title,
    description,
    dependencies,
    registryDependencies,
    files,
    type,
    ...(meta && { meta }),
  };
  const existing = payloads.get(item.name);
  if (existing && JSON.stringify(existing) !== JSON.stringify(payload)) {
    throw new Error(`Conflicting registry definitions for "${item.name}".`);
  }
  if (!existing) {
    payloads.set(item.name, payload);
    registry.items.push({
      name,
      type,
      title,
      description,
      dependencies,
      registryDependencies,
      ...(meta && { meta }),
      files: files.map(({ path, target, type }) => ({ path, target, type })),
    });
  }
  if (isListed) listed.add(item.name);
}

const illustrationNames = new Set(
  illustrationCatalog.map((item) => item.registryName),
);
const addSharedItem = (item) => {
  if (!illustrationNames.has(item.name)) addItem(item, false);
};

for (const block of registryCatalog.filter(isRegistryItemAvailable)) {
  if ("designSystem" in block && block.designSystem === "pro") continue;
  if (
    block.registry.type === "registry:block" &&
    "canonicalRegistryName" in block
  ) {
    const canonical = resolveBlockDistribution(block);
    addItem(canonical.item, block.status === "published");
    canonical.shared.forEach(addSharedItem);
    if (block.collection === "page") {
      for (const name of block.legacyRegistryNames ?? []) {
        const former = name === "base-customer-story-two";
        const legacy = name === "base-release-handoff-story";
        const exportName = legacy
          ? "ReleaseHandoffStory"
          : former
            ? "CustomerStoryTwo"
            : "CustomerStoryOne";
        const target = legacy
          ? "components/blocks/base/customer-story/release-handoff-story.tsx"
          : `@components/blocks/customer-story-${former ? "two" : "one"}.tsx`;
        const exports =
          exportName === "CustomerStoryOne"
            ? "default, CustomerStoryOne"
            : `default, CustomerStoryOne as ${exportName}`;
        addItem(
          {
            ...canonical.item,
            name,
            dependencies: [],
            registryDependencies: [`@navui/${canonical.item.name}`],
            files: [
              {
                source: block.registry.files[0].source,
                target,
                type: "registry:component",
                content: `export { ${exports} } from "@/components/pages/customer-story-one";\n`,
              },
            ],
          },
          false,
        );
      }
    }

    if (block.formerCanonicalSlug) {
      const former = resolveBlockDistribution(block, "former");
      addItem(former.item, false);
      former.shared.forEach(addSharedItem);
    }

    if (
      block.registryName !== canonical.item.name &&
      block.slug !== block.formerCanonicalSlug
    ) {
      const legacy = resolveBlockDistribution(block, "legacy");
      addItem(legacy.item, false);
      legacy.shared.forEach(addSharedItem);
    }
  } else if (block.collection === "illustration") {
    const resolved = resolveIllustrationDistribution(block);
    addItem(resolved.item, block.status === "published");
    resolved.shared.forEach(addSharedItem);
  } else {
    addItem(
      {
        name: block.registryName,
        type: block.registry.type,
        title: block.title,
        description: block.description,
        dependencies: [...block.registry.dependencies],
        registryDependencies: [...block.registry.registryDependencies],
        files: await Promise.all(
          block.registry.files.map(async (file) => ({
            ...file,
            content: await readFile(file.source, "utf8"),
          })),
        ),
      },
      block.status === "published",
    );
  }
}

async function output(file, data, prettyNewline = true) {
  if (scope && Array.isArray(data.items)) {
    // Scoped rebuilds preserve unrelated generated entries, including local drift.
    const previous = JSON.parse(await readFile(file, "utf8"));
    const items = previous.items.filter((item) => !scope.has(item.name));
    // Insert regenerated items beside their catalog neighbors without moving
    // existing unrelated entries (a former alias may now be a real block).
    for (const [index, item] of data.items.entries()) {
      if (!scope.has(item.name)) continue;
      const next = data.items
        .slice(index + 1)
        .find((candidate) =>
          items.some((entry) => entry.name === candidate.name),
        );
      const position = next
        ? items.findIndex((entry) => entry.name === next.name)
        : items.length;
      items.splice(position, 0, item);
    }
    data = {
      ...previous,
      items,
    };
  }
  const contents = JSON.stringify(data, null, 2) + (prettyNewline ? "\n" : "");
  if (!checkOnly) {
    await writeFile(file, contents);
    return;
  }
  if ((await readFile(file, "utf8").catch(() => "")) !== contents) {
    console.error(`${file} is out of date. Run pnpm run registry:build.`);
    process.exitCode = 1;
  }
}

await output("registry.json", registry);
if (!sourceOnly) {
  await output(path.join(payloadDir, "registry.json"), {
    ...registry,
    items: registry.items.filter((item) => listed.has(item.name)),
  });
  for (const [name, item] of payloads)
    if (!scope || scope.has(name))
      await output(path.join(payloadDir, `${name}.json`), item, false);
  for (const filename of await readdir(payloadDir)) {
    if (
      filename === "registry.json" ||
      !filename.endsWith(".json") ||
      payloads.has(filename.slice(0, -5)) ||
      (scope && !scope.has(filename.slice(0, -5)))
    )
      continue;
    if (checkOnly) {
      console.error(`Stale registry payload: ${filename}`);
      process.exitCode = 1;
    } else {
      await unlink(path.join(payloadDir, filename));
    }
  }
}

if (!sourceOnly) {
  const { generateDiscovery } = await import("./discovery.mjs");
  await generateDiscovery(checkOnly);
}
