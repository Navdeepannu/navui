import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "next-themes";

import { BlockThumbnail } from "../../components/blocks/block-thumbnail.tsx";
import { ComponentGallery } from "../../components/catalog/component-gallery.tsx";
import { IllustrationGalleryPreview } from "../../components/illustration-library/illustration-gallery-preview.tsx";
import { PagesGallery } from "../../components/pages/pages-gallery.tsx";
import { galleryPreviews } from "../../registry/gallery-previews.tsx";

const h = React.createElement;
const originalIntersection = globalThis.IntersectionObserver;
const originalResize = globalThis.ResizeObserver;
let root, host;
let observers = [];

async function settle(action) {
  if (process.env.NODE_ENV === "production") {
    flushSync(() => action?.());
    await new Promise((resolve) => setTimeout(resolve, 30));
  } else {
    await React.act(async () => {
      action?.();
      await new Promise((resolve) => setTimeout(resolve, 30));
    });
  }
}

async function mount(element) {
  observers = [];
  globalThis.IntersectionObserver = class {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      this.targets = new Set();
      observers.push(this);
    }
    observe(target) {
      this.targets.add(target);
    }
    unobserve(target) {
      this.targets.delete(target);
    }
    disconnect() {
      this.targets.clear();
    }
  };
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await settle(() => root.render(element));
}

async function intersect(nearby) {
  await settle(() => {
    for (const observer of observers)
      if (observer.options?.rootMargin === "300px 0px") {
        for (const target of observer.targets)
          observer.callback([{ target, isIntersecting: nearby }]);
      }
  });
}

afterEach(async () => {
  if (root) await settle(() => root.unmount());
  host?.remove();
  root = null;
  globalThis.IntersectionObserver = originalIntersection;
  globalThis.ResizeObserver = originalResize;
});

test("Blocks and Pages thumbnails preload at 300px and keep the same document over repeated scrolling", async () => {
  await mount(
    h(
      "div",
      { "data-application-scroll": "" },
      h(BlockThumbnail, {
        path: "/preview/thumbnails/base/header-three",
        title: "Header",
      }),
      h(BlockThumbnail, {
        path: "/preview/pages/thumbnails/base/customers-one",
        title: "Customers",
      }),
    ),
  );
  assert.equal(host.querySelectorAll("iframe").length, 0);
  assert.equal(
    observers.filter((observer) => observer.options?.rootMargin === "300px 0px")
      .length,
    2,
  );
  for (const observer of observers) {
    assert.equal(
      observer.options.root,
      host.querySelector("[data-application-scroll]"),
    );
  }
  await intersect(true);
  const frames = [...host.querySelectorAll("iframe")];
  assert.equal(frames.length, 2);
  for (const frame of frames) {
    assert.equal(frame.getAttribute("sandbox"), "allow-same-origin");
    assert.equal(frame.getAttribute("loading"), "eager");
  }
  let sourceChanges = 0;
  const mutations = new MutationObserver((records) => {
    sourceChanges += records.filter(
      (record) => record.attributeName === "src",
    ).length;
  });
  mutations.observe(host, {
    subtree: true,
    attributes: true,
    attributeFilter: ["src"],
  });
  for (let index = 0; index < 8; index++) {
    await intersect(false);
    await intersect(true);
    assert.deepEqual([...host.querySelectorAll("iframe")], frames);
  }
  assert.equal(sourceChanges, 0);
  mutations.disconnect();
});

test("theme changes synchronize loaded and offscreen thumbnail documents without navigating them", async () => {
  const content = h(BlockThumbnail, {
    path: "/preview/thumbnails/base/header-three",
    title: "Header",
  });
  await mount(
    h(ThemeProvider, { forcedTheme: "light", enableSystem: false }, content),
  );
  await intersect(true);
  const frame = host.querySelector("iframe");
  const source = frame.getAttribute("src");
  const document = frame.contentDocument;
  document.open();
  document.write(
    '<html><head></head><body><div data-block-thumbnail class="light"><input value="Retained state"></div></body></html>',
  );
  document.close();
  await settle(() => frame.dispatchEvent(new Event("load")));
  const input = document.querySelector("input");
  input.value = "Edited state";
  await intersect(false);
  assert.ok(document.documentElement.hasAttribute("data-navui-preview-paused"));
  await settle(() =>
    root.render(
      h(ThemeProvider, { forcedTheme: "dark", enableSystem: false }, content),
    ),
  );
  assert.equal(host.querySelector("iframe"), frame);
  assert.equal(frame.getAttribute("src"), source);
  assert.ok(
    document.querySelector("[data-block-thumbnail]").classList.contains("dark"),
  );
  assert.ok(document.documentElement.classList.contains("dark"));
  await intersect(true);
  assert.ok(
    !document.documentElement.hasAttribute("data-navui-preview-paused"),
  );
  assert.equal(document.querySelector("input"), input);
  assert.equal(input.value, "Edited state");
  assert.equal(
    document.querySelectorAll("style[data-navui-thumbnail-lifecycle]").length,
    1,
  );
});

test("component preview state survives scroll, filtering, reordering and theme context updates", async () => {
  const source = "components/examples/contribution-graph.tsx";
  const original = galleryPreviews[source];
  let mounts = 0,
    unmounts = 0;
  function Probe() {
    React.useEffect(() => {
      mounts++;
      return () => {
        unmounts++;
      };
    }, []);
    return h("input", {
      "aria-label": "Preview state",
      defaultValue: "Initial",
    });
  }
  galleryPreviews[source] = Probe;
  const items = [
    { slug: "first", title: "First", preview: source },
    { slug: "second", title: "Second", preview: source },
  ];
  const gallery = (visibleSlugs, theme = "light", entries = items) =>
    h(
      ThemeProvider,
      { forcedTheme: theme },
      h(ComponentGallery, { items: entries, visibleSlugs }),
    );
  try {
    await mount(gallery(["first", "second"]));
    assert.equal(host.querySelector("input"), null);
    await intersect(true);
    const first = host.querySelector("input");
    first.value = "Edited";
    for (let index = 0; index < 4; index++) {
      await intersect(false);
      await intersect(true);
    }
    await settle(() => root.render(gallery([])));
    assert.equal(host.querySelectorAll("li[hidden]").length, 2);
    await settle(() =>
      root.render(gallery(["first", "second"], "dark", [...items].reverse())),
    );
    assert.equal(
      host.querySelector('[data-gallery-preview="first"] input'),
      first,
    );
    assert.equal(first.value, "Edited");
    assert.equal(mounts, 2);
    assert.equal(unmounts, 0);
  } finally {
    galleryPreviews[source] = original;
  }
});

test("Pages collection filtering hides retained cards instead of discarding their iframes", async () => {
  await mount(h(PagesGallery, { designSystem: "base" }));
  await intersect(true);
  const frames = [...host.querySelectorAll("iframe")];
  assert.equal(frames.length, 4);
  await settle(() => root.render(h(PagesGallery, { designSystem: "pro" })));
  assert.equal(host.querySelectorAll("article[hidden]").length, 4);
  assert.deepEqual([...host.querySelectorAll("iframe")], frames);
  await settle(() => root.render(h(PagesGallery, { designSystem: "base" })));
  assert.equal(host.querySelectorAll("article[hidden]").length, 0);
  assert.deepEqual([...host.querySelectorAll("iframe")], frames);
});

test("Blocks collection filtering keeps loaded category thumbnails and restores their nodes", async () => {
  const { default: BlocksPage } =
    await import("../../app/(site)/blocks/[designSystem]/page.tsx");
  const listing = (collection) =>
    BlocksPage({
      params: Promise.resolve({ designSystem: "base" }),
      searchParams: Promise.resolve(collection ? { collection } : {}),
    });
  await mount(await listing());
  await intersect(true);
  const frames = [...host.querySelectorAll("iframe")];
  assert.ok(frames.length > 5);
  const retained = frames;
  const product = await listing("product");
  await settle(() => root.render(product));
  assert.ok(host.querySelectorAll("article[hidden]").length > 0);
  assert.deepEqual([...host.querySelectorAll("iframe")], retained);
  const all = await listing();
  await settle(() => root.render(all));
  assert.equal(host.querySelectorAll("article[hidden]").length, 0);
  assert.deepEqual([...host.querySelectorAll("iframe")], retained);
});

test("illustrations lazy-mount once and retain their SVG and IDs offscreen", async () => {
  await mount(h(IllustrationGalleryPreview, { slug: "connection-knot" }));
  assert.equal(host.querySelector("svg"), null);
  await intersect(true);
  const deadline = Date.now() + 10000;
  while (!host.querySelector("svg") && Date.now() < deadline) await settle();
  const svg = host.querySelector("svg");
  assert.ok(svg);
  const ids = [...svg.querySelectorAll("[id]")].map((element) => element.id);
  for (let index = 0; index < 4; index++) {
    await intersect(false);
    await intersect(true);
  }
  assert.equal(host.querySelector("svg"), svg);
  assert.deepEqual(
    [...svg.querySelectorAll("[id]")].map((element) => element.id),
    ids,
  );
  await intersect(false);
  assert.ok(
    host
      .querySelector("[data-illustration-preview]")
      .hasAttribute("data-offscreen"),
  );
});
