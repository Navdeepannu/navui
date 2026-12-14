import assert from "node:assert/strict";
import test from "node:test";

import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

import {
  getBlockDefinition,
  getBlocksByCategory,
} from "../../registry/blocks.ts";
import CodeDemoOne from "../../registry/blocks/base/code-demo/code-demo-one/code-demo-one.tsx";
import CodeDemoTwo from "../../registry/blocks/base/code-demo/code-demo-two/code-demo-two.tsx";
import ReviewLens from "../../registry/blocks/base/interactive-features/interactive-feature-one/interactive-feature-one.tsx";
import InteractiveFeatureThree from "../../registry/blocks/base/interactive-features/interactive-feature-three/interactive-feature-three.tsx";
import { getBlockInstallCommand } from "../../registry/install.ts";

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

test("code demo discovery, preview components and install commands use their canonical names", () => {
  assert.deepEqual(
    getBlocksByCategory("base", "code-demo").map((block) => block.slug),
    ["code-demo-one", "code-demo-two"],
  );
  for (const [slug, component] of [
    ["code-demo-one", CodeDemoOne],
    ["code-demo-two", CodeDemoTwo],
  ]) {
    const block = getBlockDefinition("base", slug);
    assert.equal(block.component, component);
    assert.equal(
      getBlockInstallCommand(block),
      `npx shadcn@latest add @navui/base-${slug}`,
    );
  }
  assert.equal(getBlockDefinition("base", "webhook-payload"), undefined);
});

test("code demos switch examples and copy the active code", async () => {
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
    for (const Demo of [CodeDemoOne, CodeDemoTwo]) {
      navigator.clipboard.writeText = async (text) => {
        copied = text;
      };
      await withBlock(createElement(Demo), async (host) => {
        assert.match(host.querySelector("code").textContent, /generateText/);
        await act(async () =>
          host.querySelector('[aria-label="Copy code"]').click(),
        );
        assert.match(copied, /import \{ generateText \} from 'ai';/);
        assert.equal(
          host.querySelector('[role="status"]').textContent,
          "Code copied to clipboard.",
        );
        const tabs = [...host.querySelectorAll('[role="tab"]')];
        await act(async () => tabs[1].click());
        assert.equal(tabs[1].getAttribute("aria-selected"), "true");
        const panel = document.getElementById(
          tabs[1].getAttribute("aria-controls"),
        );
        assert.match(panel.querySelector("code").textContent, /streamText/);
        await act(async () =>
          host.querySelector('[aria-label="Copy code"]').click(),
        );
        assert.match(copied, /import \{ streamText \} from 'ai';/);
        assert.doesNotMatch(copied, /generateText/);
        navigator.clipboard.writeText = async () => {
          throw new Error("Clipboard unavailable");
        };
        await act(async () =>
          host.querySelector('[aria-label="Code copied"]').click(),
        );
        assert.match(
          host.querySelector('[role="status"]').textContent,
          /copy it manually/,
        );
      });
    }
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
