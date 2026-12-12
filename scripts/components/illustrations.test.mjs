import assert from "node:assert/strict";
import test from "node:test";

import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";

import { ActivityMatrix } from "../../registry/illustrations/activity-matrix.tsx";
import { ComparisonBars } from "../../registry/illustrations/comparison-bars.tsx";
import {
  DottedWorldMap,
  landLocations,
} from "../../registry/illustrations/dotted-world-map.tsx";
import { FastByDefaultIllustration } from "../../registry/illustrations/fast-by-default.tsx";
import { Globe } from "../../registry/illustrations/globe.tsx";
import { GrowthSparkline } from "../../registry/illustrations/growth-sparkline.tsx";
import { LatencyVisualization } from "../../registry/illustrations/latency-visualization.tsx";
import { RadialGauge } from "../../registry/illustrations/radial-gauge.tsx";
import { UptimeTracker } from "../../registry/illustrations/uptime-tracker.tsx";

function markup(Component, props) {
  return renderToStaticMarkup(createElement(Component, props));
}

test("charts handle empty, constant and invalid measurements", () => {
  assert.match(markup(GrowthSparkline, { values: [NaN, Infinity] }), /No data/);
  assert.match(markup(GrowthSparkline, { values: [4, 4] }), /M4,38 L236,38/);
  assert.match(
    markup(GrowthSparkline, { values: [-Number.MAX_VALUE, Number.MAX_VALUE] }),
    /M4,68 L236,8/,
  );
  assert.match(markup(RadialGauge, { value: 200 }), /Completion, 100%/);
  assert.match(
    markup(ActivityMatrix, { levels: [0, NaN, 4], columns: 0 }),
    /1 active of 3 cells/,
  );
  assert.match(
    markup(LatencyVisualization, { values: [20, -10], threshold: 50 }),
    /Samples: 20\. Threshold: 50 ms/,
  );
  const comparison = markup(ComparisonBars, {
    items: [
      { label: "A", value: 25 },
      { label: "B", value: 50 },
    ],
  });
  assert.match(comparison, /width:50%/);
  assert.match(comparison, /width:100%/);
});

test("status labels identify example values and supplied data without color alone", () => {
  assert.match(markup(UptimeTracker), /Example availability intervals/);
  const status = markup(UptimeTracker, { states: ["healthy", "degraded"] });
  assert.match(status, /1 healthy, 1 degraded/);
  assert.doesNotMatch(status, /Example/);
  assert.match(markup(UptimeTracker, { label: "" }), /aria-hidden="true"/);
});

test("geography has deterministic land data, bounded markers and a static globe", () => {
  const hasLand = (latitude, longitude) =>
    landLocations.some(
      (point) => point.latitude === latitude && point.longitude === longitude,
    );
  assert.ok(hasLand(48, 18));
  assert.ok(!hasLand(0, -162));
  assert.match(
    markup(DottedWorldMap, {
      markers: [
        { latitude: 45, longitude: 10, label: "A" },
        { latitude: NaN, longitude: 9, label: "Invalid" },
      ],
      connections: [[0, 1]],
    }),
    /Dotted world map\. A\./,
  );
  const globe = markup(Globe, { animate: false });
  assert.match(globe, /<svg/);
  assert.match(globe, /<circle/);
  assert.doesNotMatch(globe, /data-running=""/);
});

test("repeated illustrations have distinct clip paths and gradients", () => {
  for (const Component of [FastByDefaultIllustration, GrowthSparkline]) {
    const html = renderToStaticMarkup(
      createElement(
        "div",
        null,
        createElement(Component),
        createElement(Component),
      ),
    );
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(ids.length, 2);
    assert.notEqual(ids[0], ids[1]);
  }
});

test("globe animation starts only on intersection and stops when offscreen", async () => {
  const originals = {
    observer: globalThis.IntersectionObserver,
    request: globalThis.requestAnimationFrame,
    cancel: globalThis.cancelAnimationFrame,
    media: window.matchMedia,
    context: window.HTMLCanvasElement.prototype.getContext,
  };
  const callbacks = new Map();
  let intersect;
  let disconnected = false;
  let next = 0;
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      intersect = callback;
    }
    observe() {}
    disconnect() {
      disconnected = true;
    }
  };
  globalThis.requestAnimationFrame = (callback) => {
    callbacks.set(++next, callback);
    return next;
  };
  globalThis.cancelAnimationFrame = (id) => callbacks.delete(id);
  window.matchMedia = () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  });
  window.HTMLCanvasElement.prototype.getContext = () => ({
    scale() {},
    clearRect() {},
    beginPath() {},
    moveTo() {},
    arc() {},
    fill() {},
  });
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () => root.render(createElement(Globe)));
    assert.equal(callbacks.size, 0);
    intersect([{ isIntersecting: true }]);
    assert.equal(callbacks.size, 1);
    const [nextFrame, draw] = [...callbacks][0];
    callbacks.delete(nextFrame);
    draw(100);
    assert.ok(host.querySelector("canvas").hasAttribute("data-running"));
    intersect([{ isIntersecting: false }]);
    assert.equal(callbacks.size, 0);
    assert.ok(!host.querySelector("canvas").hasAttribute("data-running"));
  } finally {
    await act(async () => root.unmount());
    host.remove();
    globalThis.IntersectionObserver = originals.observer;
    globalThis.requestAnimationFrame = originals.request;
    globalThis.cancelAnimationFrame = originals.cancel;
    window.matchMedia = originals.media;
    window.HTMLCanvasElement.prototype.getContext = originals.context;
  }
  assert.ok(disconnected);
});
