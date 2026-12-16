import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

import { act, createRef, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";

import { ContourStack } from "../../registry/illustrations/contour-stack.tsx";
import { LayerStack } from "../../registry/illustrations/layer-stack.tsx";

for (const [name, Component, count] of [
  ["layer-stack", LayerStack, 4],
  ["contour-stack", ContourStack, 5],
]) {
  test(`${name} has bounded geometry at rest and maximum separation`, () => {
    const context = vm.createContext({ hairline() {} });
    vm.runInContext(
      readFileSync(".agents/skills/hairline-create/kernel.js", "utf8"),
      context,
    );
    vm.runInContext(
      readFileSync(`scripts/illustrations/figures/${name}.js`, "utf8"),
      context,
    );
    const plates = vm.runInContext("geometry()", context);
    assert.equal(plates.length, count);
    for (const plate of plates) {
      const numbers = plate.sil.match(/-?\d+(?:\.\d+)?/g).map(Number);
      for (let i = 0; i < numbers.length; i += 2) {
        assert.ok(numbers[i] > 1 && numbers[i] < 399, `x=${numbers[i]}`);
        assert.ok(
          numbers[i + 1] < 319 && numbers[i + 1] - plate.factor * 18 > 1,
          `y=${numbers[i + 1]}`,
        );
      }
    }
    const html = renderToStaticMarkup(h(Component));
    assert.equal((html.match(/<path/g) ?? []).length, count * 3);
    assert.match(html, /aria-pressed="false"/);
    assert.doesNotMatch(html, /NaN|Infinity|text-chart-2/);
  });

  test(`${name} supports independent activation, cancellation, refs and observer cleanup`, async () => {
    const previous = globalThis.IntersectionObserver;
    const observers = [];
    globalThis.IntersectionObserver = class {
      constructor(callback) {
        this.callback = callback;
        observers.push(this);
      }
      observe(element) {
        this.element = element;
      }
      disconnect() {
        this.disconnected = true;
      }
    };
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const ref = createRef();
    try {
      await act(async () =>
        root.render(
          h(
            "div",
            null,
            h(Component, { ref }),
            h(Component, { onClick: (event) => event.preventDefault() }),
          ),
        ),
      );
      const [first, second] = host.querySelectorAll("button");
      assert.equal(ref.current, first);
      assert.equal(observers[0].element.tagName.toLowerCase(), "svg");
      await act(async () => first.click());
      assert.equal(first.getAttribute("aria-pressed"), "true");
      assert.equal(second.getAttribute("aria-pressed"), "false");
      await act(async () => second.click());
      assert.equal(second.getAttribute("aria-pressed"), "false");
      await act(async () => first.click());
      assert.equal(first.getAttribute("aria-pressed"), "false");
      await act(async () => root.unmount());
      assert.ok(observers.every((observer) => observer.disconnected));
    } finally {
      host.remove();
      globalThis.IntersectionObserver = previous;
    }
  });
}
