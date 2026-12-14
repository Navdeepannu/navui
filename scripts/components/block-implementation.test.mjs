import assert from "node:assert/strict";
import test from "node:test";

import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

import { getBlockDocumentation } from "../../components/blocks/block-documentation.ts";
import { BlockShowcaseTabs } from "../../components/blocks/block-showcase-tabs.tsx";
import { blockImplementations } from "../../registry/catalog.ts";
import { getBlockInstallCommands } from "../../registry/install.ts";

function presentation(implementation, slug, code, registryDependencies) {
  const target = `components/blocks/${slug}.tsx`;
  return {
    implementation,
    documentation: getBlockDocumentation(
      blockImplementations.find((block) => block.slug === slug) ?? {
        designSystem: "base",
        category: "header",
        slug,
        concept: slug,
        description: "A reusable header block.",
        implementation,
        registry: {
          files: [
            { source: `registry/blocks/base/header/${slug}/${slug}.tsx` },
          ],
        },
      },
    ),
    blockId: `base/${slug}`,
    previewPath: `/preview/base/${slug}`,
    commands: getBlockInstallCommands({ registryName: `base-${slug}` }),
    sourceFiles: [{ target, code, highlightedCode: `<pre>${code}</pre>` }],
    dependencies: [],
    registryDependencies,
  };
}

test("the block family controls preview, install and copied source across tabs", async () => {
  const shadcn = presentation("shadcn", "header-one", "shadcn source", [
    "button",
  ]);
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
    await act(async () =>
      root.render(
        createElement(BlockShowcaseTabs, {
          title: "Header One",
          ...sdk,
          initialFamily: "ui-sdk",
          presentations: [shadcn, sdk],
        }),
      ),
    );
    const family = host.querySelector(
      '[aria-label="Header One implementation"]',
    );
    const familyOption = (name) =>
      [...family.querySelectorAll("button")].find(
        (item) => item.textContent === name,
      );
    assert.ok(family);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 35));
    });
    assert.equal(
      host.querySelector('select[aria-label="Header One implementation"]'),
      null,
    );
    assert.equal(
      host.querySelector("iframe").getAttribute("src"),
      sdk.previewPath,
    );

    const tab = (label) =>
      host.querySelector(`[aria-label="Show ${label.toLowerCase()}"]`);
    await act(async () => tab("Code").click());
    assert.match(host.textContent, /SDK source/);
    await act(async () =>
      host.querySelector('[aria-label="Copy selected file"]').click(),
    );
    assert.equal(clipboard.at(-1), "SDK source");

    assert.equal(familyOption("UI SDK").getAttribute("aria-pressed"), "true");
    await act(async () => familyOption("shadcn/ui").click());
    assert.equal(
      familyOption("shadcn/ui").getAttribute("aria-pressed"),
      "true",
    );
    assert.match(host.textContent, /shadcn source/);
    assert.ok(host.textContent.includes(shadcn.commands.npm));
    await act(async () =>
      host.querySelector('[aria-label="Copy selected file"]').click(),
    );
    assert.equal(clipboard.at(-1), "shadcn source");
    await act(async () => tab("Preview").click());
    await act(async () => {
      await new Promise(requestAnimationFrame);
    });
    assert.equal(familyOption("UI SDK").getAttribute("aria-pressed"), "false");
    assert.equal(
      host.querySelector("iframe").getAttribute("src"),
      shadcn.previewPath,
    );
  } finally {
    await act(async () => root.unmount());
    host.remove();
    if (oldClipboard)
      Object.defineProperty(navigator, "clipboard", oldClipboard);
    else delete navigator.clipboard;
  }
});

async function withPreviews(element, check) {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const clipboard = [];
  const oldClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: async (value) => clipboard.push(value) },
  });
  localStorage.setItem("navui:package-manager", "pnpm");
  try {
    await act(async () => {
      root.render(element);
      await new Promise((resolve) => setTimeout(resolve, 35));
    });
    await check(host, clipboard);
  } finally {
    await act(() => root.unmount());
    host.remove();
    localStorage.clear();
    if (oldClipboard)
      Object.defineProperty(navigator, "clipboard", oldClipboard);
    else delete navigator.clipboard;
  }
}

async function settle(action) {
  await act(async () => {
    action();
    await new Promise((resolve) => setTimeout(resolve, 35));
  });
}

test("per-block implementation changes update all contextual actions, dependencies and destinations", async () => {
  const shadcn = presentation("shadcn", "header-one", "shadcn source", [
    "button",
  ]);
  const sdk = {
    ...presentation("ui-sdk", "header-one-ui-sdk", "SDK source", [
      "@navui/button",
    ]),
    dependencies: ["@ui-sdk/react"],
  };
  await withPreviews(
    createElement(BlockShowcaseTabs, {
      title: "Header One",
      ...shadcn,
      presentations: [shadcn, sdk],
    }),
    async (host) => {
      const toolbar = host.querySelector("[data-block-toolbar]");
      assert.ok(
        toolbar.contains(
          host.querySelector('button[aria-label$="install command"]'),
        ),
      );
      assert.ok(
        host
          .querySelector('button[aria-label$="install command"]')
          .compareDocumentPosition(
            host.querySelector("[data-preview-controls]"),
          ) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
      const implementation = host.querySelector(
        '[aria-label="Header One implementation"]',
      );
      await settle(() =>
        [...implementation.querySelectorAll("button")]
          .find((button) => button.textContent === "UI SDK")
          .click(),
      );
      assert.equal(
        host.querySelector("iframe").getAttribute("src"),
        sdk.previewPath,
      );
      assert.equal(
        host
          .querySelector('a[aria-label^="Enter Full Screen Header One"]')
          .getAttribute("href"),
        sdk.previewPath,
      );
      assert.ok(
        host
          .querySelector('button[aria-label$="install command"]')
          .getAttribute("title")
          .includes(sdk.commands.pnpm),
      );
      const controls = toolbar.querySelector("[data-preview-controls]");
      const fullSize = controls.querySelector(
        'a[aria-label^="Enter Full Screen Header One"]',
      );
      const reload = controls.querySelector(
        'button[aria-label="Reload Header One preview"]',
      );
      assert.equal(fullSize.getAttribute("target"), "_blank");
      assert.ok(
        controls
          .querySelector("[data-block-copy-actions]")
          .compareDocumentPosition(fullSize) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
      const frame = host.querySelector("iframe");
      await settle(() => reload.click());
      assert.notEqual(host.querySelector("iframe"), frame);
      assert.equal(
        host.querySelector("iframe").getAttribute("src"),
        sdk.previewPath,
      );
      await settle(() =>
        host.querySelector('[aria-label="Show code"]').click(),
      );
      assert.doesNotMatch(host.textContent, /Installation dependencies/);
      assert.match(host.textContent, /SDK source/);
    },
  );
});

test("two previews keep independent family selections and shared blocks retain one installation payload", async () => {
  const shadcn = presentation("shadcn", "header-one", "shadcn source", []);
  const sdk = presentation("ui-sdk", "header-one-ui-sdk", "SDK source", []);
  const shared = presentation("independent", "shared", "shared source", []);
  await withPreviews(
    createElement(
      "div",
      null,
      ...["First", "Second"].map((title) =>
        createElement(
          "section",
          { key: title, "data-test": title },
          createElement(BlockShowcaseTabs, {
            title,
            ...sdk,
            presentations: [shadcn, sdk],
            initialFamily: "ui-sdk",
          }),
        ),
      ),
      createElement(
        "section",
        { "data-test": "Shared" },
        createElement(BlockShowcaseTabs, {
          title: "Shared",
          ...shared,
          presentations: [shared],
          initialFamily: "ui-sdk",
        }),
      ),
    ),
    async (host) => {
      const first = host.querySelector('[data-test="First"]');
      const second = host.querySelector('[data-test="Second"]');
      const sharedHost = host.querySelector('[data-test="Shared"]');
      await settle(() =>
        first
          .querySelector('[aria-label="First implementation"] button')
          .click(),
      );
      assert.equal(
        first.querySelector("iframe").getAttribute("src"),
        shadcn.previewPath,
      );
      assert.equal(
        second.querySelector("iframe").getAttribute("src"),
        sdk.previewPath,
      );
      const sharedCommand = sharedHost
        .querySelector('button[aria-label$="install command"]')
        .getAttribute("title");
      await settle(() =>
        sharedHost
          .querySelector('[aria-label="Shared implementation"] button')
          .click(),
      );
      assert.equal(
        sharedHost.querySelector("iframe").getAttribute("src"),
        shared.previewPath,
      );
      assert.equal(
        sharedHost
          .querySelector('button[aria-label$="install command"]')
          .getAttribute("title"),
        sharedCommand,
      );
      assert.ok(sharedCommand.includes(shared.commands.pnpm));
    },
  );
});

test("Copy block and the streamlined handoff menu follow the selected implementation", async () => {
  const shadcn = presentation("shadcn", "header-one", "shadcn source", [
    "button",
  ]);
  const sdk = presentation("ui-sdk", "header-one-ui-sdk", "SDK source", [
    "@navui/button",
  ]);
  await withPreviews(
    createElement(BlockShowcaseTabs, {
      title: "Header One",
      ...shadcn,
      presentations: [shadcn, sdk],
    }),
    async (host, clipboard) => {
      const copyBlock = host.querySelector(
        '[aria-label="Copy prompt: Header One"]',
      );
      assert.ok(copyBlock);
      assert.ok(copyBlock.querySelector(".lucide-copy"));
      await settle(() => copyBlock.click());
      assert.ok(copyBlock.querySelector(".lucide-check"));
      assert.match(clipboard.at(-1), /^# Header One/);
      assert.match(clipboard.at(-1), /shadcn source/);
      assert.ok(!clipboard.at(-1).includes("SDK source"));
      const implementation = host.querySelector(
        '[aria-label="Header One implementation"]',
      );
      await settle(() =>
        [...implementation.querySelectorAll("button")]
          .find((button) => button.textContent === "UI SDK")
          .click(),
      );
      assert.ok(copyBlock.querySelector(".lucide-copy"));
      await settle(() => copyBlock.click());
      assert.match(clipboard.at(-1), /SDK source/);
      assert.ok(clipboard.at(-1).includes(sdk.commands.pnpm));
      assert.ok(!clipboard.at(-1).includes("shadcn source"));
      assert.match(host.textContent, /Block copied/);
      const trigger = host.querySelector(
        '[aria-label="Header One block actions"]',
      );
      await settle(() => {
        trigger.focus();
        trigger.dispatchEvent(
          new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
        );
      });
      const items = [...document.querySelectorAll('[role="menuitem"]')];
      const labels = items.map((item) => item.textContent.trim());
      assert.deepEqual(labels, [
        "View as Markdown",
        "Open in GitHub",
        "Open in v0",
        "Open in ChatGPT",
        "Open in Claude",
        "Open in Cursor",
        "Open in Grok",
        "Open in Scira AI",
      ]);
      const markdown = items[0];
      assert.equal(
        markdown.getAttribute("href"),
        sdk.documentation.markdownPath,
      );
      assert.equal(items[1].getAttribute("href"), sdk.documentation.githubUrl);
      const providerHosts = [
        "v0.app",
        "chatgpt.com",
        "claude.ai",
        "cursor.com",
        "grok.com",
        "scira.ai",
      ];
      for (const [index, item] of items.slice(2, 8).entries()) {
        const url = new URL(item.getAttribute("href"));
        assert.equal(url.hostname, providerHosts[index]);
        const prompt =
          url.searchParams.get("q") ??
          url.searchParams.get("prompt") ??
          url.searchParams.get("text");
        assert.ok(
          prompt.includes(`https://navui.dev${sdk.documentation.markdownPath}`),
        );
        assert.ok(!prompt.includes("localhost"));
        assert.match(prompt, /React \(TypeScript\)/);
        assert.match(prompt, /Implementation: UI SDK/);
        assert.equal(item.getAttribute("target"), "_blank");
        assert.match(item.getAttribute("rel"), /noopener/);
      }
      await settle(() =>
        document.activeElement.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
        ),
      );
      assert.equal(document.activeElement, trigger);
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 1800));
      });
      assert.ok(copyBlock.querySelector(".lucide-copy"));
      assert.doesNotMatch(host.textContent, /Block copied/);
    },
  );
});
