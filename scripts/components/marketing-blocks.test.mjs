import assert from "node:assert/strict";
import test from "node:test";

import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

import WebhookPayload from "../../registry/blocks/base/code-demo/code-demo-one/code-demo-one.tsx";
import ReviewLens from "../../registry/blocks/base/interactive-features/interactive-feature-one/interactive-feature-one.tsx";
import InteractiveFeatureThree from "../../registry/blocks/base/interactive-features/interactive-feature-three/interactive-feature-three.tsx";

async function withBlock(render, check) {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    await act(async () => root.render(render));
    await check(host);
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
}

test("webhook source highlights JSON values and copies the exact supplied payload", async () => {
  const payload =
    '{\n  "note": "<tag> \\"quoted\\"",\n  "delta": -12.5e-3,\n  "enabled": false\n}';
  const initialClipboard = Object.getOwnPropertyDescriptor(
    navigator,
    "clipboard",
  );
  let copied;
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: async (text) => {
        copied = text;
      },
    },
  });

  try {
    await withBlock(
      createElement(WebhookPayload, { payload }),
      async (host) => {
        const tokens = [
          ...host.querySelectorAll("code span[class*='dark:']"),
        ].map((token) => token.textContent);
        assert.deepEqual(tokens, [
          '"note"',
          '"<tag> \\"quoted\\""',
          '"delta"',
          "-12.5e-3",
          '"enabled"',
          "false",
        ]);
        assert.equal(host.querySelector("code tag"), null);
        await act(async () => host.querySelector("button").click());
        assert.equal(copied, payload);
        assert.equal(
          host.querySelector('[role="status"]').textContent,
          "JSON copied to clipboard.",
        );
        navigator.clipboard.writeText = async () => {
          throw new Error("Clipboard unavailable");
        };
        await act(async () => host.querySelector("button").click());
        assert.match(
          host.querySelector('[role="status"]').textContent,
          /copy it manually/,
        );
      },
    );
  } finally {
    if (initialClipboard)
      Object.defineProperty(navigator, "clipboard", initialClipboard);
    else delete navigator.clipboard;
  }
});

test("review tabs switch the selected panel and keep a single active tab", async () => {
  await withBlock(createElement(ReviewLens), async (host) => {
    const tabs = [...host.querySelectorAll('[role="tab"]')];
    assert.equal(tabs[0].getAttribute("aria-selected"), "true");
    await act(async () => tabs[1].click());
    assert.equal(tabs[0].getAttribute("aria-selected"), "false");
    assert.equal(tabs[1].getAttribute("aria-selected"), "true");
    const activePanel = document.getElementById(
      tabs[1].getAttribute("aria-controls"),
    );
    assert.match(activePanel.textContent, /Platform team/);
  });
});

test("the relocated release workflow still switches its selected release", async () => {
  await withBlock(createElement(InteractiveFeatureThree), async (host) => {
    const releases = [...host.querySelectorAll("button[aria-pressed]")];
    assert.ok(releases.length > 1);
    assert.equal(releases[0].getAttribute("aria-pressed"), "true");
    await act(async () => releases[1].click());
    assert.equal(releases[0].getAttribute("aria-pressed"), "false");
    assert.equal(releases[1].getAttribute("aria-pressed"), "true");
  });
});
