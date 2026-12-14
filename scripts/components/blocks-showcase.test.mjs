import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { createAgent } from "@ui-sdk/react/agent";

import { BlockCategoryCard } from "../../components/blocks/block-category-card.tsx";
import { BlockSelectionControls } from "../../components/blocks/block-selection.tsx";
import { BlockShowcaseTabs } from "../../components/blocks/block-showcase-tabs.tsx";
import { BlockThumbnail } from "../../components/blocks/block-thumbnail.tsx";
import {
  getFilteredCategoryItems,
  LibraryNavigation,
} from "../../components/library/library-navigation.tsx";
import { getBlockInstallCommands } from "../../registry/install.ts";

let root, host;
const originalObserver = globalThis.IntersectionObserver;
const originalResizeObserver = globalThis.ResizeObserver;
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
  globalThis.ResizeObserver = originalResizeObserver;
});

test("thumbnail documents mount near the viewport, prohibit scripts and stay mounted offscreen", async () => {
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
  assert.equal(host.querySelector("iframe"), frame);
  await act(() => update([{ isIntersecting: true }]));
  assert.equal(host.querySelector("iframe"), frame);
  await act(() => root.unmount());
  root = null;
  assert.ok(disconnected);
});

test("compact discovery menus preserve URL selections and expose one checked choice per group", async () => {
  await mount(
    h(BlockSelectionControls, {
      system: "base",
      path: "/blocks/base",
      selection: { collection: "marketing", implementation: "ui-sdk" },
    }),
  );
  const labels = [
    [
      "Design: Base",
      "Pro",
      "/blocks/pro?collection=marketing&implementation=ui-sdk",
    ],
    [
      "Blocks: Marketing",
      "Product",
      "/blocks/base?collection=product&implementation=ui-sdk",
    ],
    [
      "Library: UI SDK",
      "shadcn/ui",
      "/blocks/base?collection=marketing&implementation=shadcn",
    ],
  ];
  for (const [label, choice, href] of labels) {
    await act(() =>
      host.querySelector(`button[aria-label="${label}"]`).click(),
    );
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 35));
    });
    assert.equal(
      document.querySelectorAll('[role="menuitemradio"][aria-checked="true"]')
        .length,
      1,
    );
    assert.equal(
      document
        .querySelector(`[role="menuitemradio"][aria-label="${choice}"]`)
        .getAttribute("href"),
      href,
    );
    const destination = document.querySelector(
      `[role="menuitemradio"][aria-label="${choice}"]`,
    );
    let followed = 0;
    destination.addEventListener(
      "click",
      (event) => {
        followed++;
        event.preventDefault();
      },
      { once: true },
    );
    await act(() => {
      destination.focus();
      destination.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          bubbles: true,
          cancelable: true,
        }),
      );
    });
    assert.equal(followed, 1);
    await act(() =>
      document.activeElement.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 35));
    });
  }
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

test("implementation choices stay visible with unavailable families disabled and viewport controls remain agent-operable", async () => {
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
  const family = host.querySelector('[aria-label="Example implementation"]');
  const options = [...family.querySelectorAll("button")];
  assert.deepEqual(
    options.map((item) => item.textContent),
    ["shadcn/ui", "UI SDK"],
  );
  assert.equal(options[0].getAttribute("aria-pressed"), "true");
  assert.equal(options[1].getAttribute("aria-disabled"), "true");
  const group = agent
    .snapshot()
    .find((entry) => !entry.offPage && entry.label === "Preview width");
  assert.ok(group);
  const mobile = agent
    .snapshot()
    .find(
      (entry) =>
        !entry.offPage &&
        entry.component === "toggle" &&
        entry.label === "Mobile preview",
    );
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
  assert.match(
    host.querySelector("iframe").parentElement.parentElement.style.width,
    /392px/,
  );
});

test("category card actions preserve URL filters, avoid nested controls and copy only a category link", async () => {
  const href = "/blocks/base/hero?implementation=ui-sdk";
  const clipboard = [];
  const oldClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: async (value) => clipboard.push(value) },
  });
  try {
    await mount(
      h(BlockCategoryCard, {
        categoryName: "Hero section",
        blockCount: 3,
        href,
      }),
    );
    assert.equal(host.querySelector("a button"), null);
    const trigger = host.querySelector(
      'button[aria-label="Hero section category actions"]',
    );
    assert.ok(trigger);
    await act(async () => {
      trigger.focus();
      trigger.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
      );
      await new Promise((resolve) => setTimeout(resolve, 35));
    });
    const menu = document.querySelector('[role="menu"]');
    const items = [...menu.querySelectorAll('[role="menuitem"]')];
    assert.deepEqual(
      items.map((item) => item.textContent.trim()),
      ["Open category", "Open category in a new tab", "Copy category link"],
    );
    assert.equal(items[0].getAttribute("href"), href);
    assert.equal(items[1].getAttribute("href"), href);
    assert.equal(items[1].getAttribute("target"), "_blank");
    const entry = agent
      .snapshot()
      .find(
        (item) =>
          !item.offPage &&
          item.component === "menu" &&
          item.label === "Hero section category actions",
      );
    assert.ok(entry);
    let pending;
    await act(async () => {
      pending = agent.act({
        steps: [
          { ref: entry.ref, action: "press", args: ["Copy category link"] },
        ],
      });
      await new Promise((resolve) => setTimeout(resolve, 35));
    });
    const result = await pending;
    assert.equal(result.ok, true, result.error?.message);
    assert.equal(clipboard.at(-1), `http://localhost${href}`);
    assert.match(host.textContent, /Category link copied/);
    assert.equal(trigger.getAttribute("aria-expanded"), "false");
    assert.equal(document.activeElement, trigger);
  } finally {
    if (oldClipboard)
      Object.defineProperty(navigator, "clipboard", oldClipboard);
    else delete navigator.clipboard;
  }
});

test("Blocks and Components use the same navigation with active URL matching and no counts", async () => {
  const items = [
    { title: "All categories", href: "/blocks/base?implementation=ui-sdk" },
    {
      title: "Hero section",
      href: "/blocks/base/hero?implementation=ui-sdk",
      count: 3,
    },
  ];
  await mount(
    h(LibraryNavigation, {
      navigation: { title: "Categories", items },
      pathname: "/blocks/base/hero",
    }),
  );
  assert.ok(host.querySelector(".app-category-link"));
  assert.equal(host.querySelector("nav svg"), null);
  assert.deepEqual(
    [...host.querySelectorAll("a")].map((item) => item.textContent),
    ["All categories", "Hero section"],
  );
  assert.equal(
    host.querySelector('[aria-current="page"]').getAttribute("href"),
    items[1].href,
  );
});

test("thumbnails keep a stable desktop composition as cards resize and disconnect their sizing observer", async () => {
  let resize,
    disconnected = false;
  globalThis.IntersectionObserver = undefined;
  globalThis.ResizeObserver = class {
    constructor(callback) {
      resize = callback;
    }
    observe() {}
    disconnect() {
      disconnected = true;
    }
  };
  await mount(
    h(BlockThumbnail, {
      path: "/preview/thumbnails/base/hero-section-two",
      title: "Hero",
    }),
  );
  await act(() => resize([{ contentRect: { width: 360 } }]));
  const frame = host.querySelector("iframe");
  assert.equal(frame.style.width, "1200px");
  assert.equal(frame.style.transform, "scale(0.3)");
  await act(() => resize([{ contentRect: { width: 600 } }]));
  assert.equal(frame.style.width, "1200px");
  assert.equal(frame.style.height, "200%");
  assert.equal(frame.style.transform, "scale(0.5)");
  await act(() => root.unmount());
  root = null;
  assert.ok(disconnected);
});
