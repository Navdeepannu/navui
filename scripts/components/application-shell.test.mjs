import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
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
const { getContextNavigation } =
  await import("../../components/library/application-section.ts");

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

test("compact header, social links and section switcher accompany contextual navigation without Resources", async () => {
  await mount();
  const nav = host.querySelector('aside nav[aria-label="Main navigation"]');
  assert.deepEqual(
    [...nav.querySelectorAll("a")].map((item) => item.textContent),
    ["Components", "Blocks", "Illustrations", "Pages"],
  );
  assert.equal(
    nav.querySelector('[aria-current="page"]').textContent,
    "Components",
  );
  assert.ok(
    host.querySelector(
      'aside a[href="/components/rich-text-editor"][aria-current="page"]',
    ),
  );
  assert.equal(host.querySelector('aside nav[aria-label="Resources"]'), null);
  assert.ok(host.querySelector("aside [data-library-scroll]"));
  const theme = host.querySelector(
    'aside footer button[aria-label="Choose color theme"]',
  );
  assert.ok(theme);
  assert.equal(theme.textContent, "");
  assert.equal(host.querySelectorAll("aside footer button").length, 1);
  assert.equal(
    host.querySelectorAll(
      'aside footer button[aria-label="Choose color theme"]',
    ).length,
    1,
  );
  const footer = host.querySelector("aside footer");
  assert.ok(footer.contains(theme));
  assert.equal(host.querySelector("[data-toolbar-actions]"), null);
  const github = footer.querySelector('a[aria-label="NavUI on GitHub"]');
  assert.equal(
    github.getAttribute("href"),
    "https://github.com/Navdeepannu/navui",
  );
  assert.ok(github.querySelector('svg[aria-hidden="true"]'));
  const byline = footer.querySelector('a[aria-label="Built by Navdeep"]');
  assert.equal(byline.textContent, "Built by Navdeep");
  assert.equal(byline.getAttribute("href"), "https://x.com/navdeepannu0");
  for (const link of [github, byline]) {
    assert.equal(link.getAttribute("target"), "_blank");
    assert.match(link.getAttribute("rel"), /noopener/);
  }
  for (const [name, href] of [
    ["X", "https://x.com/navdeepannu0"],
    ["GitHub", "https://github.com/Navdeepannu/navui"],
  ]) {
    const link = host.querySelector(`aside a[aria-label="NavUI on ${name}"]`);
    assert.equal(link.getAttribute("href"), href);
    assert.equal(link.getAttribute("target"), "_blank");
    assert.match(link.getAttribute("rel"), /noopener/);
  }
  const logo = host.querySelector('aside a[aria-label="NavUI home"]');
  assert.equal(logo.querySelector("svg").getAttribute("width"), "20");
  const header = logo.parentElement;
  assert.ok(
    header.contains(
      host.querySelector('button[aria-label="Collapse sidebar"]'),
    ),
  );
  assert.ok(!host.querySelector("aside footer").contains(header));
});

test("collapsing retains the current section, contextual state and live main content", async () => {
  await mount();
  const input = host.querySelector('input[aria-label="Retained preview"]');
  input.value = "Edited";
  await settle(() =>
    host.querySelector('button[aria-label="Collapse sidebar"]').click(),
  );
  assert.ok(
    host
      .querySelector("[data-application-shell]")
      .hasAttribute("data-collapsed"),
  );
  assert.equal(
    host.querySelector('input[aria-label="Retained preview"]'),
    input,
  );
  await settle(() =>
    host.querySelector('button[aria-label="Expand sidebar"]').click(),
  );
  assert.equal(input.value, "Edited");
  assert.ok(
    host.querySelector(
      'aside a[href="/components/rich-text-editor"][aria-current="page"]',
    ),
  );
});

test("direct paths and history navigation select the correct contextual section", async () => {
  await mount("/illustrations/connection-knot");
  assert.ok(
    host.querySelector(
      'aside a[href="/illustrations/connectivity"][aria-current="page"]',
    ),
  );
  await navigate("/pages/customer-stories/customer-story-one");
  assert.ok(
    host.querySelector(
      'aside a[href="/pages/customer-stories/customer-story-one"][aria-current="page"]',
    ),
  );
  await navigate("/blocks/pro?collection=product&implementation=ui-sdk");
  assert.ok(
    host.querySelector(
      '[data-library-toolbar] button[aria-label="Design: Pro"]',
    ),
  );
  await navigate("/components/button");
  assert.equal(
    host.querySelector('aside [data-context-navigation] [aria-expanded="true"]')
      .textContent,
    "Primitives",
  );
  await settle(() => window.history.back());
  assert.ok(
    host.querySelector(
      '[data-library-toolbar] button[aria-label="Design: Pro"]',
    ),
  );
  await settle(() => window.history.forward());
  assert.ok(
    host.querySelector(
      'aside a[href="/components/button"][aria-current="page"]',
    ),
  );
});

test("Cmd/Ctrl K opens the existing Command primitive, focuses search and Escape dismisses it", async () => {
  await mount();
  for (const modifier of ["metaKey", "ctrlKey"]) {
    await settle(() =>
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "k",
          [modifier]: true,
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    const input = document.querySelector(
      'input[aria-label="Search the library"]',
    );
    assert.ok(input);
    assert.equal(document.activeElement, input);
    await settle(() =>
      input.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    assert.ok(
      !document.querySelector('input[aria-label="Search the library"]'),
    );
  }
});

test("mobile navigation closes on destination selection and Escape, restoring focus", async () => {
  await mount();
  const trigger = host.querySelector('button[aria-label="Open navigation"]');
  trigger.focus();
  await settle(() => trigger.click());
  const drawer = document.querySelector('[role="dialog"],dialog');
  assert.ok(drawer);
  const destination = [
    ...drawer.querySelectorAll('a[href="/illustrations"]'),
  ][0];
  destination.addEventListener("click", (event) => event.preventDefault(), {
    once: true,
  });
  await settle(() => destination.click());
  assert.ok(!document.querySelector('[role="dialog"],dialog'));
  assert.equal(document.activeElement, trigger);
  await settle(() => trigger.click());
  await settle(() =>
    document.activeElement.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.ok(!document.querySelector('[role="dialog"],dialog'));
});

test("one theme icon exposes System, Light and Dark through the accessible menu", async () => {
  await mount();
  for (const mode of ["Dark", "Light", "System"]) {
    const trigger = host.querySelector(
      'aside footer button[aria-label="Choose color theme"]',
    );
    await settle(() => trigger.click());
    const choice = document.querySelector(
      `[role="menuitemradio"][aria-label="${mode} theme"]`,
    );
    assert.ok(choice);
    const rows = [
      ...document.querySelectorAll(
        '[data-toolbar-menu] [role="menuitemradio"]',
      ),
    ];
    assert.equal(rows.length, 3);
    for (const row of rows) {
      assert.ok(row.firstElementChild.textContent.trim());
      assert.ok(
        row.lastElementChild.matches('[data-slot="menu-item-indicator"]'),
      );
      assert.ok(row.lastElementChild.querySelector('svg[aria-hidden="true"]'));
    }
    await settle(() => choice.click());
    assert.equal(window.localStorage.getItem("theme"), mode.toLowerCase());
    assert.equal(document.querySelector('[role="menuitemradio"]'), null);
    await settle(() => trigger.click());
    assert.equal(
      document
        .querySelector(`[role="menuitemradio"][aria-label="${mode} theme"]`)
        .getAttribute("aria-checked"),
      "true",
    );
    assert.equal(
      document.querySelectorAll(
        '[data-toolbar-menu] [role="menuitemradio"][data-checked]',
      ).length,
      1,
    );
    await settle(() =>
      document.activeElement.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    assert.equal(document.activeElement, trigger);
  }
});

test("global search derives published destinations and archived items stay out", () => {
  const destinations = searchGroups.flatMap((group) => group.items);
  assert.ok(
    destinations.some((item) => item.href === "/illustrations/connection-knot"),
  );
  assert.ok(
    destinations.some((item) => item.href === "/pages/security/security-one"),
  );
  assert.ok(
    !destinations.some((item) =>
      /reasoning-trail|ai-review-workspace|segment-spotlight/.test(item.href),
    ),
  );
  assert.equal(
    new Set(destinations.map((item) => item.href)).size,
    destinations.length,
  );
  assert.equal(
    getContextNavigation("/preview/pages/base/legal-one", navigation),
    undefined,
  );
});

test("closed sidebar exposes only expand and search controls and restores the retained navigation", async () => {
  await mount();
  const sidebar = host.querySelector("aside");
  const scroll = sidebar.querySelector("[data-library-scroll]");
  scroll.scrollTop = 120;
  const collapse = sidebar.querySelector(
    'button[aria-label="Collapse sidebar"]',
  );
  collapse.focus();
  await settle(() =>
    collapse.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }),
    ),
  );
  const controls = host.querySelector("[data-collapsed-controls]");
  assert.equal(sidebar.hidden, true);
  assert.equal(controls.hidden, false);
  assert.deepEqual(
    [...controls.querySelectorAll("button")].map((button) =>
      button.getAttribute("aria-label"),
    ),
    ["Expand sidebar", "Search NavUI"],
  );
  assert.equal(controls.querySelector("a"), null);
  assert.equal(
    host.querySelector("[data-application-shell]").dataset.sidebarMotion,
    "pointer",
  );
  assert.equal(
    document.activeElement,
    controls.querySelector('button[aria-label="Expand sidebar"]'),
  );
  const search = controls.querySelector('button[aria-label="Search NavUI"]');
  await settle(() => search.click());
  const input = document.querySelector(
    'input[aria-label="Search the library"]',
  );
  assert.equal(document.activeElement, input);
  await settle(() =>
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  assert.equal(document.activeElement, search);
  for (let repeat = 0; repeat < 4; repeat++) {
    await settle(() =>
      controls.querySelector('button[aria-label="Expand sidebar"]').click(),
    );
    assert.equal(sidebar.hidden, false);
    assert.equal(controls.hidden, true);
    assert.equal(scroll.scrollTop, 120);
    assert.equal(document.activeElement, collapse);
    if (repeat < 3) await settle(() => collapse.click());
  }
  assert.equal(
    host.querySelector("[data-application-shell]").dataset.sidebarMotion,
    "instant",
  );
});

test("only category links occupy the sidebar scroll region; fixed destinations stay outside", async () => {
  await mount("/blocks/base/header");
  const sidebar = host.querySelector("aside");
  const scroller = sidebar.querySelector("[data-library-scroll]");
  assert.equal(sidebar.querySelectorAll("[data-library-scroll]").length, 1);
  const category = sidebar.querySelector(
    '.app-category-link[href="/blocks/base/header"]',
  );
  assert.ok(scroller.contains(category));
  for (const node of [
    sidebar.querySelector('nav[aria-label="Main navigation"]'),
    sidebar.querySelector('a[aria-label="NavUI home"]'),
    sidebar.querySelector("footer"),
  ]) {
    assert.ok(node && !scroller.contains(node));
  }
  assert.ok(
    !sidebar.querySelector('nav[aria-label="Main navigation"] a[href="/"]'),
  );
  assert.equal(
    sidebar.querySelector('a[aria-label="NavUI home"]').getAttribute("href"),
    "/",
  );
  for (const nav of sidebar.querySelectorAll("nav"))
    if (!nav.closest("footer")) assert.ok(!nav.querySelector("svg"));
  scroller.scrollTop = 120;
  await settle(() => scroller.dispatchEvent(new Event("scroll")));
  assert.equal(
    host.querySelector('input[aria-label="Retained preview"]').value,
    "Draft",
  );
  assert.ok(!host.querySelector(".app-content").contains(scroller));
});

test("foundation anchors track hash and history without multiple active items", async () => {
  await mount("/design-system#colors");
  const active = () => [
    ...host.querySelectorAll(
      'aside [data-context-navigation] a[aria-current="page"]',
    ),
  ];
  assert.equal(active().length, 1);
  assert.equal(active()[0].getAttribute("href"), "/design-system#colors");
  await settle(() =>
    host.querySelector('aside a[href="/design-system#typography"]').click(),
  );
  assert.equal(active().length, 1);
  assert.equal(active()[0].getAttribute("href"), "/design-system#typography");
  await settle(() => window.history.back());
  assert.equal(active()[0].getAttribute("href"), "/design-system#colors");
});

test("global command results navigate to their canonical destination", async () => {
  await mount();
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
  const input = document.querySelector(
    'input[aria-label="Search the library"]',
  );
  await settle(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set.call(input, "Connection Knot");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const option = [...document.querySelectorAll('[role="option"]')].find(
    (item) =>
      item.querySelector(".command-result-title")?.textContent ===
      "Connection Knot",
  );
  assert.ok(option);
  await settle(() => option.click());
  assert.equal(window.location.pathname, "/illustrations/connection-knot");
  assert.ok(!document.querySelector('input[aria-label="Search the library"]'));
});

test("route groups isolate standalone previews from the application shell", () => {
  assert.ok(existsSync("app/(site)/layout.tsx"));
  assert.ok(existsSync("app/(site)/components/[slug]/page.tsx"));
  assert.ok(existsSync("app/preview/pages/[designSystem]/[slug]/page.tsx"));
  assert.doesNotMatch(
    readFileSync("app/layout.tsx", "utf8"),
    /ApplicationShell|Navbar/,
  );
  assert.doesNotMatch(
    readFileSync("app/preview/layout.tsx", "utf8"),
    /ApplicationShell|Navbar/,
  );
  assert.match(
    readFileSync("app/(site)/layout.tsx", "utf8"),
    /ApplicationShell/,
  );
});

test("one persistent compact toolbar owns design-system, collection and implementation filters", async () => {
  await mount("/blocks/base");
  for (const [label, value] of [
    ["Design", "Base"],
    ["Blocks", "All"],
    ["Library", "All"],
  ]) {
    const control = host.querySelector(
      `[data-library-toolbar] button[aria-label="${label}: ${value}"]`,
    );
    assert.ok(control);
    assert.equal(
      control.querySelector("[data-selection-value]").textContent,
      value,
    );
    assert.equal(control.querySelectorAll("svg").length, 2);
  }
  await navigate("/blocks/base?collection=marketing&implementation=ui-sdk");
  const toolbar = host.querySelector("[data-library-toolbar]");
  const content = host.querySelector("[data-application-scroll]");
  assert.ok(!content.hasAttribute("data-scroll-fade"));
  assert.equal(
    host.querySelectorAll('[data-scroll-fade], [class*="scroll-fade"]').length,
    0,
  );
  assert.equal(content.querySelectorAll("[data-scroll-fade]").length, 0);
  assert.ok(!toolbar.hasAttribute("data-scroll-fade"));
  const input = content.querySelector("input");
  input.value = "Retained";
  assert.ok(content.contains(toolbar));
  assert.equal(toolbar.closest("[data-application-scroll]"), content);
  const actions = toolbar.querySelector("[data-toolbar-actions]");
  const filters = toolbar.querySelector(
    'header[aria-label="Library controls"]',
  );
  const main = toolbar.querySelector("#application-content");
  assert.equal(actions, null);
  assert.equal(filters.parentElement, toolbar);
  assert.equal(main.parentElement, toolbar);
  assert.equal(
    toolbar.querySelector('button[aria-label="Choose color theme"]'),
    null,
  );
  assert.equal(main.tabIndex, -1);
  assert.equal(main.querySelector("input"), input);
  assert.equal(host.querySelector('aside button[aria-label^="Design:"]'), null);
  assert.ok(toolbar.querySelector('button[aria-label="Design: Base"]'));
  assert.ok(toolbar.querySelector('button[aria-label="Blocks: Marketing"]'));
  assert.ok(toolbar.querySelector('button[aria-label="Library: UI SDK"]'));
  await settle(() =>
    toolbar.querySelector('button[aria-label="Design: Base"]').click(),
  );
  let option = document.querySelector(
    '[role="menuitemradio"][aria-label="Pro"]',
  );
  assert.equal(
    option.getAttribute("href"),
    "/blocks/pro?collection=marketing&implementation=ui-sdk",
  );
  assert.match(option.textContent, /Planned/);
  assert.equal(
    document
      .querySelector('[role="menuitemradio"][aria-label="Base"]')
      .getAttribute("aria-checked"),
    "true",
  );
  await settle(() =>
    document.activeElement.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  await settle(() =>
    toolbar.querySelector('button[aria-label="Blocks: Marketing"]').click(),
  );
  option = document.querySelector(
    '[role="menuitemradio"][aria-label="Product"]',
  );
  assert.equal(
    option.getAttribute("href"),
    "/blocks/base?collection=product&implementation=ui-sdk",
  );
  await settle(() =>
    document.activeElement.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  await settle(() =>
    host.querySelector('button[aria-label="Collapse sidebar"]').click(),
  );
  assert.equal(host.querySelector("[data-library-toolbar]"), toolbar);
  assert.equal(toolbar.closest("[data-application-scroll]"), content);
  assert.equal(content.querySelector("input"), input);
  assert.equal(input.value, "Retained");
  assert.ok(
    host.querySelector('aside footer button[aria-label="Choose color theme"]'),
  );
  await navigate("/blocks/base?collection=product&implementation=shadcn");
  assert.ok(toolbar.querySelector('button[aria-label="Blocks: Product"]'));
  assert.ok(toolbar.querySelector('button[aria-label="Library: shadcn/ui"]'));
  await navigate("/pages/customer-stories/customer-story-one");
  assert.equal(toolbar.querySelector('button[aria-label^="Blocks:"]'), null);
  await settle(() =>
    toolbar.querySelector('button[aria-label="Design: Base"]').click(),
  );
  assert.equal(
    document
      .querySelector('[role="menuitemradio"][aria-label="Base"]')
      .getAttribute("href"),
    "/pages/customer-stories/customer-story-one",
  );
  option = document.querySelector('[role="menuitemradio"][aria-label="Pro"]');
  assert.equal(
    option.getAttribute("href"),
    "/pages/customer-stories?designSystem=pro",
  );
  await settle(() =>
    document.activeElement.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  await navigate("/pages/customers?designSystem=pro");
  assert.ok(toolbar.querySelector('button[aria-label="Design: Pro"]'));
});
