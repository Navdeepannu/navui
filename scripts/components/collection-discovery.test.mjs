import assert from "node:assert/strict";
import { test, afterEach } from "node:test";
import { createElement as h, act } from "react";
import { createRoot } from "react-dom/client";
import { createAgent } from "@ui-sdk/react/agent";
import { ComponentExplorer } from "../../components/catalog/component-explorer.tsx";
import { componentCatalog, isDiscoverableComponent, isCustomComponent } from "../../registry/catalog.ts";
import { getComponentDefinition, getComponentPreview, getComponentPreviewSlugs } from "../../registry/component-previews.ts";

globalThis.IntersectionObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
const agent = createAgent();
let root, host;
async function settle(fn) {
  await act(async () => { await fn?.(); await new Promise(resolve => setTimeout(resolve, 40)); });
}
afterEach(async () => {
  if (root) await act(() => root.unmount());
  host?.remove();
  root = null;
});
async function search(value) {
  const input = agent.snapshot().find(item => item.component === "input" && item.label === "Search components");
  assert.ok(input, "search remains named and available to the documentation inspector");
  let result;
  await settle(() => { agent.act({ steps: [{ ref: input.ref, action: "setValue", args: [value] }] }).then(next => { result = next; }); });
  const deadline = Date.now() + 2500;
  while (!result && Date.now() < deadline) await settle();
  assert.equal(result?.ok, true, result?.error?.message);
}

test("overview prioritizes six originals, discloses primitives and searches only the active browsing collection", async () => {
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
  const items = componentCatalog.filter(isDiscoverableComponent).map(item => ({ ...item, custom: isCustomComponent(item) }));
  await settle(() => root.render(h(ComponentExplorer, { items })));
  assert.equal(host.querySelectorAll('li:not([hidden]) [data-gallery-documentation]').length, 6);
  assert.equal(host.querySelector("#primitives > h2 > button").getAttribute("aria-expanded"), "false");
  assert.doesNotMatch(host.textContent, /Custom Components/);
  await settle(() => host.querySelector("#primitives > h2 > button").click());
  assert.ok(host.querySelector('a[href="/components/button"]'));
  await search("Button");
  assert.ok(host.querySelector('a[href="/components/magnetic-button"]'));
  assert.ok(host.querySelector('a[href="/components/button"]'));
  assert.equal(host.querySelector("#primitives > h2 > button").getAttribute("aria-expanded"), "true");
  await search("Rich Text Editor");
  const editorLinks = host.querySelectorAll('li:not([hidden]) [data-gallery-documentation]');
  assert.equal(editorLinks.length, 1);
  assert.equal(editorLinks[0].getAttribute("href"), "/components/rich-text-editor");
  for (const query of ["Formatting Toolbar", "Expandable Card", "Keyboard Shortcut", "Segment Spotlight", "AI Review Workspace", "Reasoning Trail", "Search Filter Builder", "Resizable", "Scroll Area", "Progress", "Collapsible"]) {
    await search(query);
    assert.equal(host.querySelectorAll('li:not([hidden]) [data-gallery-documentation]').length, 0, query);
    assert.match(host.textContent, /No matching components/);
  }
  await search("");
  assert.equal(host.querySelectorAll('li:not([hidden]) [data-gallery-documentation]').length, 6);
  assert.equal(host.querySelector("#primitives > h2 > button").getAttribute("aria-expanded"), "false");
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
