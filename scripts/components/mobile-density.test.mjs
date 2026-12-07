import assert from "node:assert/strict";
import { test, afterEach } from "node:test";
import { readFile } from "node:fs/promises";
import { createElement as h, act } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "../../registry/components/button.tsx";
import { Input } from "../../registry/components/input.tsx";
import { BlockPreviewFrame } from "../../components/blocks/block-preview-frame.tsx";
import {
  previewMinimumHeights,
  mobilePreviewMinimumHeights,
  getPreviewMinimumHeight,
  previewMobileBreakpoint,
} from "../../components/documentation/preview-size.ts";
import {
  BLOCK_PREVIEW_CHROME_PX,
  BLOCK_PREVIEW_HEIGHT_MESSAGE,
} from "../../components/blocks/block-preview-height.ts";

let host, root;
const OriginalResizeObserver = globalThis.ResizeObserver;
afterEach(async () => {
  if (root) await act(() => root.unmount());
  host?.remove();
  root = undefined;
  globalThis.ResizeObserver = OriginalResizeObserver;
});
async function mount(element) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(() => root.render(element));
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 35)); });
}

test("touch targets reserve space without collapsing visible Button and Input size variants", async () => {
  await mount(h("div", null, ...["xs", "sm", "default", "lg"].map((size) =>
    h("div", { key: size }, h(Button, { size }, size), h(Input, { controlSize: size, "aria-label": size })),
  )));
  const visuals = [24, 28, 32, 40];
  [...host.querySelectorAll("button")].forEach((button, index) => {
    const inset = Number(button.className.match(/\[--touch-inset:(\d+)px\]/)[1]);
    assert.equal(visuals[index] + 2 * inset, 44);
    assert.ok(button.classList.contains("pointer-coarse:m-(--touch-inset)"));
    assert.ok(button.classList.contains("pointer-coarse:before:-inset-(--touch-inset)"));
    assert.ok(!button.className.includes("pointer-coarse:min-h-11"));
  });
  for (const input of host.querySelectorAll("input")) {
    assert.ok(input.classList.contains("text-base"));
    assert.ok(input.classList.contains("sm:pointer-fine:text-[13px]"));
    assert.ok(!input.className.includes("pointer-coarse:min-h-11"));
  }
  for (const name of ["select", "combobox", "menu"]) {
    const source = await readFile(`registry/components/${name}.tsx`, "utf8");
    assert.ok(source.includes("pointer-coarse:min-h-10"));
    assert.ok(!source.includes("pointer-coarse:min-h-11"));
    assert.ok(!source.includes("pointer-coarse:size-11"));
  }
});

test("one preview policy keeps desktop floors and supplies mobile floors at all requested widths", () => {
  assert.equal(previewMobileBreakpoint, 640);
  assert.deepEqual(mobilePreviewMinimumHeights, {
    compact: 256, form: 360, overlay: 480, default: 360, large: 480,
  });
  assert.deepEqual(previewMinimumHeights, {
    compact: 280, form: 320, overlay: 480, default: 320, large: 640,
  });
  for (const size of Object.keys(previewMinimumHeights)) {
    for (const width of [320, 360, 390, 430, 639])
      assert.equal(getPreviewMinimumHeight(size, width), mobilePreviewMinimumHeights[size]);
    for (const width of [640, 768, 1024, 1440])
      assert.equal(getPreviewMinimumHeight(size, width), previewMinimumHeights[size]);
  }
});

test("iframe width drives its floor, content can grow and shrink, and the frame stays mounted", async () => {
  let observer, observed, disconnected = false;
  globalThis.ResizeObserver = class {
    constructor(callback) { observer = callback; }
    observe(element) { observed = element; }
    disconnect() { disconnected = true; }
  };
  const props = {
    blockId: "components/large-example", previewPath: "/preview/components/large-example",
    title: "Large example", reloadKey: 0, width: "full", previewSize: "large",
  };
  await mount(h(BlockPreviewFrame, props));
  const frame = host.querySelector("iframe");
  assert.equal(observed, frame);
  assert.equal(frame.parentElement.style.height, "640px");
  async function report(height, overrides = {}) {
    await act(() => window.dispatchEvent(new window.MessageEvent("message", {
      origin: window.location.origin, source: frame.contentWindow,
      data: { type: BLOCK_PREVIEW_HEIGHT_MESSAGE, blockId: props.blockId, height },
      ...overrides,
    })));
  }
  await report(640 - BLOCK_PREVIEW_CHROME_PX);
  await act(() => observer([{ contentRect: { width: 390 } }]));
  await report(480 - BLOCK_PREVIEW_CHROME_PX);
  assert.equal(frame.parentElement.style.height, "480px");
  assert.equal(frame.style.height, `${480 - BLOCK_PREVIEW_CHROME_PX}px`);
  await report(900);
  assert.equal(frame.parentElement.style.height, `${900 + BLOCK_PREVIEW_CHROME_PX}px`);
  await report(100, { origin: "https://untrusted.example" });
  await report(100, { source: window });
  await report(100, { data: { type: BLOCK_PREVIEW_HEIGHT_MESSAGE, blockId: "another-preview", height: 100 } });
  assert.equal(frame.parentElement.style.height, `${900 + BLOCK_PREVIEW_CHROME_PX}px`);
  await report(480 - BLOCK_PREVIEW_CHROME_PX);
  assert.equal(frame.parentElement.style.height, "480px");
  await act(() => observer([{ contentRect: { width: 768 } }]));
  assert.equal(frame.parentElement.style.height, "640px");
  assert.equal(host.querySelector("iframe"), frame);
  assert.equal(frame.getAttribute("src"), props.previewPath);
  await act(() => root.unmount());
  root = undefined;
  assert.ok(disconnected);
});

test("block frames reserve loading space, fit reported content and do not install the component width observer", async () => {
  globalThis.ResizeObserver = class {
    constructor() { assert.fail("block preview must not install a component width observer"); }
  };
  await mount(h(BlockPreviewFrame, {
    blockId: "base/example", previewPath: "/preview/base/example", title: "Example",
    reloadKey: 0, width: "full",
  }));
  const frame = host.querySelector("iframe");
  assert.equal(frame.parentElement.style.height, "240px");
  assert.equal(frame.style.height, "238px");
  await act(() => window.dispatchEvent(new window.MessageEvent("message", {
    origin: window.location.origin, source: frame.contentWindow,
    data: { type: BLOCK_PREVIEW_HEIGHT_MESSAGE, blockId: "base/example", height: 100 },
  })));
  assert.equal(frame.parentElement.style.height, "102px");
  assert.equal(frame.style.height, "100px");
});

test("responsive stage, toolbar and disclosure styles stay documentation-scoped", async () => {
  const css = await readFile("app/globals.css", "utf8");
  const route = await readFile("app/preview/[designSystem]/[slug]/page.tsx", "utf8");
  assert.match(css, /\.component-preview-stage\s*\{\s*min-height: var\(--preview-min-mobile\)/);
  assert.match(css, /@media \(width >= 40rem\)[\s\S]*?min-height: var\(--preview-min-desktop\)/);
  assert.ok(route.includes("mobilePreviewMinimumHeights[getComponentPreviewSize(item.slug)] - BLOCK_PREVIEW_CHROME_PX"));
  assert.match(css, /\[data-foundation-toolbar\] \[role="tab"\]::before[\s\S]*?inset: -0.375rem 0/);
  assert.match(css, /\[data-foundation-toolbar\] \[data-preview-controls\][\s\S]*?gap: 0.75rem/);
  const agent = await readFile("components/documentation/agent-view.tsx", "utf8");
  assert.match(agent, /min-h-10 w-full[\s\S]*?pointer-coarse:min-h-11/);
});
