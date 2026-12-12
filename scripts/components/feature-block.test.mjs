import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { createAgent } from "@ui-sdk/react/agent";

import SdkFeature from "../../registry/blocks/base/features/feature-section-one/feature-section-one-ui-sdk.tsx";
import BaseFeature from "../../registry/blocks/base/features/feature-section-one/feature-section-one.tsx";

const agent = createAgent();
const originalTimeout = window.setTimeout;
const originalClear = window.clearTimeout;
const originalVisibility = Object.getOwnPropertyDescriptor(
  document,
  "visibilityState",
);
let host, root;
let tablet = false;
let reduced = false;
const mediaListeners = new Set();
window.matchMedia = (query) => ({
  get matches() {
    return query.includes("prefers-reduced-motion") ? reduced : tablet;
  },
  media: query,
  addEventListener: (_, listener) => mediaListeners.add(listener),
  removeEventListener: (_, listener) => mediaListeners.delete(listener),
  addListener() {},
  removeListener() {},
});
async function mount(Feature, props = {}) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(() => root.render(h(Feature, props)));
}
const selected = () => host.querySelector('[role="tab"][aria-selected="true"]');
const tab = (name) =>
  [...host.querySelectorAll('[role="tab"]')].find((node) =>
    node.textContent.includes(name),
  );
async function key(node, value) {
  await act(async () => {
    node.focus();
    node.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: value,
        bubbles: true,
        cancelable: true,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 25));
  });
}
afterEach(async () => {
  if (root) await act(() => root.unmount());
  host?.remove();
  root = null;
  window.setTimeout = originalTimeout;
  window.clearTimeout = originalClear;
  tablet = false;
  reduced = false;
  if (originalVisibility)
    Object.defineProperty(document, "visibilityState", originalVisibility);
  else delete document.visibilityState;
});

for (const [family, Feature] of [
  ["Base UI", BaseFeature],
  ["UI SDK", SdkFeature],
]) {
  test(`${family} feature tabs support arrows, Home/End, named panels and focus`, async () => {
    await mount(Feature);
    assert.equal(
      host.querySelector('[role="tablist"]').getAttribute("aria-orientation"),
      "vertical",
    );
    await key(tab("Capture"), "ArrowDown");
    assert.equal(selected(), tab("Coordinate"));
    assert.equal(document.activeElement, selected());
    assert.equal(getComputedStyle(selected()).visibility, "visible");
    await key(selected(), "End");
    assert.equal(selected(), tab("Release"));
    await key(selected(), "Home");
    assert.equal(selected(), tab("Capture"));
    const panel = document.getElementById(
      selected().getAttribute("aria-controls"),
    );
    assert.equal(panel.getAttribute("aria-labelledby"), selected().id);
    assert.match(panel.textContent, /messages, notes, and files/);
    assert.equal(panel.tabIndex, 0);
    assert.equal(host.querySelector('button:not([role="tab"])'), null);
    tablet = true;
    await act(() => mediaListeners.forEach((listener) => listener()));
    assert.equal(
      host.querySelector('[role="tablist"]').getAttribute("aria-orientation") ??
        "horizontal",
      "horizontal",
    );
    await key(selected(), "ArrowRight");
    assert.equal(selected(), tab("Coordinate"));
  });

  test(`${family} automatic cycling is opt-in, pauses for attention and stops after selection`, async () => {
    const timers = new Map();
    let sequence = 10000;
    window.setTimeout = (callback, delay, ...args) => {
      if (delay !== 1234)
        return originalTimeout.call(window, callback, delay, ...args);
      const id = sequence++;
      timers.set(id, callback);
      return id;
    };
    window.clearTimeout = (id) => {
      if (!timers.delete(id)) originalClear.call(window, id);
    };
    await mount(Feature, { autoPlay: true, interval: 1234 });
    assert.equal(timers.size, 1);
    let hidden = true;
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => (hidden ? "hidden" : "visible"),
    });
    await act(() => document.dispatchEvent(new Event("visibilitychange")));
    assert.equal(timers.size, 0);
    hidden = false;
    await act(() => document.dispatchEvent(new Event("visibilitychange")));
    assert.equal(timers.size, 1);
    await act(() => {
      const [id, tick] = timers.entries().next().value;
      timers.delete(id);
      tick();
    });
    assert.equal(selected(), tab("Coordinate"));
    await act(() =>
      host
        .querySelector("section")
        .dispatchEvent(new MouseEvent("mouseover", { bubbles: true })),
    );
    assert.equal(timers.size, 0);
    await act(() =>
      host
        .querySelector("section")
        .dispatchEvent(
          new MouseEvent("mouseout", {
            bubbles: true,
            relatedTarget: document.body,
          }),
        ),
    );
    assert.equal(timers.size, 1);
    await act(() => tab("Coordinate").focus());
    assert.equal(timers.size, 0);
    await act(() => tab("Release").click());
    await act(() => document.activeElement.blur());
    assert.equal(timers.size, 0);
    const play = [...host.querySelectorAll("button")].find(
      (node) => node.textContent === "Play features",
    );
    assert.ok(play);
    await act(() => play.click());
    assert.equal(timers.size, 1);
    reduced = true;
    await act(() => mediaListeners.forEach((listener) => listener()));
    assert.equal(timers.size, 0);
    assert.equal(
      host.querySelector("button:disabled").textContent,
      "Automatic cycling off",
    );
    assert.equal(selected(), tab("Release"));
    await act(() => root.unmount());
    root = null;
    assert.equal(timers.size, 0);
  });

  test(`${family} feature accepts custom items without remote artwork and recovers from removed selection`, async () => {
    const items = [
      {
        id: "one",
        label: "A long custom capability",
        illustration: "one",
        description: "A useful description.",
      },
    ];
    await mount(Feature, { items, defaultActiveId: "missing" });
    assert.equal(selected().textContent, "01A long custom capability");
    assert.equal(host.querySelector('[style*="background-image"]'), null);
    await act(() =>
      root.render(
        h(Feature, {
          items: [{ ...items[0], id: "two", label: "Replacement" }],
        }),
      ),
    );
    assert.match(selected().textContent, /Replacement/);
    await act(() => root.render(h(Feature, { items: [] })));
    assert.equal(host.textContent, "");
  });
}

test("SDK feature selection is discoverable and changeable through the test-only agent bridge", async () => {
  await mount(SdkFeature, { autoPlay: true });
  const entries = agent
    .snapshot()
    .filter((entry) => !entry.offPage && entry.component !== "more");
  assert.ok(entries.every((entry) => entry.label));
  const tabs = entries.find((entry) => entry.label === "Product capabilities");
  assert.ok(tabs);
  const choice = tabs.items.find((item) => item.label === "Coordinate");
  assert.ok(choice);
  let pending;
  await act(async () => {
    pending = agent.act({
      steps: [{ ref: tabs.ref, action: "setValue", args: [choice.value] }],
    });
    await new Promise((resolve) => setTimeout(resolve, 25));
  });
  const result = await pending;
  assert.equal(result.ok, true, result.error?.message);
  assert.equal(selected(), tab("Coordinate"));
  assert.match(host.textContent, /Play features/);
});
