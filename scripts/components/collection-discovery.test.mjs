import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";

import { ComponentExplorer } from "../../components/catalog/component-explorer.tsx";
import {
  componentCatalog,
  isCustomComponent,
  isDiscoverableComponent,
} from "../../registry/catalog.ts";
import {
  getComponentDefinition,
  getComponentPreview,
  getComponentPreviewSlugs,
} from "../../registry/component-previews.ts";

globalThis.IntersectionObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
let root, host;
async function settle(fn) {
  await act(async () => {
    await fn?.();
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
}
afterEach(async () => {
  if (root) await act(() => root.unmount());
  host?.remove();
  root = null;
});

test("overview shows the six originals without local search and discloses only discoverable primitives", async () => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  const items = componentCatalog
    .filter(isDiscoverableComponent)
    .map((item) => ({ ...item, custom: isCustomComponent(item) }));
  await settle(() => root.render(h(ComponentExplorer, { items })));
  assert.equal(
    host.querySelectorAll("li:not([hidden]) [data-gallery-documentation]")
      .length,
    6,
  );
  assert.equal(
    host
      .querySelector("#primitives > h2 > button")
      .getAttribute("aria-expanded"),
    "false",
  );
  assert.doesNotMatch(host.textContent, /Custom Components/);
  await settle(() => host.querySelector("#primitives > h2 > button").click());
  assert.ok(host.querySelector('a[href="/components/button"]'));
  assert.ok(host.querySelector('a[href="/components/magnetic-button"]'));
  assert.ok(host.querySelector('a[href="/components/rich-text-editor"]'));
  assert.equal(host.querySelector('input[type="search"]'), null);
  assert.doesNotMatch(
    host.textContent,
    /Search components|primitive references/,
  );
  for (const slug of [
    "formatting-toolbar",
    "expandable-card",
    "keyboard-shortcut",
    "segment-spotlight",
    "ai-review-workspace",
    "reasoning-trail",
    "search-filter-builder",
    "resizable",
    "scroll-area",
    "progress",
    "collapsible",
  ]) {
    assert.equal(
      host.querySelector(`a[href="/components/${slug}"]`),
      null,
      slug,
    );
  }
  await settle(() => host.querySelector("#primitives > h2 > button").click());
  assert.equal(
    host
      .querySelector("#primitives > h2 > button")
      .getAttribute("aria-expanded"),
    "false",
  );
  assert.equal(
    host.querySelectorAll("li:not([hidden]) [data-gallery-documentation]")
      .length,
    6,
  );
});

test("documentation and preview lookups preserve published routes while excluding retired routes and examples", () => {
  const slugs = getComponentPreviewSlugs();
  for (const item of componentCatalog) {
    const published = item.status === "published";
    assert.equal(!!getComponentDefinition(item.slug), published, item.slug);
    assert.equal(!!getComponentPreview(item.slug), published, item.slug);
    assert.equal(slugs.includes(item.slug), published, item.slug);
    for (const example of item.examples) {
      const slug = `${item.slug}--${example.id}`;
      assert.equal(!!getComponentPreview(slug), published, slug);
      assert.equal(slugs.includes(slug), published, slug);
    }
  }
});
