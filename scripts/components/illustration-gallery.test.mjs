import assert from "node:assert/strict";
import { register } from "node:module";
import { afterEach, test } from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";

import IllustrationsPage from "../../app/(site)/illustrations/page.tsx";
import { IllustrationGallery } from "../../components/illustration-library/illustration-gallery.tsx";
import { getIllustrationPrompt } from "../../components/illustration-library/illustration-source.ts";
import { getLibraryNavigation } from "../../components/library/library-navigation-data.ts";
import {
  displayInstallTarget,
  resolveIllustrationDistribution,
} from "../../registry/block-distribution.ts";
import { illustrationCatalog } from "../../registry/illustration-catalog.ts";
import {
  getCategoryIllustrations,
  illustrationCategories,
} from "../../registry/illustration-categories.ts";
import { getBlockInstallCommands } from "../../registry/install.ts";

register(
  `data:text/javascript,${encodeURIComponent('export async function resolve(specifier, context, next) { if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true }; return next(specifier, context); }')}`,
);
const { GET } =
  await import("../../app/(site)/illustrations/[slug]/source/route.ts");
const { generateStaticParams, default: IllustrationPage } =
  await import("../../app/(site)/illustrations/[slug]/page.tsx");
const item = illustrationCatalog.find(
  (entry) => entry.slug === "connection-knot",
);
const galleryItem = {
  slug: item.slug,
  title: item.title,
  description: item.description,
  usage: item.usage,
  commands: getBlockInstallCommands(item),
};
const getSource = (slug, format = "json") =>
  GET(
    new Request(
      `https://navui.dev/illustrations/${slug}/source?format=${format}`,
    ),
    { params: Promise.resolve({ slug }) },
  );
let root, host;
const originalFetch = globalThis.fetch;
const originalClipboard = Object.getOwnPropertyDescriptor(
  navigator,
  "clipboard",
);
const originalObserver = globalThis.IntersectionObserver;
const originalScrollTo = window.scrollTo;
const originalMatchMedia = window.matchMedia;
let copied = [],
  fetches = 0;

async function settle(action = () => {}) {
  await act(async () => {
    await action();
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
}
async function mount(fetcher, items = [galleryItem]) {
  copied = [];
  fetches = 0;
  globalThis.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  };
  window.scrollTo = () => {};
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: async (value) => copied.push(value) },
  });
  globalThis.fetch = async (...args) => {
    fetches++;
    return fetcher(...args);
  };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await settle(() => root.render(h(IllustrationGallery, { items })));
}
const button = (label) =>
  document.querySelector(`button[aria-label="${label}"]`);
afterEach(async () => {
  if (root) await settle(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
  globalThis.fetch = originalFetch;
  globalThis.IntersectionObserver = originalObserver;
  window.scrollTo = originalScrollTo;
  window.matchMedia = originalMatchMedia;
  if (originalClipboard)
    Object.defineProperty(navigator, "clipboard", originalClipboard);
  else delete navigator.clipboard;
  window.localStorage.removeItem("navui:package-manager");
});

test("the overview contains category cards, not the complete illustration collection", async () => {
  const doc = new DOMParser().parseFromString(
    renderToStaticMarkup(h(IllustrationsPage)),
    "text/html",
  );
  const cards = doc.querySelectorAll(
    '[aria-label="Illustration categories"] > a',
  );
  assert.equal(cards.length, illustrationCategories.length);
  assert.equal(
    doc.querySelectorAll("[data-illustration-preview]").length,
    illustrationCategories.length,
  );
  assert.equal(doc.querySelectorAll("[data-illustration-card]").length, 0);
  for (const category of illustrationCategories) {
    assert.ok(doc.querySelector(`a[href="/illustrations/${category.id}"]`));
    assert.ok(getCategoryIllustrations(category).length > 0);
  }
  const params = generateStaticParams().map(({ slug }) => slug);
  assert.equal(
    new Set(params).size,
    illustrationCategories.length + illustrationCatalog.length,
  );
  assert.deepEqual(
    [
      ...new Set(
        illustrationCatalog
          .filter((entry) => entry.status === "published")
          .map((entry) => entry.category),
      ),
    ].sort(),
    illustrationCategories.map((category) => category.name).sort(),
  );
  const navigation = getLibraryNavigation("illustrations");
  assert.equal(navigation.groups, undefined);
  assert.equal(navigation.items.length, illustrationCategories.length + 1);
  assert.ok(
    navigation.items
      .find((entry) => entry.href === "/illustrations/connectivity")
      .aliases.includes("/illustrations/connection-knot"),
  );
  const category = illustrationCategories.find(
    (entry) => entry.id === "geography",
  );
  const page = await IllustrationPage({
    params: Promise.resolve({ slug: category.id }),
  });
  const categoryDoc = new DOMParser().parseFromString(
    renderToStaticMarkup(page),
    "text/html",
  );
  assert.deepEqual(
    [...categoryDoc.querySelectorAll("[data-illustration-card]")].map(
      (node) => node.dataset.illustrationCard,
    ),
    ["dotted-world-map", "globe"],
  );
});

test("source responses contain exact consumer files, transitive dependencies and all CLI commands", async () => {
  for (const entry of illustrationCatalog.filter(
    (item) => item.status === "published",
  )) {
    const slug = entry.slug;
    const response = await getSource(slug);
    assert.equal(response.status, 200);
    const source = await response.json();
    assert.deepEqual(source.commands, getBlockInstallCommands(entry));
    const distribution = resolveIllustrationDistribution(entry);
    assert.deepEqual(
      source.files.map((file) => file.target),
      distribution.files.map((file) => displayInstallTarget(file.target)),
    );
    for (const file of source.files) {
      assert.equal(
        file.code,
        distribution.files.find(
          (entry) => displayInstallTarget(entry.target) === file.target,
        ).content,
      );
      assert.ok(file.highlightedCode.includes("shiki"));
      assert.ok(source.prompt.includes(file.code));
      assert.doesNotMatch(file.code, /@\/registry\//);
    }
    assert.ok(source.highlightedCommands.npm.includes("shiki"));
    const markdown = await getSource(slug, "markdown");
    assert.match(markdown.headers.get("content-type"), /text\/markdown/);
    assert.equal(await markdown.text(), source.prompt);
  }
  assert.equal((await getSource("missing")).status, 404);
  assert.equal((await getSource("comparison-bars")).status, 404);
  assert.equal((await getSource("connectivity")).status, 404);
  const prompt = getIllustrationPrompt(item, {
    commands: galleryItem.commands,
    dependencies: [],
    files: [
      {
        target: "example.tsx",
        code: "const fence = '```';",
        highlightedCode: "",
      },
    ],
  });
  assert.match(prompt, /````tsx\nconst fence = '```';\n````/);
});

test("CLI copy follows the shared package-manager preference without fetching source", async () => {
  window.localStorage.setItem("navui:package-manager", "pnpm");
  await mount(() => {
    throw new Error("Source should remain lazy");
  });
  assert.equal(fetches, 0);
  await settle(() => button("Copy install command: Connection Knot").click());
  assert.deepEqual(copied, [galleryItem.commands.pnpm]);
  assert.equal(fetches, 0);
  assert.match(
    host.querySelector('[role="status"]').textContent,
    /Install command copied/,
  );
});

test("code opens one non-modal resizable pane with copyable source and restores focus on close", async () => {
  const source = await (await getSource(item.slug)).json();
  await mount(async () => Response.json(source));
  const trigger = button("View code: Connection Knot");
  await settle(() => {
    trigger.focus();
    trigger.click();
  });
  const drawer = document.querySelector("[data-illustration-source-panel]");
  assert.ok(drawer);
  assert.equal(document.querySelector('[role="dialog"]'), null);
  assert.ok(
    document.querySelector(
      '[role="separator"][aria-label="Resize illustration source panel"]',
    ),
  );
  assert.equal(drawer.querySelector("h2").textContent, item.title);
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  assert.ok(
    drawer.querySelector(
      '[role="tablist"][aria-label="Command package manager"]',
    ),
  );
  assert.equal(
    drawer.querySelector("[data-code-content][aria-label^='Source code']")
      .textContent,
    source.files[0].code,
  );
  await settle(() => button("Copy selected file").click());
  assert.equal(copied.at(-1), source.files[0].code);
  const shortcut = new KeyboardEvent("keydown", {
    key: "k",
    ctrlKey: true,
    bubbles: true,
    cancelable: true,
  });
  let reachedWindow = false;
  const watchShortcut = (event) => {
    if (event === shortcut) reachedWindow = true;
  };
  window.addEventListener("keydown", watchShortcut);
  try {
    await settle(() =>
      button("Close illustration code").dispatchEvent(shortcut),
    );
    assert.equal(shortcut.defaultPrevented, false);
    assert.equal(reachedWindow, true);
  } finally {
    window.removeEventListener("keydown", watchShortcut);
  }
  await settle(() => button("Close illustration code").click());
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
  assert.equal(document.activeElement, trigger);
  assert.equal(fetches, 1);
  await settle(() => button("Copy prompt: Connection Knot").click());
  assert.equal(copied.at(-1), source.prompt);
  assert.equal(fetches, 1);
});

test("failed source and clipboard requests stay recoverable", async () => {
  const source = await (await getSource(item.slug)).json();
  await mount(async () =>
    fetches === 1 ? new Response(null, { status: 503 }) : Response.json(source),
  );
  await settle(() => button("View code: Connection Knot").click());
  assert.match(
    document.querySelector('[role="alert"]').textContent,
    /Source couldn’t load/,
  );
  const retry = [...document.querySelectorAll("button")].find(
    (node) => node.textContent === "Try again",
  );
  await settle(() => retry.click());
  assert.ok(
    document.querySelector('[data-code-content][aria-label^="Source code"]'),
  );
  await settle(() => button("Close illustration code").click());
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: async () => {
        throw new Error("Denied");
      },
    },
  });
  await settle(() => button("Copy install command: Connection Knot").click());
  assert.match(
    host.querySelector('[role="status"]').textContent,
    /Couldn’t copy. Try again/,
  );
});

test("the source pane exposes supporting files and copies the selected dependency without truncation", async () => {
  const entry = illustrationCatalog.find((item) => item.slug === "globe");
  const source = await (await getSource(entry.slug)).json();
  assert.ok(source.files.length > 1);
  await mount(
    async () => Response.json(source),
    [{ ...entry, commands: getBlockInstallCommands(entry) }],
  );
  await settle(() => button("View code: Globe").click());
  const select = document.querySelector('select[aria-label="Source file"]');
  assert.equal(select.options.length, source.files.length);
  const selected = source.files.at(-1);
  await settle(() => {
    select.value = selected.target;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  const content = document.querySelector(
    '[data-code-content][aria-label^="Source code"]',
  );
  assert.equal(content.textContent, selected.code);
  assert.equal(
    content.getAttribute("aria-label"),
    `Source code for ${selected.target}`,
  );
  await settle(() => button("Copy selected file").click());
  assert.equal(copied.at(-1), selected.code);
});

test("switching illustrations preserves gallery nodes, scroll and the shared pane while using cached requests", async () => {
  const globe = illustrationCatalog.find((entry) => entry.slug === "globe");
  const sources = {
    [item.slug]: await (await getSource(item.slug)).json(),
    globe: await (await getSource("globe")).json(),
  };
  await mount(
    async (url) =>
      Response.json(sources[url.includes("/globe/") ? "globe" : item.slug]),
    [galleryItem, { ...globe, commands: getBlockInstallCommands(globe) }],
  );
  const scroll = host.querySelector("[data-illustration-gallery-scroll]");
  scroll.scrollTop = 210;
  const card = host.querySelector(`[data-illustration-card="${item.slug}"]`);
  const preview = card.querySelector("[data-illustration-preview]");
  await settle(() => button("View code: Connection Knot").click());
  const pane = document.querySelector("[data-illustration-source-panel]");
  await settle(() => button("View code: Globe").click());
  assert.equal(
    document.querySelectorAll("[data-illustration-source-panel]").length,
    1,
  );
  assert.equal(
    document.querySelector("[data-illustration-source-panel]"),
    pane,
  );
  assert.equal(pane.querySelector("h2").textContent, "Globe");
  assert.equal(
    host.querySelector(`[data-illustration-card="${item.slug}"]`),
    card,
  );
  assert.equal(card.querySelector("[data-illustration-preview]"), preview);
  assert.equal(scroll.scrollTop, 210);
  assert.equal(
    button("View code: Connection Knot").getAttribute("aria-expanded"),
    "false",
  );
  assert.equal(
    button("View code: Globe").getAttribute("aria-expanded"),
    "true",
  );
  await settle(() => button("View code: Connection Knot").click());
  assert.equal(fetches, 2);
  await settle(() =>
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(
    button("View code: Connection Knot").getAttribute("aria-expanded"),
    "false",
  );
  assert.equal(scroll.scrollTop, 210);
});

test("late source responses do not replace the selected illustration", async () => {
  const globe = illustrationCatalog.find((entry) => entry.slug === "globe");
  const knotSource = await (await getSource(item.slug)).json();
  const globeSource = await (await getSource("globe")).json();
  let finish;
  await mount(
    async (url) =>
      url.includes("/globe/")
        ? Response.json(globeSource)
        : new Promise((resolve) => {
            finish = resolve;
          }),
    [galleryItem, { ...globe, commands: getBlockInstallCommands(globe) }],
  );
  await settle(() => button("View code: Connection Knot").click());
  await settle(() => button("View code: Globe").click());
  await settle(() => finish(Response.json(knotSource)));
  const pane = document.querySelector("[data-illustration-source-panel]");
  assert.equal(pane.querySelector("h2").textContent, "Globe");
  assert.equal(
    pane.querySelector("[data-code-content][aria-label^='Source code']")
      .textContent,
    globeSource.files[0].code,
  );
});

test("the desktop splitter responds to keyboard resizing", async () => {
  const source = await (await getSource(item.slug)).json();
  await mount(async () => Response.json(source));
  await settle(() => button("View code: Connection Knot").click());
  const handle = document.querySelector(
    '[role="separator"][aria-label="Resize illustration source panel"]',
  );
  const before = Number(handle.getAttribute("aria-valuenow"));
  assert.equal(before, 62);
  await settle(() => {
    handle.focus();
    handle.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowLeft",
        bubbles: true,
        cancelable: true,
      }),
    );
  });
  assert.ok(Number(handle.getAttribute("aria-valuenow")) < before);
});

test("mobile source viewing is a labeled full-screen modal and returns focus", async () => {
  window.matchMedia = (query) => ({
    matches: !query.includes("1024"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  });
  const source = await (await getSource(item.slug)).json();
  await mount(async () => Response.json(source));
  const trigger = button("View code: Connection Knot");
  await settle(() => {
    trigger.focus();
    trigger.click();
  });
  const dialog = document.querySelector('[role="dialog"]');
  assert.ok(dialog);
  assert.equal(dialog.getAttribute("aria-modal"), "true");
  assert.equal(
    document.getElementById(dialog.getAttribute("aria-labelledby")).textContent,
    item.title,
  );
  assert.match(dialog.className, /h-dvh/);
  await settle(() => button("Close illustration code").click());
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
  assert.equal(document.activeElement, trigger);
});

test("source requests are deduplicated and aborted when the workspace unmounts", async () => {
  let signal;
  await mount((_url, options) => {
    signal = options.signal;
    return new Promise(() => {});
  });
  await settle(() => button("View code: Connection Knot").click());
  await settle(() => button("View code: Connection Knot").click());
  assert.equal(fetches, 1);
  assert.equal(signal.aborted, false);
  await settle(() => root.unmount());
  root = null;
  assert.equal(signal.aborted, true);
});

test("responsive presentation changes preserve the selected file and gallery tree", async () => {
  let wide = true;
  const listeners = new Set();
  window.matchMedia = (query) => ({
    get matches() {
      return query.includes("1024") ? wide : true;
    },
    media: query,
    addEventListener(_type, callback) {
      if (query.includes("1024")) listeners.add(callback);
    },
    removeEventListener(_type, callback) {
      listeners.delete(callback);
    },
    addListener() {},
    removeListener() {},
  });
  const globe = illustrationCatalog.find((entry) => entry.slug === "globe");
  const source = await (await getSource("globe")).json();
  await mount(
    async () => Response.json(source),
    [{ ...globe, commands: getBlockInstallCommands(globe) }],
  );
  const preview = host.querySelector("[data-illustration-preview]");
  await settle(() => button("View code: Globe").click());
  const target = source.files.at(-1).target;
  await settle(() => {
    const select = document.querySelector('select[aria-label="Source file"]');
    select.value = target;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await settle(() => {
    wide = false;
    for (const listener of listeners) listener();
  });
  assert.ok(document.querySelector('[role="dialog"]'));
  assert.equal(
    document.querySelector('select[aria-label="Source file"]').value,
    target,
  );
  await settle(() => {
    wide = true;
    for (const listener of listeners) listener();
  });
  assert.equal(document.querySelector('[role="dialog"]'), null);
  assert.equal(
    document.querySelector('select[aria-label="Source file"]').value,
    target,
  );
  assert.equal(host.querySelector("[data-illustration-preview]"), preview);
  assert.equal(fetches, 1);
});
