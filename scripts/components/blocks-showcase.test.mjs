import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { createAgent } from "@ui-sdk/react/agent";
import { BlockThumbnail } from "../../components/blocks/block-thumbnail.tsx";
import { BlockSelectionControls } from "../../components/blocks/block-selection.tsx";
import { BlockShowcaseTabs } from "../../components/blocks/block-showcase-tabs.tsx";
import { getFilteredCategoryItems } from "../../components/library/library-navigation.tsx";
import { getBlockInstallCommands } from "../../registry/install.ts";

let root, host;
const originalObserver = globalThis.IntersectionObserver;
const agent = createAgent();
async function mount(element) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(() => root.render(element));
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 35));
  });
}
afterEach(async () => {
  if (root) await act(() => root.unmount());
  host?.remove();
  root = null;
  globalThis.IntersectionObserver = originalObserver;
});

test("thumbnail documents mount near the viewport, prohibit scripts and unload when offscreen", async () => {
  let update,
    disconnected = false;
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      update = callback;
    }
    observe() {}
    disconnect() {
      disconnected = true;
    }
  };
  await mount(
    h(BlockThumbnail, {
      path: "/preview/thumbnails/base/header-three",
      title: "Header Three",
    }),
  );
  assert.equal(host.querySelector("iframe"), null);
  await act(() => update([{ isIntersecting: true }]));
  const frame = host.querySelector("iframe");
  assert.equal(frame.getAttribute("sandbox"), "allow-same-origin");
  assert.equal(
    frame.getAttribute("src"),
    "/preview/thumbnails/base/header-three/light",
  );
  assert.equal(frame.tabIndex, -1);
  await act(() => update([{ isIntersecting: false }]));
  assert.equal(host.querySelector("iframe"), null);
  await act(() => root.unmount());
  root = null;
  assert.ok(disconnected);
});

test("discovery filters preserve the other URL selections and expose one active link per group", async () => {
  await mount(
    h(BlockSelectionControls, {
      system: "base",
      path: "/blocks/base",
      selection: { collection: "marketing", implementation: "ui-sdk" },
    }),
  );
  for (const nav of host.querySelectorAll("nav"))
    assert.equal(nav.querySelectorAll('[aria-current="true"]').length, 1);
  const pro = [...host.querySelectorAll("a")].find(
    (link) => link.textContent === "Pro",
  );
  assert.equal(
    pro.getAttribute("href"),
    "/blocks/pro?collection=marketing&implementation=ui-sdk",
  );
  const product = [...host.querySelectorAll("a")].find(
    (link) => link.textContent === "Product",
  );
  assert.equal(
    product.getAttribute("href"),
    "/blocks/base?collection=product&implementation=ui-sdk",
  );
});

test("category navigation ignores a stale implementation restriction but retains the URL context", () => {
  const navigation = {
    title: "Categories",
    items: [
      { title: "All categories", href: "/blocks/base" },
      {
        title: "Features",
        href: "/blocks/base/features",
        category: "features",
      },
    ],
    blocks: [
      {
        concept: "one",
        category: "features",
        collection: "marketing",
        implementation: "shadcn",
        status: "published",
      },
    ],
  };
  const filters = { implementation: "ui-sdk", collection: "marketing" };
  assert.equal(
    getFilteredCategoryItems(navigation, "/blocks/base", filters).length,
    1,
  );
  const items = getFilteredCategoryItems(
    navigation,
    "/blocks/base/features",
    filters,
  );
  assert.equal(items.length, 2);
  assert.equal(items[1].count, 1);
  assert.equal(
    items[1].href,
    "/blocks/base/features?collection=marketing&implementation=ui-sdk",
  );
});

test("only real implementations are offered and SDK viewport controls remain agent-operable", async () => {
  const presentation = {
    blockId: "base/example",
    implementation: "shadcn",
    previewPath: "/preview/base/example",
    commands: getBlockInstallCommands({ registryName: "base-example" }),
    sourceFiles: [],
    dependencies: [],
    registryDependencies: [],
  };
  await mount(
    h(BlockShowcaseTabs, {
      ...presentation,
      title: "Example",
      initialFamily: "ui-sdk",
      presentations: [presentation],
    }),
  );
  assert.ok(
    host.querySelector(
      'button[aria-label="Example implementation: shadcn/ui"]',
    ),
  );
  const trigger = host.querySelector('[data-slot="dropdown-menu-trigger"]');
  await act(() => trigger.click());
  const options = [...document.querySelectorAll('[role="menuitemradio"]')];
  assert.deepEqual(
    options.map((item) => item.textContent),
    ["shadcn/ui"],
  );
  await act(() => options[0].click());
  const group = agent
    .snapshot()
    .find((entry) => !entry.offPage && entry.label === "Preview width");
  assert.ok(group);
  const mobile = agent.snapshot().find(entry => !entry.offPage && entry.component === "toggle" && entry.label === "Mobile preview");
  assert.ok(mobile);
  let pending;
  await act(async () => {
    pending = agent.act({
      steps: [{ ref: mobile.ref, action: "setPressed", args: [true] }],
    });
    await new Promise((resolve) => setTimeout(resolve, 35));
  });
  const result = await pending;
  assert.equal(result.ok, true, result.error?.message);
  assert.equal(
    host
      .querySelector('button[aria-label="Mobile preview"]')
      .getAttribute("aria-pressed"),
    "true",
  );
  assert.match(host.querySelector("iframe").parentElement.style.width, /392px/);
});
