import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { createAgent } from "@ui-sdk/react/agent";

import { OverviewPreview } from "../../components/site/overview-preview.tsx";
import { Overview } from "../../components/site/overview.tsx";
import { blockCatalog, componentCatalog } from "../../registry/catalog.ts";
import { illustrationCatalog } from "../../registry/illustration-catalog.ts";
import { pageCatalog } from "../../registry/page-catalog.ts";

const originalObserver = globalThis.IntersectionObserver;
const originalResize = globalThis.ResizeObserver;
let root, host;
let observers = [];
async function settle(action, milliseconds = 40) {
  await act(async () => {
    action?.();
    await new Promise((resolve) => setTimeout(resolve, milliseconds));
  });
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
    disconnect() {
      this.targets.clear();
    }
  };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await settle(() => root.render(element));
}
async function intersect(nearby) {
  await settle(() => {
    for (const observer of observers)
      if (
        ["300px 0px", "320px", undefined].includes(observer.options?.rootMargin)
      ) {
        for (const target of observer.targets)
          observer.callback([{ target, isIntersecting: nearby }]);
      }
  });
}
afterEach(async () => {
  if (root) await settle(() => root.unmount());
  root = null;
  host?.remove();
  globalThis.IntersectionObserver = originalObserver;
  globalThis.ResizeObserver = originalResize;
});

test("Overview offers the complete progression and only links to real published library content", () => {
  host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(h(Overview));
  assert.equal(host.querySelectorAll("h1").length, 1);
  assert.ok(host.querySelector("main > header > h1"));
  assert.equal(
    host.querySelector("h1").textContent,
    "A library of considered details.",
  );
  assert.ok(host.textContent.includes("A library of considered details."));
  for (const title of [
    "For marketing websites.",
    "For digital products.",
    "For the finer details.",
    "Different interfaces. One foundation.",
  ]) {
    assert.ok(!host.textContent.includes(title));
  }
  assert.ok(host.querySelector('section[aria-label="Illustrations"]'));
  assert.ok(!host.querySelector('[data-overview-preview="foundation"]'));
  const routes = new Set([
    "/components",
    "/brand",
    "/design-system",
    "/blocks/base",
  ]);
  for (const item of componentCatalog.filter(
    (item) => item.status === "published",
  ))
    routes.add(`/components/${item.slug}`);
  for (const item of illustrationCatalog.filter(
    (item) => item.status === "published",
  ))
    routes.add(`/illustrations/${item.slug}`);
  for (const item of blockCatalog.filter((item) => item.status === "published"))
    routes.add(`/blocks/${item.designSystem}/${item.category}`);
  for (const item of pageCatalog.filter((item) => item.status === "published"))
    routes.add(`/pages/${item.category}/${item.slug}`);
  for (const link of host.querySelectorAll("a[href]")) {
    const url = new URL(link.getAttribute("href"), "http://localhost");
    assert.ok(
      routes.has(url.pathname),
      `Unpublished destination: ${url.pathname}`,
    );
    assert.equal(link.querySelector("button, input, a"), null);
  }
  assert.ok(!host.textContent.includes("Recently added"));
  assert.ok(!host.innerHTML.includes("segment-spotlight"));
  const frame = host.querySelector("iframe");
  assert.equal(
    frame.getAttribute("src"),
    "/preview/pages/base/customer-story-one",
  );
  assert.equal(frame.getAttribute("sandbox"), null);
  assert.equal(frame.closest("[inert]"), null);
});

test("Overview mounts actual live block and page routes and reveals usable block frames", async () => {
  await mount(h(Overview));
  await intersect(true);
  const frames = [...host.querySelectorAll("iframe")];
  assert.equal(frames.length, 2);
  assert.ok(
    frames.every((frame) => !frame.getAttribute("src").includes("header-one")),
  );
  const allowed = new Map(
    blockCatalog
      .filter((item) => item.status === "published")
      .map((item) => [
        `/preview/${item.designSystem}/${item.canonicalSlug}`,
        item,
      ]),
  );
  for (const item of pageCatalog)
    allowed.set(`/preview/pages/${item.designSystem}/${item.slug}`, item);
  for (const frame of frames) {
    const path = frame.getAttribute("src");
    assert.ok(allowed.has(path), path);
    assert.ok(!path.includes("/thumbnails/"));
    assert.equal(frame.getAttribute("sandbox"), null);
    if (!path.startsWith("/preview/pages/")) {
      const block = allowed.get(path);
      await settle(() =>
        window.dispatchEvent(
          new window.MessageEvent("message", {
            origin: window.location.origin,
            source: frame.contentWindow,
            data: {
              type: "navui-block-preview-height",
              blockId: block.id,
              instance: frame.name,
              width: 480,
              height: 520,
            },
          }),
        ),
      );
      assert.equal(frame.hasAttribute("inert"), false);
      assert.equal(frame.getAttribute("aria-hidden"), null);
    }
  }
});

test("interactive number study retains state and its mounted tree while offscreen", async () => {
  await mount(h(OverviewPreview, { id: "numbers" }));
  assert.equal(host.querySelector("output"), null);
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
  await intersect(true);
  const deadline = Date.now() + 5000;
  while (!host.querySelector("output") && Date.now() < deadline) await settle();
  const output = host.querySelector("output");
  assert.ok(output);
  await settle(() =>
    host.querySelector('[aria-label="Increase example count"]').click(),
  );
  assert.ok(output.textContent.includes("2,496"));
  await intersect(false);
  assert.ok(host.firstElementChild.hasAttribute("data-offscreen"));
  await intersect(true);
  assert.equal(host.querySelector("output"), output);
  assert.ok(output.textContent.includes("2,496"));
});

test("live component controls remain available through the SDK agent", async () => {
  await mount(h(OverviewPreview, { id: "numbers" }));
  await intersect(true);
  const deadline = Date.now() + 5000;
  while (!host.querySelector("output") && Date.now() < deadline) await settle();
  const agent = createAgent();
  let pending;
  await settle(() => {
    pending = agent.act({
      steps: [{ ref: "Increase example count", action: "press" }],
    });
  });
  assert.equal((await pending).ok, true);
  assert.ok(host.querySelector("output").textContent.includes("2,496"));
});
