import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";

import { ComponentGallery } from "../../components/catalog/component-gallery.tsx";
import {
  KeyboardShortcutGallery,
  RailNavGallery,
} from "../../components/catalog/gallery-demos.tsx";
import ExpandableCardExample from "../../components/examples/expandable-card.tsx";
import ProximityNavShowcase from "../../components/examples/proximity-nav.tsx";
import {
  componentCatalog,
  isCustomComponent,
  isDiscoverableComponent,
} from "../../registry/catalog.ts";
import { galleryPreviews } from "../../registry/gallery-previews.tsx";

const observations = new Map();
globalThis.IntersectionObserver = class {
  constructor(callback) {
    this.callback = callback;
  }
  observe(element) {
    observations.set(element, this.callback);
  }
  unobserve(element) {
    observations.delete(element);
  }
  disconnect() {
    for (const [element, callback] of observations)
      if (callback === this.callback) observations.delete(element);
  }
};
let root, host;
async function settle(fn) {
  await act(async () => {
    await fn?.();
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
}
async function eventually(predicate) {
  const end = Date.now() + 5000;
  while (!predicate() && Date.now() < end) await settle();
  assert.ok(predicate(), "Gallery preview did not settle");
}
async function mount(element) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await settle(() => root.render(element));
}
afterEach(async () => {
  if (root) await act(() => root.unmount());
  host?.remove();
  observations.clear();
  root = null;
});
const originals = componentCatalog.filter(
  (item) => isCustomComponent(item) && isDiscoverableComponent(item),
);
const named = (name) =>
  [...host.querySelectorAll("button")].find(
    (button) =>
      button.getAttribute("aria-label") === name ||
      button.textContent.trim() === name,
  );

test("gallery derives all six originals from canonical preview sources and keeps installation metadata separate", () => {
  assert.equal(originals.length, 6);
  for (const item of originals) {
    assert.ok(galleryPreviews[item.preview], item.slug);
    assert.ok(item.gallery?.size, item.slug);
    assert.ok(!("gallery" in item.registry));
  }
  for (const slug of [
    "segment-spotlight",
    "expandable-card",
    "keyboard-shortcut",
  ]) {
    assert.ok(!originals.some((item) => item.slug === slug));
    const archived = componentCatalog.find((item) => item.slug === slug);
    assert.equal(galleryPreviews[archived.preview], undefined);
  }
});

test("previews load near the viewport, retain interaction state through filtering, and have independent footer links", async () => {
  const item = originals.find((item) => item.slug === "magnetic-button");
  await mount(
    h(ComponentGallery, { items: [item], visibleSlugs: [item.slug] }),
  );
  assert.ok(named("Load Magnetic Button preview"));
  assert.equal(
    host.querySelector("[data-gallery-documentation]").getAttribute("href"),
    "/components/magnetic-button",
  );
  const canvas = host.querySelector("[data-gallery-preview]");
  await settle(() =>
    observations.get(canvas)([{ isIntersecting: true, target: canvas }]),
  );
  await eventually(() => named("Try the pull"));
  assert.equal(named("Try the pull").closest("a"), null);
  await settle(() => named("Try the pull").click());
  assert.match(host.textContent, /Pressed 1 time/);
  await settle(() =>
    root.render(h(ComponentGallery, { items: [item], visibleSlugs: [] })),
  );
  assert.equal(host.querySelector("li").hidden, true);
  await settle(() =>
    root.render(
      h(ComponentGallery, { items: [item], visibleSlugs: [item.slug] }),
    ),
  );
  assert.equal(host.querySelector("li").hidden, false);
  assert.match(host.textContent, /Pressed 1 time/);
  await settle(() =>
    observations.get(canvas)([{ isIntersecting: false, target: canvas }]),
  );
  assert.ok(canvas.hasAttribute("data-offscreen"));
  assert.ok(named("Try the pull"));
});

test("archived keyboard shortcut demo responds only in its focused demo and remains silent", async () => {
  await mount(
    h(
      "div",
      null,
      h(KeyboardShortcutGallery),
      h(KeyboardShortcutGallery),
      h("button", null, "Elsewhere"),
    ),
  );
  const buttons = [...host.querySelectorAll("button[aria-pressed]")];
  await settle(() => buttons[0].focus());
  await settle(() =>
    buttons[0].dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "p",
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(buttons[0].getAttribute("aria-pressed"), "true");
  assert.equal(buttons[1].getAttribute("aria-pressed"), "false");
  await settle(() =>
    buttons[0].dispatchEvent(
      new KeyboardEvent("keyup", { key: "p", shiftKey: true, bubbles: true }),
    ),
  );
  await settle(() => named("Elsewhere").focus());
  await settle(() =>
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "p",
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(buttons[0].getAttribute("aria-pressed"), "true");
  assert.equal(buttons[1].getAttribute("aria-pressed"), "false");
});

test("navigation previews select locally without hash, route, or observer side effects", async () => {
  await mount(
    h(
      "div",
      null,
      h(RailNavGallery),
      h(RailNavGallery),
      h(ProximityNavShowcase),
    ),
  );
  const navs = [...host.querySelectorAll('nav[aria-label="Gallery outline"]')];
  assert.equal(navs.length, 2);
  assert.notEqual(navs[0].id, navs[1].id);
  assert.equal(observations.size, 0);
  const hash = location.hash;
  const rail = [...navs[0].querySelectorAll("a")].find(
    (link) => link.textContent === "Usage",
  );
  const event = new MouseEvent("click", { bubbles: true, cancelable: true });
  await settle(() => rail.dispatchEvent(event));
  assert.equal(event.defaultPrevented, true);
  assert.equal(rail.getAttribute("aria-current"), "location");
  assert.ok(
    !navs[1]
      .querySelector('a[aria-current="location"]')
      .textContent.includes("Usage"),
  );
  const proximity = host.querySelector(
    'nav[aria-label="Component documentation"]',
  );
  await settle(() =>
    [...proximity.querySelectorAll("a")]
      .find((link) => link.textContent === "Button")
      .click(),
  );
  assert.equal(
    proximity.querySelector('[aria-current="page"]').textContent,
    "Button",
  );
  assert.equal(location.hash, hash);
});

test("archived expandable card keeps SDK top-layer mounting and closes with focus recovery", async () => {
  await mount(h(ExpandableCardExample, { presentation: "gallery" }));
  const trigger = host.querySelector('[data-slot="dialog-trigger"]');
  assert.ok(trigger);
  await settle(() => trigger.click());
  await eventually(() => document.querySelector('[role="dialog"]'));
  const dialog = document.querySelector('[role="dialog"]');
  assert.ok(dialog.hasAttribute("popover"), dialog.outerHTML.slice(0, 250));
  assert.match(dialog.textContent, /Smart Automation/);
  await settle(() =>
    dialog.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  await eventually(() => !document.querySelector('[role="dialog"]'));
  assert.equal(document.activeElement, trigger);
});
