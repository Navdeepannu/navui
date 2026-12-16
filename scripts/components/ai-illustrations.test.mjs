import assert from "node:assert/strict";
import test from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";

import { AIAgentHandoff } from "../../registry/illustrations/ai-agent-handoff.tsx";
import { AIContextWindow } from "../../registry/illustrations/ai-context-window.tsx";
import { AIDocumentProcessing } from "../../registry/illustrations/ai-document-processing.tsx";
import { AIModelRouting } from "../../registry/illustrations/ai-model-routing.tsx";
import { AISemanticSearch } from "../../registry/illustrations/ai-semantic-search.tsx";
import { AITokenStream } from "../../registry/illustrations/ai-token-stream.tsx";
import { GrowthSparkline } from "../../registry/illustrations/growth-sparkline.tsx";

for (const Component of [
  AIContextWindow,
  AISemanticSearch,
  AIModelRouting,
  AIDocumentProcessing,
  AITokenStream,
  AIAgentHandoff,
]) {
  test(`${Component.name} renders useful static artwork and supports independent native activation`, async () => {
    const markup = renderToStaticMarkup(
      h(Component, { label: "Explore illustration" }),
    );
    assert.match(markup, /viewBox="0 0 320 216"/);
    assert.doesNotMatch(markup, /NaN|Infinity/);
    assert.match(markup, /aria-pressed="false"/);
    assert.match(markup, /aria-describedby=/);
    assert.doesNotMatch(markup, /min-w-|min-h-|aspect-5\/4/);
    for (const width of [240, 280, 320, 360]) {
      const html = renderToStaticMarkup(
        h("div", { style: { width } }, h(Component)),
      );
      assert.match(html, /viewBox="0 0 320 216"/);
      assert.match(html, /h-auto w-full/);
    }
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    try {
      await act(async () =>
        root.render(h("div", null, h(Component), h(Component))),
      );
      const [first, second] = host.querySelectorAll("button");
      await act(async () => first.click());
      assert.equal(first.getAttribute("aria-pressed"), "true");
      assert.equal(second.getAttribute("aria-pressed"), "false");
      await act(async () => first.click());
      assert.equal(first.getAttribute("aria-pressed"), "false");
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });
}

test("analytics preserves measurements and exposes keyboard inspection without layout-changing controls", async () => {
  const html = renderToStaticMarkup(
    h(GrowthSparkline, { values: [12, 24, 18, 42] }),
  );
  assert.match(html, /Samples: 12, 24, 18, 42/);
  assert.match(html, /C/);
  assert.doesNotMatch(html, /NaN|Infinity/);
  assert.doesNotMatch(
    renderToStaticMarkup(h(GrowthSparkline, { values: [] })),
    /type="range"/,
  );
  assert.doesNotMatch(
    renderToStaticMarkup(h(GrowthSparkline, { label: "" })),
    /type="range"/,
  );
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () =>
      root.render(h(GrowthSparkline, { values: [12, 24, 18, 42] })),
    );
    const range = host.querySelector('input[type="range"]');
    assert.ok(range.className.includes("absolute"));
    await act(async () => {
      range.focus();
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set.call(range, "100");
      range.dispatchEvent(new Event("input", { bubbles: true }));
    });
    assert.equal(range.getAttribute("aria-valuetext"), "Sample 4: 42");
    assert.match(
      host.querySelector("svg").getAttribute("aria-label"),
      /Samples: 12, 24, 18, 42/,
    );
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});
