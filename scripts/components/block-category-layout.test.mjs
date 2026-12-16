import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { ThemeProvider } from "next-themes";

import { BlockCategoryGrid } from "../../components/blocks/block-category-grid.tsx";
import { observeNaturalThumbnail } from "../../components/blocks/block-thumbnail-size.ts";
import { BlockThumbnail } from "../../components/blocks/block-thumbnail.tsx";

let root, host;
const oldResize = globalThis.ResizeObserver;
const oldIntersection = globalThis.IntersectionObserver;
const observers = [];
function mockResize() {
  observers.length = 0;
  globalThis.ResizeObserver = class {
    targets = new Set();
    disconnected = false;
    constructor(callback) {
      this.callback = callback;
      observers.push(this);
    }
    observe(target) {
      this.targets.add(target);
    }
    disconnect() {
      this.disconnected = true;
    }
  };
}
async function settle(fn) {
  await act(async () => {
    fn?.();
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
}
async function mount(element) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await settle(() => root.render(element));
}
function thumbnailDocument(frame) {
  const document = frame.contentDocument;
  document.open();
  document.write(
    "<html><head></head><body><div data-block-thumbnail data-natural-size></div></body></html>",
  );
  document.close();
  Object.defineProperty(document, "readyState", {
    configurable: true,
    value: "complete",
  });
  return document;
}
afterEach(async () => {
  if (root) await settle(() => root.unmount());
  host?.remove();
  root = null;
  globalThis.ResizeObserver = oldResize;
  globalThis.IntersectionObserver = oldIntersection;
});

test("category overview reserves per-block proportions and preserves catalog/link order", async () => {
  const { default: BlocksPage } =
    await import("../../app/(site)/blocks/[designSystem]/page.tsx");
  const { getBlockCategorySummaries } =
    await import("../../registry/blocks.ts");
  const listing = await BlocksPage({
    params: Promise.resolve({ designSystem: "base" }),
    searchParams: Promise.resolve({}),
  });
  const markup = renderToStaticMarkup(listing);
  host = document.createElement("div");
  host.innerHTML = markup;
  const categories = getBlockCategorySummaries("base").filter(
    (item) => item.count > 0,
  );
  const cards = [...host.querySelectorAll("[data-block-category-card]")];
  assert.deepEqual(
    cards.map((card) => card.querySelector("h2").textContent),
    categories.map((category) => category.name),
  );
  assert.ok(!markup.includes("aspect-16/10"));
  assert.ok(
    new Set(
      [...host.querySelectorAll("[data-natural-thumbnail]")].map(
        (canvas) => canvas.style.aspectRatio,
      ),
    ).size > 3,
  );
  assert.equal(
    host.querySelector("[data-block-category-grid]").children.length,
    cards.length,
  );
  assert.equal(host.querySelectorAll("iframe").length, 0);
});

test("masonry reacts to content, responsive widths and filtering without moving or remounting cards", async () => {
  mockResize();
  const heights = [128.25, 490, 230, 88, 642, 76];
  const cards = (hide = false) =>
    heights.map((_, index) =>
      h(
        "article",
        { key: index, hidden: hide && index === 1 },
        h("a", { href: `#${index}` }, `Category ${index}`),
      ),
    );
  await mount(h(BlockCategoryGrid, null, cards()));
  const grid = host.firstElementChild;
  grid.style.columnGap = "8px";
  const nodes = [...grid.children];
  nodes.forEach((card, index) => {
    card.getBoundingClientRect = () => ({ height: heights[index] });
  });
  const resize = observers.find((observer) => observer.targets.has(grid));
  const geometry = () => {
    const tracks = grid.style.gridTemplateRows.split(" ").map(parseFloat);
    const lines = [0];
    tracks.forEach((track) => lines.push(lines.at(-1) + track));
    return nodes.map((node) => {
      const [start, end] = node.style.gridRow.split(" / ").map(Number);
      return {
        top: lines[start - 1],
        bottom: lines[end - 1],
        column: Number(node.style.gridColumn),
      };
    });
  };
  for (const width of [360, 512, 768, 928, 1024, 1440]) {
    const columns = width < 512 ? 1 : width < 928 ? 2 : 3;
    grid.style.gridTemplateColumns = Array(columns)
      .fill(`${(width - (columns - 1) * 8) / columns}px`)
      .join(" ");
    heights[0] = width / 4;
    await settle(() => resize.callback([]));
    const boxes = geometry();
    boxes.forEach((box, index) => {
      assert.ok(Math.abs(box.bottom - box.top - heights[index]) < 0.001);
      if (index) assert.ok(box.top >= boxes[index - 1].top - 0.001);
      const previous = boxes
        .slice(0, index)
        .findLast((other) => other.column === box.column);
      assert.ok(
        Math.abs(box.top - (previous ? previous.bottom + 8 : 0)) < 0.001,
      );
    });
    assert.equal(new Set(boxes.map((box) => box.column)).size, columns);
    assert.deepEqual([...grid.children], nodes);
    assert.deepEqual(
      [...grid.querySelectorAll("a")].map((link) => link.getAttribute("href")),
      heights.map((_, index) => `#${index}`),
    );
  }
  await settle(() => root.render(h(BlockCategoryGrid, null, cards(true))));
  heights[1] = 600;
  await settle(() => resize.callback([]));
  assert.equal(nodes[1].hidden, true);
  assert.equal(nodes[2].style.gridColumn, "2");
  await settle(() => root.render(h(BlockCategoryGrid, null, cards())));
  await settle(() => resize.callback([]));
  const restored = geometry()[1];
  assert.equal(restored.bottom - restored.top, 600);
  assert.deepEqual([...grid.children], nodes);
  await settle(() => root.unmount());
  root = null;
  assert.equal(resize.disconnected, true);
});

test("natural sizing waits for loaded CSS and fonts, accepts growth and shrinkage, and deduplicates observer reports", async () => {
  mockResize();
  host = document.createElement("div");
  document.body.append(host);
  const frame = document.createElement("iframe");
  host.append(frame);
  const doc = thumbnailDocument(frame);
  Object.defineProperty(doc, "readyState", {
    configurable: true,
    value: "loading",
  });
  let height = 90;
  const content = doc.querySelector("[data-block-thumbnail]");
  content.getBoundingClientRect = () => ({ height });
  let resolveFonts;
  const fonts = new window.EventTarget();
  fonts.ready = new Promise((resolve) => {
    resolveFonts = resolve;
  });
  Object.defineProperty(doc, "fonts", { configurable: true, value: fonts });
  const reports = [];
  const dispose = observeNaturalThumbnail(frame, (size) => reports.push(size));
  await settle();
  assert.deepEqual(reports, []);
  Object.defineProperty(doc, "readyState", {
    configurable: true,
    value: "complete",
  });
  await settle(() => frame.dispatchEvent(new Event("load")));
  assert.deepEqual(reports, []);
  await settle(() => resolveFonts());
  assert.deepEqual(reports, [90]);
  const observer = observers.find((item) => item.targets.has(content));
  await settle(() => observer.callback([]));
  assert.deepEqual(reports, [90]);
  height = 1440;
  await settle(() => observer.callback([]));
  height = 76;
  await settle(() => fonts.dispatchEvent(new Event("loadingdone")));
  assert.deepEqual(reports, [90, 1440, 76]);
  dispose();
  assert.equal(observer.disconnected, true);
  height = 999;
  await settle(() => observer.callback([]));
  assert.deepEqual(reports, [90, 1440, 76]);
});

test("natural thumbnail scaling retains full content height, iframe source and readiness over resize and scroll", async () => {
  mockResize();
  let intersect;
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      intersect = callback;
    }
    observe() {}
    disconnect() {}
  };
  const preview = h(BlockThumbnail, {
    path: "/preview/thumbnails/base/header-three",
    title: "Header",
    estimatedHeight: 322,
  });
  await mount(h(ThemeProvider, { forcedTheme: "light" }, preview));
  const canvas = host.querySelector("[data-natural-thumbnail]");
  assert.equal(canvas.style.aspectRatio, "1200 / 322");
  await settle(() => intersect([{ isIntersecting: true }]));
  const frame = host.querySelector("iframe");
  assert.equal(frame.style.visibility, "hidden");
  const doc = thumbnailDocument(frame);
  const content = doc.querySelector("[data-block-thumbnail]");
  content.getBoundingClientRect = () => ({ height: 78 });
  await settle(() => frame.dispatchEvent(new Event("load")));
  assert.equal(canvas.style.aspectRatio, "1200 / 78");
  assert.equal(frame.style.visibility, "");
  const source = frame.getAttribute("src");
  const scaleObserver = observers.find((item) => item.targets.has(canvas));
  for (const width of [328, 360, 600, 768]) {
    await settle(() => scaleObserver.callback([{ contentRect: { width } }]));
    assert.equal(frame.style.width, "1200px");
    assert.equal(frame.style.height, "78px");
    assert.equal(frame.style.transform, `scale(${width / 1200})`);
    assert.equal(
      frame.style.height.replace("px", "") * (width / 1200),
      (width * 78) / 1200,
    );
  }
  for (let index = 0; index < 3; index++) {
    await settle(() => intersect([{ isIntersecting: false }]));
    await settle(() => intersect([{ isIntersecting: true }]));
  }
  await settle(() =>
    root.render(h(ThemeProvider, { forcedTheme: "dark" }, preview)),
  );
  assert.ok(
    doc.querySelector("[data-block-thumbnail]").classList.contains("dark"),
  );
  assert.equal(host.querySelector("iframe"), frame);
  assert.equal(frame.getAttribute("src"), source);
  assert.equal(frame.contentDocument, doc);
  assert.equal(frame.style.visibility, "");
  assert.equal(frame.getAttribute("sandbox"), "allow-same-origin");
});

test("overview heading follows every design, implementation and collection selection", async () => {
  const { default: BlocksPage } =
    await import("../../app/(site)/blocks/[designSystem]/page.tsx");
  const designs = [
    ["base", "Base"],
    ["pro", "Pro"],
  ];
  const libraries = [
    [undefined, ""],
    ["shadcn", "shadcn/ui "],
    ["ui-sdk", "UI SDK "],
  ];
  const collections = [
    [undefined, "Marketing & Product"],
    ["marketing", "Marketing"],
    ["product", "Product"],
  ];
  host = document.createElement("div");
  for (const [designSystem, name] of designs) {
    for (const [implementation, library] of libraries) {
      for (const [collection, scope] of collections) {
        const listing = await BlocksPage({
          params: Promise.resolve({ designSystem }),
          searchParams: Promise.resolve({ implementation, collection }),
        });
        host.innerHTML = renderToStaticMarkup(listing);
        const title = host.querySelector("h1");
        assert.equal(title.textContent, `${library}${name} ${scope} blocks`);
        assert.equal(host.querySelectorAll("h1").length, 1);
        const description = title.closest("header").lastElementChild;
        assert.equal(description.tagName, "P");
        assert.equal(
          description.textContent,
          "Explore production-ready sections and interfaces for your next project.",
        );
        if (designSystem === "pro")
          assert.match(host.textContent, /No published Pro blocks yet/);
      }
    }
  }
});

test("category heading shares the split layout and retains category context and implementation preference", async () => {
  const { BlockListingHeading } =
    await import("../../components/blocks/block-listing-heading.tsx");
  host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(
    h(BlockListingHeading, {
      systemName: "Base",
      selection: { implementation: "ui-sdk", collection: "marketing" },
      category: {
        name: "Hero section",
        description:
          "Clear opening sections for products, services, and launches.",
      },
    }),
  );
  const header = host.querySelector("header");
  assert.equal(
    header.querySelector("h1").textContent,
    "UI SDK Base · Marketing Hero section blocks",
  );
  assert.match(
    header.firstElementChild.textContent,
    /Initial preference: UI SDK/,
  );
  assert.equal(
    header.lastElementChild.textContent,
    "Clear opening sections for products, services, and launches.",
  );
  assert.equal(header.children.length, 2);
});

test("responsive Overview thumbnails reserve scaled mobile height and wait for fonts before revealing", async () => {
  mockResize();
  let intersect;
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      intersect = callback;
    }
    observe() {}
    disconnect() {}
  };
  await mount(
    h(BlockThumbnail, {
      path: "/preview/thumbnails/base/hero-section-one",
      title: "Hero One",
      responsive: true,
      estimatedHeight: { mobile: 740, tablet: 800, desktop: 920 },
    }),
  );
  const canvas = host.querySelector("[data-natural-thumbnail]");
  const resize = observers.find((item) => item.targets.has(canvas));
  await settle(() => intersect([{ isIntersecting: true }]));
  const frame = host.querySelector("iframe");
  const source = frame.getAttribute("src");
  await settle(() => resize.callback([{ contentRect: { width: 326 } }]));
  assert.equal(frame.style.width, "360px");
  assert.ok(
    Math.abs(parseFloat(canvas.style.height) - (740 * 326) / 360) < 0.01,
  );
  const doc = thumbnailDocument(frame);
  const content = doc.querySelector("[data-block-thumbnail]");
  let measuredHeight = 715;
  content.getBoundingClientRect = () => ({ height: measuredHeight });
  let finishFonts;
  const fonts = new window.EventTarget();
  fonts.ready = new Promise((resolve) => {
    finishFonts = resolve;
  });
  Object.defineProperty(doc, "fonts", { configurable: true, value: fonts });
  await settle(() => frame.dispatchEvent(new Event("load")));
  await settle(undefined);
  assert.equal(frame.style.visibility, "hidden");
  await settle(() => finishFonts());
  assert.equal(frame.style.visibility, "");
  assert.ok(
    Math.abs(parseFloat(canvas.style.height) - (715 * 326) / 360) < 0.01,
  );
  assert.equal(frame.style.height, "715px");
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
  measuredHeight = 800;
  await settle(() => {
    resize.callback([{ contentRect: { width: 768 } }]);
    observers.find((item) => item.targets.has(content)).callback([]);
  });
  assert.equal(frame.style.width, "768px");
  assert.equal(canvas.style.height, "800px");
  assert.equal(host.querySelector("iframe"), frame);
  assert.equal(frame.getAttribute("src"), source);
});
