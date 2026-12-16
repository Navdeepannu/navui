import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { afterEach, test } from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";

import { BlockPreviewFrame } from "../../components/blocks/block-preview-frame.tsx";
import {
  BLOCK_PREVIEW_CHROME_PX,
  BLOCK_PREVIEW_HEIGHT_MESSAGE,
} from "../../components/blocks/block-preview-height.ts";
import {
  getPreviewMinimumHeight,
  mobilePreviewMinimumHeights,
  previewMinimumHeights,
  previewMobileBreakpoint,
} from "../../components/documentation/preview-size.ts";
import { Button } from "../../registry/components/button.tsx";
import { Input } from "../../registry/components/input.tsx";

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
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 35));
  });
}

test("touch targets reserve space without collapsing visible Button and Input size variants", async () => {
  await mount(
    h(
      "div",
      null,
      ...["xs", "sm", "default", "lg"].map((size) =>
        h(
          "div",
          { key: size },
          h(Button, { size }, size),
          h(Input, { controlSize: size, "aria-label": size }),
        ),
      ),
    ),
  );
  const visuals = [24, 28, 32, 40];
  [...host.querySelectorAll("button")].forEach((button, index) => {
    const inset = Number(
      button.className.match(/\[--touch-inset:(\d+)px\]/)[1],
    );
    assert.equal(visuals[index] + 2 * inset, 44);
    assert.ok(button.classList.contains("pointer-coarse:m-(--touch-inset)"));
    assert.ok(
      button.classList.contains("pointer-coarse:before:-inset-(--touch-inset)"),
    );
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
    compact: 256,
    form: 360,
    overlay: 480,
    default: 360,
    large: 480,
  });
  assert.deepEqual(previewMinimumHeights, {
    compact: 280,
    form: 320,
    overlay: 480,
    default: 320,
    large: 640,
  });
  for (const size of Object.keys(previewMinimumHeights)) {
    for (const width of [320, 360, 390, 430, 639])
      assert.equal(
        getPreviewMinimumHeight(size, width),
        mobilePreviewMinimumHeights[size],
      );
    for (const width of [640, 768, 1024, 1440])
      assert.equal(
        getPreviewMinimumHeight(size, width),
        previewMinimumHeights[size],
      );
  }
});

test("iframe width drives its floor, content can grow and shrink, and the frame stays mounted", async () => {
  let observer,
    observed,
    disconnected = false;
  globalThis.ResizeObserver = class {
    constructor(callback) {
      observer = callback;
    }
    observe(element) {
      observed = element;
    }
    disconnect() {
      disconnected = true;
    }
  };
  const props = {
    blockId: "components/large-example",
    previewPath: "/preview/components/large-example",
    title: "Large example",
    reloadKey: 0,
    width: "full",
    previewSize: "large",
  };
  await mount(h(BlockPreviewFrame, props));
  const frame = host.querySelector("iframe");
  assert.equal(observed, frame);
  assert.equal(frame.parentElement.style.height, "640px");
  async function report(height, overrides = {}) {
    await act(() =>
      window.dispatchEvent(
        new window.MessageEvent("message", {
          origin: window.location.origin,
          source: frame.contentWindow,
          data: {
            type: BLOCK_PREVIEW_HEIGHT_MESSAGE,
            blockId: props.blockId,
            instance: frame.name,
            width: frame.clientWidth || 768,
            height,
          },
          ...overrides,
        }),
      ),
    );
  }
  await report(640 - BLOCK_PREVIEW_CHROME_PX);
  await act(() => {
    Object.defineProperty(frame, "clientWidth", {
      configurable: true,
      value: 390,
    });
    observer([{ contentRect: { width: 390 } }]);
  });
  await report(480 - BLOCK_PREVIEW_CHROME_PX);
  assert.equal(frame.parentElement.style.height, "480px");
  assert.equal(frame.style.height, `${480 - BLOCK_PREVIEW_CHROME_PX}px`);
  await report(900);
  assert.equal(
    frame.parentElement.style.height,
    `${900 + BLOCK_PREVIEW_CHROME_PX}px`,
  );
  await report(100, { origin: "https://untrusted.example" });
  await report(100, { source: window });
  await report(100, {
    data: {
      type: BLOCK_PREVIEW_HEIGHT_MESSAGE,
      blockId: "another-preview",
      height: 100,
    },
  });
  assert.equal(
    frame.parentElement.style.height,
    `${900 + BLOCK_PREVIEW_CHROME_PX}px`,
  );
  await report(480 - BLOCK_PREVIEW_CHROME_PX);
  assert.equal(frame.parentElement.style.height, "480px");
  await act(() => {
    Object.defineProperty(frame, "clientWidth", {
      configurable: true,
      value: 768,
    });
    observer([{ contentRect: { width: 768 } }]);
  });
  assert.equal(frame.parentElement.style.height, "640px");
  assert.equal(host.querySelector("iframe"), frame);
  assert.equal(frame.getAttribute("src"), props.previewPath);
  await act(() => root.unmount());
  root = undefined;
  assert.ok(disconnected);
});

test("block frames reserve estimates, lazy-mount once and reveal only matching measurements", async () => {
  const originalIntersectionObserver = globalThis.IntersectionObserver;
  let intersect;
  let resize;
  globalThis.IntersectionObserver = class {
    constructor(callback, options) {
      if (options?.rootMargin === "320px") intersect = callback;
    }
    observe() {}
    disconnect() {}
  };
  globalThis.ResizeObserver = class {
    constructor(callback) {
      resize = callback;
    }
    observe() {}
    disconnect() {}
  };
  const props = {
    blockId: "base/preview-test",
    previewPath: "/preview/base/preview-test",
    title: "Example",
    reloadKey: 0,
    width: "full",
    previewEstimate: { mobile: 620, tablet: 780, desktop: 960 },
  };
  const frame = () => host.querySelector("iframe");
  const surface = () => host.querySelector("[data-marketing-preview]");
  function setViewport(width) {
    Object.defineProperty(frame(), "clientWidth", {
      configurable: true,
      value: width,
    });
    resize([{ contentRect: { width } }]);
  }
  function report(height, width, overrides = {}) {
    const { data, ...event } = overrides;
    window.dispatchEvent(
      new window.MessageEvent("message", {
        origin: window.location.origin,
        source: frame().contentWindow,
        ...event,
        data: {
          type: BLOCK_PREVIEW_HEIGHT_MESSAGE,
          blockId: props.blockId,
          instance: frame().name,
          width,
          height,
          ...data,
        },
      }),
    );
  }

  try {
    await mount(h(BlockPreviewFrame, props));
    assert.equal(surface().dataset.previewState, "unmounted");
    assert.equal(
      surface().style.getPropertyValue("--preview-desktop-height"),
      "960px",
    );
    assert.equal(frame(), null);
    await act(() => intersect([{ isIntersecting: false }]));
    assert.equal(frame(), null);
    await act(() => intersect([{ isIntersecting: true }]));
    assert.equal(surface().dataset.previewState, "loading");
    assert.equal(frame().hasAttribute("inert"), true);
    assert.equal(frame().hasAttribute("loading"), false);

    await act(() => setViewport(1200));
    assert.equal(surface().style.height, "960px");
    await act(() => report(925, 1200, { origin: "https://example.org" }));
    await act(() => report(925, 1200, { source: window }));
    await act(() =>
      report(925, 1200, { data: { instance: "previous-preview" } }),
    );
    await act(() => report(925, 390));
    assert.equal(surface().dataset.previewState, "loading");
    await act(() => report(925, 1200));
    assert.equal(surface().dataset.previewState, "ready");
    assert.equal(frame().hasAttribute("inert"), false);
    assert.equal(surface().style.height, "927px");

    const originalFrame = frame();
    const previousInstance = frame().name;
    await act(() =>
      root.render(h(BlockPreviewFrame, { ...props, width: 390 })),
    );
    await act(() => setViewport(390));
    assert.equal(frame(), originalFrame);
    await act(() => report(650, 390));
    assert.equal(surface().style.height, "652px");

    await act(() =>
      root.render(
        h(BlockPreviewFrame, { ...props, width: 390, active: false }),
      ),
    );
    await act(() =>
      root.render(h(BlockPreviewFrame, { ...props, width: 390 })),
    );
    assert.equal(frame(), originalFrame);

    await act(() =>
      root.render(h(BlockPreviewFrame, { ...props, reloadKey: 1, width: 390 })),
    );
    assert.notEqual(frame(), originalFrame);
    await act(() => setViewport(390));
    assert.equal(surface().style.height, "652px");
    await act(() => report(700, 390, { data: { instance: previousInstance } }));
    assert.equal(surface().dataset.previewState, "loading");
    await act(() => report(720, 390, { data: { failed: true } }));
    assert.equal(surface().dataset.previewState, "failed");
    await act(() => surface().querySelector("button").click());
    await act(() => setViewport(390));
    assert.equal(surface().dataset.previewState, "loading");
    assert.equal(surface().style.height, "652px");
    await act(() => report(300, 390));
    assert.equal(surface().dataset.previewState, "ready");
    assert.equal(surface().style.height, "302px");
  } finally {
    if (originalIntersectionObserver)
      globalThis.IntersectionObserver = originalIntersectionObserver;
    else delete globalThis.IntersectionObserver;
  }
});

test("responsive stage, toolbar and disclosure styles stay documentation-scoped", async () => {
  const toolbar = await readFile(
    "components/blocks/block-showcase-tabs.tsx",
    "utf8",
  );
  const route = await readFile(
    "app/preview/[designSystem]/[slug]/page.tsx",
    "utf8",
  );
  assert.ok(route.includes("min-h-(--preview-min-mobile)"));
  assert.ok(route.includes("sm:min-h-(--preview-min-desktop)"));
  assert.ok(
    route.includes(
      "mobilePreviewMinimumHeights[getComponentPreviewSize(item.slug)] - BLOCK_PREVIEW_CHROME_PX",
    ),
  );
  assert.ok(toolbar.includes("pointer-coarse:before:hidden"));
  assert.ok(toolbar.includes("pointer-coarse:min-h-11"));
  assert.ok(toolbar.includes("pointer-coarse:gap-3 pointer-coarse:p-1.5"));
  const agent = await readFile(
    "components/documentation/agent-view.tsx",
    "utf8",
  );
  assert.match(agent, /min-h-10 w-full[\s\S]*?pointer-coarse:min-h-11/);
});
