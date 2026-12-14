import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire, register } from "node:module";
import { afterEach, test } from "node:test";
import { pathToFileURL } from "node:url";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "next-themes";

const reactUrl = pathToFileURL(
  createRequire(import.meta.url).resolve("react"),
).href;
const navigationMock = `import {useSyncExternalStore} from ${JSON.stringify(reactUrl)};
const subscribe = update => { window.addEventListener('popstate', update); return () => window.removeEventListener('popstate', update); };
export function usePathname(){ return useSyncExternalStore(subscribe, () => window.location.pathname, () => '/'); }
export function useSearchParams(){ const query = useSyncExternalStore(subscribe, () => window.location.search, () => ''); return new URLSearchParams(query); }
export function useRouter(){ return { push(href){ window.history.pushState({}, '', href); window.dispatchEvent(new PopStateEvent('popstate')); } }; }`;
register(
  `data:text/javascript,${encodeURIComponent(`export async function resolve(specifier, context, next) { if(specifier === 'next/navigation') return {url: ${JSON.stringify(`data:text/javascript,${encodeURIComponent(navigationMock)}`)}, shortCircuit:true}; return next(specifier,context); }`)}`,
);

const { ApplicationShell } =
  await import("../../components/library/application-shell.tsx");
const { getApplicationNavigation, getApplicationSearch } =
  await import("../../components/library/application-navigation.ts");
const navigation = getApplicationNavigation();
const searchGroups = getApplicationSearch();
let root, host;
async function settle(action) {
  await act(async () => {
    action?.();
    await new Promise((resolve) => setTimeout(resolve, 60));
  });
}
async function navigate(path) {
  await settle(() => {
    window.history.pushState({}, "", path);
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
}
async function mount(path = "/components/rich-text-editor") {
  window.localStorage.removeItem("navui:recent-navigation:v1");
  window.history.replaceState({}, "", path);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await settle(() =>
    root.render(
      h(
        ThemeProvider,
        { defaultTheme: "light", enableSystem: true },
        h(
          ApplicationShell,
          { navigation, searchGroups },
          h(
            "main",
            null,
            h("input", {
              "aria-label": "Retained preview",
              defaultValue: "Draft",
            }),
          ),
        ),
      ),
    ),
  );
}
afterEach(async () => {
  if (root) await settle(() => root.unmount());
  host?.remove();
  root = null;
  window.history.replaceState({}, "", "/");
});

const { rankCommands, scoreCommand } =
  await import("../../components/library/command-search.ts");
const { parseRecentNavigation, recentNavigationKey } =
  await import("../../components/library/command-recents.ts");
const entries = searchGroups.flatMap((group) => group.items);
const title = (item) =>
  item.querySelector(".command-result-title")?.textContent;
const options = () => [...document.querySelectorAll('[role="option"]')];
const menu = () => document.querySelector("[data-global-command-menu]");
async function open() {
  await settle(() =>
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
}
async function search(query) {
  const input = document.querySelector(
    'input[aria-label="Search the library"]',
  );
  assert.ok(input);
  await settle(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set.call(input, query);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  return input;
}
async function choose(name) {
  const option = options().find((item) => title(item) === name);
  assert.ok(option, `${name} is available`);
  await settle(() => option.click());
}

test("metadata index covers public content, foundations, assets and documentation without duplicate URLs", () => {
  for (const kind of [
    "creative",
    "primitive",
    "block",
    "illustration",
    "page",
    "foundation",
    "brand",
    "navigation",
  ])
    assert.ok(
      entries.some((item) => item.kind === kind),
      kind,
    );
  assert.ok(
    entries.some((item) => item.category.startsWith("Marketing block")),
  );
  assert.ok(entries.some((item) => item.category.startsWith("Product block")));
  assert.ok(entries.some((item) => item.href === "/design-system#typography"));
  for (const anchor of ["brand-logo", "brand-mark"])
    assert.ok(entries.some((item) => item.href === `/brand#${anchor}`));
  assert.ok(!entries.some((item) => item.href === "/brand#brand-wordmark"));
  assert.ok(rankCommands(entries, "documentation").length > 20);
  assert.equal(new Set(entries.map((item) => item.href)).size, entries.length);
  assert.ok(
    !entries.some((item) =>
      /ai-review-workspace|reasoning-trail|segment-spotlight|\/newsletter/.test(
        item.href,
      ),
    ),
  );
});

test("exact names beat descriptions and categories; search supports case, partial names and aliases", () => {
  assert.equal(rankCommands(entries, "INPUT")[0].title, "Input");
  assert.equal(rankCommands(entries, "rte")[0].title, "Rich Text Editor");
  assert.equal(
    rankCommands(entries, "connectionknot")[0].title,
    "Connection Knot",
  );
  assert.equal(rankCommands(entries, "conn")[0].title, "Connection Knot");
  assert.ok(
    rankCommands(entries, "svg").some((item) => item.kind === "illustration"),
  );
  assert.ok(
    rankCommands(entries, "marketing").some((item) => item.kind === "block"),
  );
  const exact = {
    title: "Typography",
    href: "/type",
    kind: "foundation",
    category: "Foundation",
  };
  const description = {
    title: "Other",
    href: "/other",
    kind: "foundation",
    category: "Typography",
    description: "Typography details",
  };
  assert.ok(
    scoreCommand(exact, "typography") > scoreCommand(description, "typography"),
  );
  assert.deepEqual(rankCommands(entries, "zzzz-no-navui-match-8923"), []);
});

test("empty search shows recents, four library shortcuts and functional quick actions in one menu", async () => {
  await mount();
  await open();
  assert.equal(
    document.querySelectorAll("[data-global-command-menu]").length,
    1,
  );
  for (const heading of [
    "Recently visited",
    "Quick navigation",
    "Quick actions",
  ])
    assert.match(menu().textContent, new RegExp(heading));
  for (const name of [
    "Components",
    "Blocks",
    "Illustrations",
    "Pages",
    "Light theme",
    "Dark theme",
    "System theme",
    "Collapse sidebar",
    "Open GitHub repository",
    "Overview",
    "Brand",
  ])
    assert.ok(
      options().some((item) => title(item) === name),
      name,
    );
  assert.ok(
    options().every(
      (item) => item.querySelector(".command-result-category")?.textContent,
    ),
  );
  assert.ok(
    menu().querySelector(".command-footer").textContent.includes("Navigate"),
  );
});

test("rendered results are ranked, keyboard navigable, selected with Enter and closed by Escape with a query", async () => {
  await mount();
  await open();
  const input = await search("connection");
  assert.equal(title(options()[0]), "Connection Knot");
  assert.ok(options().length >= 2);
  const first = document.querySelector('[role="option"][data-highlighted]');
  await settle(() =>
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  const second = document.querySelector('[role="option"][data-highlighted]');
  assert.notEqual(first, second);
  await settle(() =>
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowUp",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(
    document.querySelector('[role="option"][data-highlighted]'),
    first,
  );
  await settle(() =>
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(window.location.pathname, "/illustrations/connection-knot");
  assert.equal(menu(), null);
  await open();
  const next = await search("unmatchedzz8923");
  assert.equal(options().length, 0);
  assert.match(menu().textContent, /No results for/);
  await settle(() =>
    next.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(menu(), null);
});

test("keyboard highlight scrolls within the result list", async () => {
  await mount();
  await open();
  const input = await search("documentation");
  const list = menu().querySelector('[role="listbox"]');
  list.style.overflowY = "auto";
  Object.defineProperties(list, {
    clientHeight: { value: 88 },
    scrollHeight: { value: options().length * 44 },
  });
  list.getBoundingClientRect = () => ({
    top: 0,
    bottom: 88,
    left: 0,
    right: 500,
    width: 500,
    height: 88,
  });
  options().forEach((option, index) => {
    Object.defineProperty(option, "offsetHeight", { value: 44 });
    option.getBoundingClientRect = () => ({
      top: index * 44 - list.scrollTop,
      bottom: (index + 1) * 44 - list.scrollTop,
      left: 0,
      right: 500,
      width: 500,
      height: 44,
    });
  });
  for (let index = 0; index < 8; index++)
    await settle(() =>
      input.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "ArrowDown",
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
  assert.ok(list.scrollTop > 0);
  assert.equal(document.activeElement, input);
});

test("recent navigation is bounded, deduplicated and reused after closing and reopening", async () => {
  await mount();
  for (const path of [
    "/components/button",
    "/components/input",
    "/illustrations/globe",
    "/pages/security/security-one",
    "/brand#brand-logo",
    "/design-system#typography",
    "/components/button",
  ])
    await navigate(path);
  const stored = JSON.parse(window.localStorage.getItem(recentNavigationKey));
  assert.equal(stored.length, 6);
  assert.equal(new Set(stored).size, 6);
  assert.equal(stored[0], "/components/button");
  await open();
  assert.equal(title(options()[0]), "Button");
  const input = await search("wordmark");
  await settle(() =>
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  await open();
  assert.equal(
    document.querySelector('input[aria-label="Search the library"]').value,
    "",
  );
  assert.equal(title(options()[0]), "Button");
  assert.deepEqual(parseRecentNavigation('{"bad":true}'), []);
  assert.deepEqual(
    parseRecentNavigation(
      '["javascript:alert(1)","//example.com","/components/button","/components/button"]',
    ),
    ["/components/button"],
  );
});

test("theme, sidebar, homepage, Brand and GitHub actions execute and dismiss the menu", async () => {
  await mount();
  for (const mode of ["Dark", "Light", "System"]) {
    await open();
    await choose(`${mode} theme`);
    assert.equal(window.localStorage.getItem("theme"), mode.toLowerCase());
    assert.equal(menu(), null);
  }
  await open();
  await choose("Collapse sidebar");
  assert.ok(
    host
      .querySelector("[data-application-shell]")
      .hasAttribute("data-collapsed"),
  );
  assert.equal(host.querySelector("aside").hidden, true);
  assert.equal(host.querySelector("[data-collapsed-controls]").hidden, false);
  assert.equal(
    document.activeElement,
    host.querySelector('button[aria-label="Expand sidebar"]'),
  );
  await open();
  await choose("Expand sidebar");
  assert.ok(
    !host
      .querySelector("[data-application-shell]")
      .hasAttribute("data-collapsed"),
  );
  assert.equal(host.querySelector("aside").hidden, false);
  await open();
  await choose("Overview");
  assert.equal(window.location.pathname, "/");
  await open();
  await choose("Brand");
  assert.equal(window.location.pathname, "/brand");
  const previous = window.open;
  let target;
  window.open = (...args) => {
    target = args;
    return null;
  };
  try {
    await open();
    await choose("Open GitHub repository");
    assert.equal(target[0], "https://github.com/Navdeepannu/navui");
    assert.equal(target[2], "noopener,noreferrer");
    assert.equal(menu(), null);
  } finally {
    window.open = previous;
  }
});

test("editor shortcuts and IME are preserved; dismissal restores the originating focus", async () => {
  await mount();
  const input = host.querySelector('input[aria-label="Retained preview"]');
  input.focus();
  await settle(() =>
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(menu(), null);
  const editor = document.createElement("div");
  editor.contentEditable = "true";
  editor.setAttribute("contenteditable", "true");
  host.append(editor);
  await settle(() =>
    editor.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        metaKey: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(menu(), null);
  await settle(() =>
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        metaKey: true,
        isComposing: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(menu(), null);
  const trigger = host.querySelector("[data-command-trigger]");
  trigger.focus();
  await settle(() => trigger.click());
  assert.equal(document.activeElement, menu().querySelector("input"));
  await settle(() =>
    document.activeElement.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(menu(), null);
  assert.equal(document.activeElement, trigger);
});

test("mobile quick action opens the accessible drawer and reduced motion remains explicit", async () => {
  const original = window.matchMedia;
  window.matchMedia = (query) => ({
    matches: !query.includes("1024"),
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
  });
  try {
    await mount();
    await open();
    assert.equal(menu().getAttribute("data-command-motion"), "keyboard");
    await choose("Open navigation");
    assert.equal(menu(), null);
    assert.ok(document.querySelector('button[aria-label="Close navigation"]'));
    await settle(() =>
      document.activeElement.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    assert.ok(!document.querySelector('button[aria-label="Close navigation"]'));
  } finally {
    window.matchMedia = original;
  }
  const source = readFileSync(
    "components/library/global-command-menu.tsx",
    "utf8",
  );
  assert.equal(
    source.match(/data-\[command-motion=keyboard\]:transition-none!/g)?.length,
    2,
  );
  assert.equal(source.match(/motion-reduce:transition-none!/g)?.length, 2);
  assert.equal(source.match(/motion-reduce:animate-none!/g)?.length, 2);
});

test("storage denial falls back to session recents without breaking commands", async () => {
  const originalGet = Storage.prototype.getItem,
    originalSet = Storage.prototype.setItem;
  await mount();
  Storage.prototype.getItem = () => {
    throw new DOMException("Denied", "SecurityError");
  };
  Storage.prototype.setItem = () => {
    throw new DOMException("Denied", "SecurityError");
  };
  try {
    await navigate("/components/button");
    await open();
    assert.equal(title(options()[0]), "Button");
    await choose("Dark theme");
    assert.equal(menu(), null);
  } finally {
    Storage.prototype.getItem = originalGet;
    Storage.prototype.setItem = originalSet;
    await settle(() =>
      window.dispatchEvent(
        new StorageEvent("storage", { key: recentNavigationKey }),
      ),
    );
  }
});
