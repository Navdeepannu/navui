import assert from "node:assert/strict";
import test from "node:test";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

import { BlockShowcaseTabs } from "../../components/blocks/block-showcase-tabs.tsx";
import { getBlockInstallCommands } from "../../registry/install.ts";

function presentation(implementation, slug, code, registryDependencies) {
  const target = `components/blocks/base/header/${slug}.tsx`;
  return {
    implementation,
    blockId: `base/${slug}`,
    previewPath: `/preview/base/${slug}`,
    commands: getBlockInstallCommands({ registryName: `base-${slug}` }),
    sourceFiles: [{ target, code, highlightedCode: `<pre>${code}</pre>` }],
    dependencies: [],
    registryDependencies,
  };
}

test("the block family controls preview, install and copied source across tabs", async () => {
  const shadcn = presentation("shadcn", "header-one", "shadcn source", ["button"]);
  const sdk = presentation("ui-sdk", "header-one-ui-sdk", "SDK source", []);
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const clipboard = [];
  const oldClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");

  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: async (text) => clipboard.push(text) },
  });

  try {
    await act(async () => root.render(createElement(BlockShowcaseTabs, {
      title: "Header One", ...sdk, initialFamily: "ui-sdk", presentations: [shadcn, sdk],
    })));
    const family = host.querySelector('button[aria-label="Header One implementation: UI SDK"]');
    assert.ok(family);
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 35)); });
    assert.equal(host.querySelector('select[aria-label="Header One implementation"]'), null);
    assert.equal(host.querySelector("iframe").getAttribute("src"), sdk.previewPath);

    const tab = (label) => [...host.querySelectorAll('[role="tab"]')]
      .find((element) => element.textContent === label);
    await act(async () => tab("Code").click());
    assert.match(host.textContent, /SDK source/);
    await act(async () => host.querySelector('[aria-label="Copy selected file"]').click());
    assert.equal(clipboard.at(-1), "SDK source");

    await act(async () => family.click());
    const options = [...document.querySelectorAll('[role="menuitemradio"]')];
    assert.equal(options.find(item => item.textContent === "UI SDK").getAttribute("aria-checked"), "true");
    await act(async () => options.find(item => item.textContent === "shadcn/ui").click());
    assert.equal(family.getAttribute("aria-expanded"), "false");
    assert.match(host.textContent, /shadcn source/);
    assert.ok(host.textContent.includes(shadcn.commands.npm));
    await act(async () => host.querySelector('[aria-label="Copy selected file"]').click());
    assert.equal(clipboard.at(-1), "shadcn source");
    await act(async () => { tab("Preview").click(); await new Promise(resolve => setTimeout(resolve, 35)); });
    assert.equal(family.textContent, "shadcn/ui");
    assert.equal(host.querySelector("iframe").getAttribute("src"), shadcn.previewPath);
  } finally {
    await act(async () => root.unmount());
    host.remove();
    if (oldClipboard) Object.defineProperty(navigator, "clipboard", oldClipboard);
    else delete navigator.clipboard;
  }
});
