import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";
import test from "node:test";

import { getApplicationSearch } from "../../components/library/application-navigation.ts";
import { getLibraryNavigation } from "../../components/library/library-navigation-data.ts";
import { getBlockDefinition } from "../../registry/blocks.ts";
import { blockCatalog } from "../../registry/catalog.ts";
import {
  blockCategories,
  isBlockCategoryId,
} from "../../registry/categories.ts";

register(
  `data:text/javascript,${encodeURIComponent('export async function resolve(specifier, context, next) { if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true }; return next(specifier, context); }')}`,
);
const { default: categoryPage, generateStaticParams: categoryParams } =
  await import("../../app/(site)/blocks/[designSystem]/[category]/page.tsx");
const { default: previewPage, generateStaticParams: previewParams } =
  await import("../../app/preview/[designSystem]/[slug]/page.tsx");
const { default: thumbnailPage, generateStaticParams: thumbnailParams } =
  await import("../../app/preview/thumbnails/[designSystem]/[slug]/[theme]/page.tsx");
const { GET: markdown } =
  await import("../../app/(site)/blocks/[designSystem]/[category]/[block]/route.ts");

const removed = [
  {
    category: "product-showcase",
    slugs: [
      "product-showcase-one",
      "product-showcase-two",
      "product-showcase-three",
      "deployment-inspector",
      "content-section-two",
    ],
  },
  {
    category: "use-cases",
    slugs: ["use-case-one", "use-case-two", "release-use-cases"],
  },
  {
    category: "description-list",
    slugs: [
      "description-list-one",
      "description-list-two",
      "release-specification",
    ],
  },
];
const isNotFound = (error) => error.digest === "NEXT_HTTP_ERROR_FALLBACK;404";

test("removed categories have no sources, catalog entries, registry payloads or discovery links", () => {
  const navigation = getLibraryNavigation("blocks");
  const destinations = getApplicationSearch().flatMap((group) => group.items);
  for (const { category, slugs } of removed) {
    assert.equal(isBlockCategoryId(category), false);
    assert.ok(!blockCategories.some((entry) => entry.id === category));
    assert.ok(!blockCatalog.some((entry) => entry.category === category));
    assert.equal(existsSync(`registry/blocks/base/${category}`), false);
    assert.ok(
      !navigation.items.some((entry) => entry.href.includes(`/${category}`)),
    );
    assert.ok(
      !destinations.some((entry) => entry.href.includes(`/${category}`)),
    );
    for (const slug of slugs) {
      assert.equal(getBlockDefinition("base", slug), undefined);
      assert.equal(existsSync(`public/r/base-${slug}.json`), false);
      for (const file of ["registry.json", "public/r/registry.json"])
        assert.ok(
          !JSON.parse(readFileSync(file, "utf8")).items.some(
            (item) => item.name === `base-${slug}`,
          ),
        );
    }
  }
});

test("category, preview, thumbnail and legacy Markdown routes for removed blocks return 404", async () => {
  const categories = categoryParams();
  const previews = previewParams();
  const thumbnails = thumbnailParams();
  for (const { category, slugs } of removed) {
    assert.ok(!categories.some((params) => params.category === category));
    for (const designSystem of ["base", "pro"])
      await assert.rejects(
        () =>
          categoryPage({
            params: Promise.resolve({ designSystem, category }),
            searchParams: Promise.resolve({}),
          }),
        isNotFound,
      );
    for (const slug of slugs) {
      assert.ok(!previews.some((params) => params.slug === slug));
      assert.ok(!thumbnails.some((params) => params.slug === slug));
      await assert.rejects(
        () =>
          previewPage({
            params: Promise.resolve({ designSystem: "base", slug }),
          }),
        isNotFound,
      );
      await assert.rejects(
        () =>
          thumbnailPage({
            params: Promise.resolve({
              designSystem: "base",
              slug,
              theme: "light",
            }),
          }),
        isNotFound,
      );
      assert.equal(
        (
          await markdown(new Request("https://navui.dev"), {
            params: Promise.resolve({
              designSystem: "base",
              category,
              block: `${slug}.md`,
            }),
          })
        ).status,
        404,
      );
    }
  }
});
