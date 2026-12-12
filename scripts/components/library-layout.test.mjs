import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";

import { OnThisPage } from "../../components/library/on-the-page.tsx";

let root, host;
async function settle(fn) {
  await act(async () => {
    fn?.();
    await new Promise((resolve) => setTimeout(resolve, 35));
  });
}
async function mount(element) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(() => root.render(element));
  await settle();
}
afterEach(async () => {
  if (root) await act(() => root.unmount());
  host?.remove();
  window.history.replaceState(null, "", window.location.pathname);
  await new Promise((resolve) => setTimeout(resolve, 35));
  root = null;
});

test("OnThisPage derives real headings, depths, hashes and tracks both scroll directions", async () => {
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    value: 10000,
  });
  let tops = { installation: 160, usage: 900, nested: 1100 };
  const heading = (tag, id, title) =>
    h(
      tag,
      {
        id,
        ref: (el) => {
          if (el) el.getBoundingClientRect = () => ({ top: tops[id] });
        },
      },
      title,
    );
  await mount(
    h(
      "div",
      null,
      h(
        "main",
        { id: "docs" },
        heading("h2", "installation", "Installation"),
        heading("h2", "usage", "Usage"),
        heading("h3", "nested", "Custom rendering"),
        h("h2", null, "Excluded without an anchor"),
      ),
      h(OnThisPage, { contentId: "docs" }),
    ),
  );
  const links = [...host.querySelectorAll("nav a")];
  assert.deepEqual(
    links.map((el) => el.textContent),
    ["Installation", "Usage", "Custom rendering"],
  );
  assert.equal(links[2].getAttribute("href"), "#nested");
  assert.equal(links[2].dataset.depth, "1");
  assert.equal(
    host.querySelector("[aria-current=location]").textContent,
    "Installation",
  );
  tops = { installation: 90, usage: 900, nested: 1100 };
  await settle(() => window.dispatchEvent(new Event("scroll")));
  assert.equal(
    host.querySelector("[aria-current=location]").textContent,
    "Installation",
  );
  tops = { installation: -500, usage: 90, nested: 600 };
  await settle(() => window.dispatchEvent(new Event("scroll")));
  assert.equal(
    host.querySelector("[aria-current=location]").textContent,
    "Usage",
  );
  tops = { installation: 80, usage: 250, nested: 800 };
  await settle(() => window.dispatchEvent(new Event("scroll")));
  assert.equal(
    host.querySelector("[aria-current=location]").textContent,
    "Installation",
  );
  tops = { installation: -900, usage: -200, nested: 92 };
  await settle(() => window.dispatchEvent(new Event("hashchange")));
  assert.equal(
    host.querySelector("[aria-current=location]").textContent,
    "Custom rendering",
  );
  tops = { installation: -900, usage: 90, nested: 140 };
  await settle(() => {
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 9500,
    });
    window.dispatchEvent(new Event("scroll"));
  });
  assert.equal(
    host.querySelector("[aria-current=location]").textContent,
    "Usage",
  );
});
test("OnThisPage omits itself for a page without meaningful sections", async () => {
  await mount(
    h(
      "div",
      null,
      h("main", { id: "brief" }, h("h2", { id: "single" }, "One section")),
      h(OnThisPage, { contentId: "brief" }),
    ),
  );
  assert.equal(host.querySelector("nav"), null);
});
test("OnThisPage marks every visible section while retaining a single current link", async () => {
  const tops = { example: -200, api: 220, accessibility: 450 };
  const heading = (id, tag = "h2") =>
    h(
      tag,
      {
        id,
        ref: (el) => {
          if (el) el.getBoundingClientRect = () => ({ top: tops[id] });
        },
      },
      id,
    );
  await mount(
    h(
      "div",
      null,
      h(
        "main",
        {
          id: "visible-docs",
          ref: (el) => {
            if (el) el.getBoundingClientRect = () => ({ bottom: 700 });
          },
        },
        heading("example", "h3"),
        heading("api"),
        heading("accessibility"),
      ),
      h(OnThisPage, { contentId: "visible-docs" }),
    ),
  );
  assert.deepEqual(
    [...host.querySelectorAll("[data-toc] a[data-visible]")].map(
      (el) => el.textContent,
    ),
    ["example", "api", "accessibility"],
  );
  assert.equal(
    host.querySelectorAll('[data-toc] a[aria-current="location"]').length,
    1,
  );
});
test("clicked section stays active through smooth scrolling, then resumes scroll tracking", async () => {
  Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
  let tops = { api: 500, accessibility: 900 };
  const heading = (id, title) =>
    h(
      "h2",
      {
        id,
        ref: (el) => {
          if (el) el.getBoundingClientRect = () => ({ top: tops[id] });
        },
      },
      title,
    );
  await mount(
    h(
      "div",
      null,
      h(
        "main",
        { id: "api-docs" },
        heading("api", "API reference"),
        heading("accessibility", "Accessibility"),
      ),
      h(OnThisPage, { contentId: "api-docs" }),
    ),
  );
  const api = host.querySelector('a[href="#api"]');
  await settle(() =>
    api.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 }),
    ),
  );
  assert.equal(window.location.hash, "#api");
  assert.equal(
    host.querySelector('[aria-current="location"]').textContent,
    "API reference",
  );

  tops = { api: -200, accessibility: 90 };
  window.dispatchEvent(new Event("scroll"));
  assert.equal(
    host.querySelector('[aria-current="location"]').textContent,
    "API reference",
  );
  await settle(() => window.dispatchEvent(new Event("scrollend")));
  assert.equal(
    host.querySelector('[aria-current="location"]').textContent,
    "Accessibility",
  );
  await settle(() => {
    window.dispatchEvent(new Event("wheel"));
    window.dispatchEvent(new Event("scroll"));
  });
  assert.equal(
    host.querySelector('[aria-current="location"]').textContent,
    "Accessibility",
  );
});
test("a bottom-clamped direct hash keeps its requested heading active", async () => {
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    value: 10000,
  });
  Object.defineProperty(window, "scrollY", { configurable: true, value: 9500 });
  let tops = { installation: -900, api: 500, accessibility: 600 };
  const heading = (id, title) =>
    h(
      "h2",
      {
        id,
        ref: (el) => {
          if (el) el.getBoundingClientRect = () => ({ top: tops[id] });
        },
      },
      title,
    );
  window.history.replaceState(null, "", "#api");
  await mount(
    h(
      "div",
      null,
      h(
        "main",
        { id: "history-docs" },
        heading("installation", "Installation"),
        heading("api", "API reference"),
        heading("accessibility", "Accessibility"),
      ),
      h(OnThisPage, { contentId: "history-docs" }),
    ),
  );
  await settle();
  assert.equal(
    host.querySelector('[aria-current="location"]').textContent,
    "API reference",
  );
});
test("OnThisPage discovers sections streamed after its initial mount", async () => {
  await mount(
    h(
      "div",
      null,
      h("main", { id: "streamed" }, h("h2", { id: "initial" }, "Installation")),
      h(OnThisPage, { contentId: "streamed" }),
    ),
  );
  assert.equal(host.querySelector("[data-toc]"), null);
  const heading = document.createElement("h3");
  heading.id = "late-usage";
  heading.textContent = "Composed example";
  await settle(() => host.querySelector("main").append(heading));
  await settle();
  assert.deepEqual(
    [...host.querySelectorAll("nav a")].map((el) => el.textContent),
    ["Installation", "Composed example"],
  );
  assert.equal(host.querySelector('a[href="#late-usage"]').dataset.depth, "1");
  await settle(() => heading.remove());
  await settle();
  assert.equal(host.querySelector("[data-toc]"), null);
});

test("library navigation uses plain text with route-driven active links and category counts", async () => {
  const { LibraryNavigation } =
    await import("../../components/library/library-navigation.tsx");
  let navigated = 0;
  await mount(
    h(LibraryNavigation, {
      navigation: {
        title: "Categories",
        items: [
          { title: "All categories", href: "/blocks/base" },
          { title: "Headers", href: "/blocks/base/header", count: 4 },
        ],
      },
      pathname: "/blocks/base/header",
      onNavigate: () => navigated++,
    }),
  );
  assert.equal(
    host.querySelector("nav").getAttribute("aria-label"),
    "Categories navigation",
  );
  assert.equal(
    host.querySelector('[aria-current="page"]').textContent,
    "Headers (4)",
  );
  assert.equal(host.querySelector("nav svg"), null);
  assert.ok(host.querySelector("a.app-category-link"));
  const link = host.querySelector("a");
  assert.equal(link.getAttribute("href"), "/blocks/base");
  link.addEventListener("click", (event) => event.preventDefault());
  await settle(() => {
    link.focus();
    link.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true }),
    );
  });
  assert.equal(navigated, 1);
  assert.equal(
    host.querySelector('[aria-current="page"]').textContent,
    "Headers (4)",
  );
});

test("component navigation leads with originals and opens supporting primitives on direct primitive routes", async () => {
  const { getLibraryNavigation } =
    await import("../../components/library/library-navigation-data.ts");
  const { LibraryNavigation } =
    await import("../../components/library/library-navigation.tsx");
  const navigation = getLibraryNavigation("components");
  assert.deepEqual(
    navigation.groups.map((group) => group.title),
    ["Primitives"],
  );
  assert.equal(navigation.items.length, 6);
  assert.ok(navigation.items.some((item) => item.title === "Rich Text Editor"));
  assert.ok(navigation.groups[0].items.some((item) => item.title === "Field"));
  const links = [...navigation.items, ...navigation.groups[0].items];
  for (const slug of [
    "ai-review-workspace",
    "reasoning-trail",
    "search-filter-builder",
    "segment-spotlight",
    "expandable-card",
    "keyboard-shortcut",
    "resizable",
    "scroll-area",
    "progress",
    "collapsible",
  ]) {
    assert.ok(!links.some((item) => item.href === `/components/${slug}`));
  }
  await mount(h(LibraryNavigation, { navigation, pathname: "/components" }));
  assert.equal(
    host.querySelector("button").getAttribute("aria-expanded"),
    "false",
  );
  assert.equal(host.querySelectorAll("nav a.app-category-link").length, 6);
  await settle(() => host.querySelector("button").click());
  assert.equal(
    host.querySelector("button").getAttribute("aria-expanded"),
    "true",
  );
  await settle(() =>
    root.render(
      h(LibraryNavigation, { navigation, pathname: "/components/field" }),
    ),
  );
  assert.equal(
    host.querySelector('[aria-current="page"]').textContent,
    "Field",
  );
  await settle(() =>
    root.render(
      h(LibraryNavigation, {
        navigation,
        pathname: "/components/magnetic-button",
      }),
    ),
  );
  assert.equal(
    host.querySelector("button").getAttribute("aria-expanded"),
    "false",
  );
  await settle(() =>
    root.render(
      h(LibraryNavigation, { navigation, pathname: "/components/collapsible" }),
    ),
  );
  assert.equal(
    host.querySelector("button").getAttribute("aria-expanded"),
    "true",
  );
});

test("Blocks navigation counts compatible concepts and preserves filters on category links", async () => {
  const { getLibraryNavigation } =
    await import("../../components/library/library-navigation-data.ts");
  const { getFilteredCategoryItems } =
    await import("../../components/library/library-navigation.tsx");
  const filters = { implementation: "ui-sdk", collection: "marketing" };
  const items = getFilteredCategoryItems(
    getLibraryNavigation("blocks"),
    "/blocks/base/hero",
    filters,
  );
  assert.equal(items.find((item) => item.category === "header").count, 3);
  const hero = items.find((item) => item.category === "hero");
  assert.equal(hero.count, 3);
  assert.equal(
    hero.href,
    "/blocks/base/hero?collection=marketing&implementation=ui-sdk",
  );
  assert.ok(!items.some((item) => item.category === "sign-up"));
  assert.deepEqual(
    getFilteredCategoryItems(
      getLibraryNavigation("blocks", "pro"),
      "/blocks/pro",
      filters,
    ).map((item) => item.title),
    ["All categories"],
  );
});

test("OnThisPage tracks the application content scroller independently of the document", async () => {
  let usageTop = 850;
  let contentHeight = 500;
  await mount(
    h(
      "div",
      {
        "data-application-scroll": "",
        style: { overflowY: "auto" },
        ref: (element) => {
          if (!element) return;
          Object.defineProperties(element, {
            scrollHeight: { configurable: true, get: () => contentHeight },
            clientHeight: { configurable: true, value: 500 },
          });
          element.getBoundingClientRect = () => ({ top: 8, bottom: 508 });
        },
      },
      h(
        "main",
        {
          id: "scrolled-docs",
          ref: (element) => {
            if (element)
              element.getBoundingClientRect = () => ({ bottom: 2000 });
          },
        },
        h(
          "h2",
          {
            id: "scrolled-intro",
            ref: (element) => {
              if (element) element.getBoundingClientRect = () => ({ top: 120 });
            },
          },
          "Introduction",
        ),
        h(
          "h2",
          {
            id: "scrolled-usage",
            ref: (element) => {
              if (element)
                element.getBoundingClientRect = () => ({ top: usageTop });
            },
          },
          "Usage",
        ),
      ),
      h(OnThisPage, { contentId: "scrolled-docs" }),
    ),
  );
  assert.equal(
    host.querySelector('[aria-current="location"]').textContent,
    "Introduction",
  );
  const scroller = host.querySelector("[data-application-scroll]");
  const windowPosition = window.scrollY;
  usageTop = 90;
  contentHeight = 2000;
  scroller.scrollTop = 760;
  await settle(() => scroller.dispatchEvent(new Event("scroll")));
  assert.equal(
    host.querySelector('[aria-current="location"]').textContent,
    "Usage",
  );
  assert.equal(window.scrollY, windowPosition);
});
