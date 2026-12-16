import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createElement as h, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";

import { BlockPreviewFrame } from "../../components/blocks/block-preview-frame.tsx";
import {
  BLOCK_PREVIEW_ACTIVATE_MESSAGE,
  BLOCK_PREVIEW_HEIGHT_MESSAGE,
} from "../../components/blocks/block-preview-height.ts";
import { BlockPreviewResizeReporter } from "../../components/blocks/block-preview-resize-reporter.tsx";

const originalIntersection = globalThis.IntersectionObserver;
const originalResize = globalThis.ResizeObserver;
const parentWindow = window;
const parentDocument = document;
let root, host, documentFrame;
let intersections = [],
  resizes = [];

async function settle(action, milliseconds = 0) {
  await act(async () => {
    action?.();
    await new Promise((resolve) => setTimeout(resolve, milliseconds));
  });
}

async function mount(props) {
  intersections = [];
  resizes = [];
  globalThis.IntersectionObserver = class {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      intersections.push(this);
    }
    observe() {}
    disconnect() {}
  };
  globalThis.ResizeObserver = class {
    constructor(callback) {
      resizes.push(callback);
    }
    observe() {}
    disconnect() {}
  };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await settle(() => root.render(h(BlockPreviewFrame, props)));
}

async function intersect(inViewport, nearby = true) {
  await settle(() => {
    for (const observer of intersections) {
      observer.callback([
        { isIntersecting: observer.options?.rootMargin ? nearby : inViewport },
      ]);
    }
  });
}

function report(frame, blockId, height = 640, overrides = {}) {
  window.dispatchEvent(
    new window.MessageEvent("message", {
      origin: window.location.origin,
      source: frame.contentWindow,
      data: {
        type: BLOCK_PREVIEW_HEIGHT_MESSAGE,
        blockId,
        instance: frame.name,
        width: 390,
        height,
        ...overrides,
      },
    }),
  );
}

const props = {
  blockId: "base/loading-probe",
  previewPath: "/preview/base/loading-probe",
  title: "Loading probe",
  reloadKey: 0,
  width: 390,
  previewEstimate: { mobile: 620, tablet: 780, desktop: 960 },
};

afterEach(async () => {
  if (root) await settle(() => root.unmount());
  root = null;
  host?.remove();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: parentWindow,
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: parentDocument,
  });
  documentFrame?.remove();
  documentFrame = null;
  globalThis.IntersectionObserver = originalIntersection;
  globalThis.ResizeObserver = originalResize;
});

test("offscreen reservations and fast readiness never display loading indicators", async () => {
  await mount(props);
  await settle(null, 210);
  assert.equal(host.querySelector("iframe"), null);
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
  await intersect(false);
  const frame = host.querySelector("iframe");
  assert.ok(frame);
  await settle(null, 210);
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
  await intersect(true);
  await settle(() => report(frame, props.blockId, 640, { initial: true }));
  assert.equal(
    host.querySelector("[data-preview-state]").dataset.previewState,
    "ready",
  );
  assert.equal(frame.parentElement.style.height, "642px");
  assert.equal(frame.hasAttribute("inert"), false);
  await settle(null, 530);
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
  assert.equal(host.querySelector("[data-preview-spinner]"), null);
});

test("slow loads show delayed feedback and remove it immediately without replay on scroll or resize", async () => {
  await mount(props);
  await intersect(true);
  const frame = host.querySelector("iframe");
  await settle(null, 100);
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
  await settle(null, 120);
  assert.ok(host.querySelector('[data-slot="skeleton"]'));
  assert.equal(host.querySelector("[data-preview-spinner]"), null);
  await settle(null, 320);
  assert.ok(host.querySelector("[data-preview-spinner]"));
  await settle(() => report(frame, props.blockId));
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
  await intersect(false);
  await intersect(true);
  await settle(() => {
    for (const resize of resizes) resize([{ contentRect: { width: 390 } }]);
    report(frame, props.blockId, 700);
  });
  assert.equal(host.querySelector("iframe"), frame);
  assert.equal(frame.parentElement.style.height, "702px");
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
  await settle(() =>
    root.render(h(BlockPreviewFrame, { ...props, active: false })),
  );
  await settle(() => root.render(h(BlockPreviewFrame, props)));
  assert.equal(host.querySelector("iframe"), frame);
});

test("resets and implementation switches clear old timers, reject stale reports and retain cached dimensions", async () => {
  await mount(props);
  await intersect(true);
  const oldFrame = host.querySelector("iframe");
  await settle(() => {
    for (const resize of resizes) resize([{ contentRect: { width: 390 } }]);
    report(oldFrame, props.blockId, 580);
  });
  await settle(() =>
    root.render(h(BlockPreviewFrame, { ...props, reloadKey: 1 })),
  );
  const frame = host.querySelector("iframe");
  assert.notEqual(frame, oldFrame);
  await settle(() => {
    for (const resize of resizes) resize([{ contentRect: { width: 390 } }]);
  });
  assert.equal(frame.parentElement.style.height, "582px");
  await settle(() =>
    report(frame, props.blockId, 100, { instance: oldFrame.name }),
  );
  assert.equal(frame.parentElement.dataset.previewState, "loading");
  const sdk = {
    ...props,
    blockId: "base/loading-probe-ui-sdk",
    previewPath: "/preview/base/loading-probe-ui-sdk",
  };
  await settle(() => root.render(h(BlockPreviewFrame, sdk)));
  const sdkFrame = host.querySelector("iframe");
  assert.notEqual(frame, sdkFrame);
  await settle(() => report(sdkFrame, sdk.blockId, 600));
  await settle(null, 530);
  assert.equal(sdkFrame.parentElement.dataset.previewState, "ready");
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
});

test("switching a still-loading implementation cancels its indicator timers", async () => {
  await mount(props);
  await intersect(true);
  await settle(null, 100);
  const sdk = {
    ...props,
    blockId: "base/timer-switch-ui-sdk",
    previewPath: "/preview/base/timer-switch-ui-sdk",
  };
  await settle(() => root.render(h(BlockPreviewFrame, sdk)));
  await settle(null, 100);
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
  const frame = host.querySelector("iframe");
  await settle(() => report(frame, sdk.blockId));
  await settle(null, 450);
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
  assert.equal(host.querySelector("[data-preview-spinner]"), null);
});

test("component previews use the same delayed loading treatment and preserve their size floor", async () => {
  const component = {
    ...props,
    blockId: "components/loading-probe",
    previewPath: "/preview/components/loading-probe",
    previewSize: "compact",
  };
  await mount(component);
  await intersect(true);
  const frame = host.querySelector("iframe");
  await settle(null, 210);
  assert.ok(host.querySelector('[data-slot="skeleton"]'));
  await settle(() => report(frame, component.blockId, 100));
  assert.equal(frame.parentElement.style.height, "256px");
  assert.equal(host.querySelector('[data-slot="skeleton"]'), null);
});

test("preview content waits for fonts and activation, reports before entrance frames, and retains state across theme and visibility changes", async () => {
  documentFrame = parentDocument.createElement("iframe");
  documentFrame.src = "http://localhost/preview/base/gate-probe";
  parentDocument.body.append(documentFrame);
  const childWindow = documentFrame.contentWindow;
  const childDocument = childWindow.document;
  childWindow.name = "navui-preview-gate-test";
  childDocument.open();
  childDocument.write(
    '<html><head></head><body><div data-block-preview-root><div id="mount"></div></div></body></html>',
  );
  childDocument.close();
  Object.defineProperty(childDocument, "readyState", {
    configurable: true,
    value: "complete",
  });
  let finishFonts;
  const fonts = new childWindow.EventTarget();
  fonts.status = "loading";
  fonts.ready = new Promise((resolve) => {
    finishFonts = () => {
      fonts.status = "loaded";
      resolve();
    };
  });
  fonts.load = async () => [];
  Object.defineProperty(childDocument, "fonts", {
    configurable: true,
    value: fonts,
  });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: childWindow,
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: childDocument,
  });
  const order = [];
  const oldClass = parentDocument.documentElement.className;
  parentDocument.documentElement.classList.add("dark");
  function onReport(event) {
    if (
      event.data?.type === BLOCK_PREVIEW_HEIGHT_MESSAGE &&
      event.source === childWindow
    )
      order.push("measured");
  }
  parentWindow.addEventListener("message", onReport);
  let mounts = 0;
  function Probe() {
    useLayoutEffect(() => {
      mounts++;
      assert.ok(childDocument.documentElement.classList.contains("dark"));
      const job = childWindow.requestAnimationFrame(() =>
        order.push("entrance"),
      );
      return () => childWindow.cancelAnimationFrame(job);
    }, []);
    return h(
      "div",
      {
        "data-block-preview-content": "",
        ref: (element) => {
          if (element)
            Object.defineProperty(element, "offsetHeight", {
              configurable: true,
              value: 140,
            });
        },
      },
      h("input", { defaultValue: "Retained" }),
    );
  }
  function activate(active, overrides = {}) {
    childWindow.dispatchEvent(
      new childWindow.MessageEvent("message", {
        origin: childWindow.location.origin,
        source: parentWindow,
        data: {
          type: BLOCK_PREVIEW_ACTIVATE_MESSAGE,
          blockId: props.blockId,
          instance: childWindow.name,
          active,
          ...overrides,
        },
      }),
    );
  }
  try {
    host = childDocument.querySelector("#mount");
    root = createRoot(host);
    await settle(() =>
      root.render(
        h(BlockPreviewResizeReporter, { blockId: props.blockId }, h(Probe)),
      ),
    );
    await settle(() => activate(true));
    assert.equal(host.querySelector("input"), null);
    await settle(() => activate(false));
    await settle(() => finishFonts());
    assert.equal(host.querySelector("input"), null);
    await settle(() => activate(true, { instance: "obsolete" }));
    assert.equal(host.querySelector("input"), null);
    await settle(() => activate(true));
    const input = host.querySelector("input");
    assert.ok(input);
    await settle();
    assert.deepEqual(order, ["measured"]);
    await settle(null, 35);
    assert.deepEqual(order, ["measured", "entrance"]);
    await settle(() => {
      input.value = "Edited";
      activate(false);
      parentDocument.documentElement.classList.remove("dark");
    });
    assert.equal(
      childDocument.documentElement.classList.contains("dark"),
      false,
    );
    await settle(() => activate(true));
    assert.equal(host.querySelector("input"), input);
    assert.equal(input.value, "Edited");
    assert.equal(mounts, 1);
  } finally {
    parentWindow.removeEventListener("message", onReport);
    parentDocument.documentElement.className = oldClass;
  }
});
