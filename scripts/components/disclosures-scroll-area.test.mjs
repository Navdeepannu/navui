import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { afterEach, test } from "node:test";

import { act, createRef, createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { createAgent } from "@ui-sdk/react/agent";

import { getComponentDocumentationPolicy } from "../../components/documentation/component-documentation-policy.ts";
import { getComponentPreviewSize } from "../../components/documentation/preview-size.ts";
import { componentCatalog } from "../../registry/catalog.ts";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  createAccordionController,
} from "../../registry/components/accordion.tsx";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  createCollapsibleController,
} from "../../registry/components/collapsible.tsx";
import {
  createScrollAreaController,
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "../../registry/components/scroll-area.tsx";
import { contrast, themeTokens } from "../testing/foundation-contrast.mjs";

let host, root;
const OriginalResizeObserver = globalThis.ResizeObserver;
const originalMatchMedia = window.matchMedia;
const originalGlobalMatchMedia = globalThis.matchMedia;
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
  await settle(() => root.render(element));
}
afterEach(async () => {
  if (root) await act(() => root.unmount());
  host?.remove();
  root = undefined;
  globalThis.ResizeObserver = OriginalResizeObserver;
  window.matchMedia = originalMatchMedia;
  if (originalGlobalMatchMedia === undefined) delete globalThis.matchMedia;
  else globalThis.matchMedia = originalGlobalMatchMedia;
});
function trigger(name) {
  const found = [...host.querySelectorAll("button")].find(
    (el) => el.textContent === name,
  );
  assert.ok(found, `Missing trigger: ${name}`);
  return found;
}
// jsdom omits native button activation; simulate its default after uncanceled key events.
function activate(button, key) {
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
  });
  button.dispatchEvent(event);
  const up = new KeyboardEvent("keyup", {
    key,
    bubbles: true,
    cancelable: true,
  });
  button.dispatchEvent(up);
  if (!event.defaultPrevented && !up.defaultPrevented) button.click();
}
function item(value, props = {}) {
  return h(
    AccordionItem,
    { value, ...props },
    h(AccordionHeader, null, h(AccordionTrigger, null, value)),
    h(AccordionPanel, null, `Details for ${value}`),
  );
}

test("Accordion single/multiple values, keyboard activation, header relationships and disabled discovery", async () => {
  let last;
  await mount(
    h(
      Accordion,
      {
        defaultValue: ["Overview"],
        keepMounted: true,
        onValueChange: (v) => {
          last = v;
        },
      },
      item("Overview"),
      item("Settings"),
      item("Restricted", { disabled: true }),
    ),
  );
  assert.equal(trigger("Overview").getAttribute("aria-expanded"), "true");
  const controls = trigger("Overview").getAttribute("aria-controls");
  const panel = host.querySelector(`[id="${controls}"]`);
  assert.ok(panel);
  assert.equal(panel.getAttribute("aria-labelledby"), trigger("Overview").id);
  assert.equal(trigger("Overview").parentElement.tagName, "H3");
  await settle(() => {
    trigger("Settings").focus();
    activate(trigger("Settings"), "Enter");
  });
  assert.deepEqual(last, ["Settings"]);
  assert.equal(trigger("Overview").getAttribute("aria-expanded"), "false");
  await settle(() => activate(trigger("Settings"), " "));
  assert.deepEqual(last, []);
  const disabled = trigger("Restricted");
  assert.equal(disabled.getAttribute("aria-disabled"), "true");
  assert.equal(disabled.disabled, false);
  await settle(() => {
    disabled.focus();
    disabled.click();
  });
  assert.equal(document.activeElement, disabled);
  assert.equal(disabled.getAttribute("aria-expanded"), "false");
  await settle(() =>
    root.render(
      h(
        Accordion,
        {
          multiple: true,
          keepMounted: true,
          onValueChange: (v) => {
            last = v;
          },
        },
        item("Overview"),
        item("Settings"),
      ),
    ),
  );
  await settle(() => trigger("Overview").click());
  await settle(() => trigger("Settings").click());
  assert.deepEqual(new Set(last), new Set(["Overview", "Settings"]));
});

test("Accordion controlled state preserves literals, item/root cancellation and non-collapsible semantics", async () => {
  let reason,
    canceled = 0;
  const controller = createAccordionController();
  function Controlled() {
    const [value, setValue] = useState(["Overview"]);
    return h(
      Accordion,
      {
        value,
        controller,
        collapsible: false,
        onValueChange: (next, details) => {
          reason = details.reason;
          if (next.includes("Blocked")) {
            details.cancel();
            canceled++;
          } else setValue(next);
        },
      },
      item("Overview"),
      item("Settings"),
      item("Blocked"),
      item("Item veto", { onOpenChange: (_, details) => details.cancel() }),
    );
  }
  await mount(h(Controlled));
  await settle(() => trigger("Overview").click());
  assert.equal(trigger("Overview").getAttribute("aria-expanded"), "true");
  await settle(() => trigger("Blocked").click());
  assert.equal(canceled, 1);
  assert.equal(reason, "trigger-press");
  assert.deepEqual(controller.getValue(), ["Overview"]);
  await settle(() => trigger("Item veto").click());
  assert.deepEqual(controller.getValue(), ["Overview"]);
  await settle(() => assert.equal(controller.open("Settings"), true));
  assert.equal(reason, "imperative");
  assert.equal(trigger("Settings").getAttribute("aria-expanded"), "true");
  assert.deepEqual(controller.getValue(), ["Settings"]);
});

test("Accordion root disabled and documented non-arrow keyboard behavior pass through unchanged", async () => {
  await mount(h(Accordion, { disabled: true }, item("Disabled root")));
  await settle(() => activate(trigger("Disabled root"), "Enter"));
  assert.equal(trigger("Disabled root").getAttribute("aria-expanded"), "false");
  assert.equal(trigger("Disabled root").getAttribute("aria-disabled"), "true");
  await settle(() =>
    root.render(h(Accordion, null, item("First"), item("Second"))),
  );
  const first = trigger("First");
  first.focus();
  for (const key of ["ArrowDown", "ArrowUp", "Home", "End"]) {
    const event = new KeyboardEvent("keydown", {
      key,
      bubbles: true,
      cancelable: true,
    });
    first.dispatchEvent(event);
    assert.equal(event.defaultPrevented, false);
    assert.equal(document.activeElement, first);
  }
});

test("Collapsible controlled cancellation, completion, custom rendering, refs and state callbacks remain supported", async () => {
  const ref = createRef();
  let veto = true,
    completed;
  function Controlled() {
    const [open, setOpen] = useState(false);
    return h(
      Collapsible,
      {
        open,
        onOpenChange: (next, details) => {
          if (veto) details.cancel();
          else setOpen(next);
        },
        onOpenChangeComplete: (state) => {
          completed = state;
        },
      },
      h(
        CollapsibleTrigger,
        {
          ref,
          render: h("button", { title: "Technical details" }),
          className: (state) => (state.open ? "test-open" : "test-closed"),
        },
        (state) =>
          state.open ? "Hide technical details" : "Show technical details",
      ),
      h(CollapsiblePanel, null, (state) =>
        h("p", null, state.open ? "Details ready" : "Closed"),
      ),
    );
  }
  await mount(h(Controlled));
  assert.equal(host.querySelectorAll("button").length, 1);
  assert.equal(ref.current, trigger("Show technical details"));
  await settle(() => activate(ref.current, "Enter"));
  assert.equal(ref.current.getAttribute("aria-expanded"), "false");
  veto = false;
  await settle(() => activate(ref.current, " "));
  assert.equal(ref.current.getAttribute("aria-expanded"), "true");
  assert.ok(ref.current.classList.contains("test-open"));
  assert.match(host.textContent, /Details ready/);
  const completionDeadline = Date.now() + 1000;
  while (completed !== true && Date.now() < completionDeadline) await settle();
  assert.equal(completed, true);
});

test("Collapsible uncontrolled defaults, disabled discovery, controller and keepMounted preserve the draft", async () => {
  const controller = createCollapsibleController();
  await mount(
    h(
      Collapsible,
      { defaultOpen: true, controller },
      h(CollapsibleTrigger, null, "Build settings"),
      h(
        CollapsiblePanel,
        { keepMounted: true },
        h("input", {
          "aria-label": "Build command",
          defaultValue: "pnpm build",
        }),
      ),
    ),
  );
  const input = host.querySelector("input");
  input.value = "pnpm build:preview";
  await settle(() => trigger("Build settings").click());
  assert.equal(controller.isOpen(), false);
  assert.equal(host.querySelector("input"), input);
  await settle(() => controller.open());
  assert.equal(input.value, "pnpm build:preview");
  const panel = host.querySelector('[data-slot="collapsible-panel"]');
  assert.equal(
    trigger("Build settings").getAttribute("aria-controls"),
    panel.id,
  );
  await settle(() =>
    root.render(
      h(
        Collapsible,
        { key: "disabled", disabled: true },
        h(CollapsibleTrigger, null, "Restricted settings"),
        h(CollapsiblePanel, null, "Restricted"),
      ),
    ),
  );
  await settle(() => {
    trigger("Restricted settings").focus();
    trigger("Restricted settings").click();
  });
  assert.equal(
    trigger("Restricted settings").getAttribute("aria-disabled"),
    "true",
  );
  assert.equal(
    trigger("Restricted settings").getAttribute("aria-expanded"),
    "false",
  );
  assert.equal(document.activeElement, trigger("Restricted settings"));
});

function scrollFixture(controller, options = {}) {
  return h(
    ScrollArea,
    { controller, type: "auto", ...options },
    h(
      ScrollAreaViewport,
      { role: "region", "aria-label": "Activity" },
      h(ScrollAreaContent, null, h("p", null, "Project history")),
    ),
    h(ScrollAreaScrollbar, { orientation: "vertical" }, h(ScrollAreaThumb)),
    h(ScrollAreaScrollbar, { orientation: "horizontal" }, h(ScrollAreaThumb)),
    h(ScrollAreaCorner),
  );
}
function measuredScrollArea() {
  let scrollHeight = 600,
    scrollWidth = 700;
  const callbacks = new Map();
  globalThis.ResizeObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe(element) {
      if (!callbacks.has(this.callback))
        callbacks.set(this.callback, new Set());
      callbacks.get(this.callback).add(element);
    }
    disconnect() {
      callbacks.delete(this.callback);
    }
    unobserve() {}
  };
  const size = (
    element,
    width,
    height,
    getWidth = () => width,
    getHeight = () => height,
  ) => {
    for (const [name, get] of Object.entries({
      clientWidth: () => width,
      offsetWidth: () => width,
      clientHeight: () => height,
      offsetHeight: () => height,
      scrollWidth: getWidth,
      scrollHeight: getHeight,
    })) {
      Object.defineProperty(element, name, { configurable: true, get });
    }
    element.getBoundingClientRect = () => ({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      width,
      height,
      right: width,
      bottom: height,
    });
  };
  return {
    async measure() {
      const area = host.querySelector('[data-slot="scroll-area"]');
      const viewport = host.querySelector('[data-slot="scroll-area-viewport"]');
      const content = host.querySelector('[data-slot="scroll-area-content"]');
      size(area, 200, 200);
      size(
        viewport,
        200,
        200,
        () => scrollWidth,
        () => scrollHeight,
      );
      size(content, scrollWidth, scrollHeight);
      for (const bar of host.querySelectorAll(
        '[data-slot="scroll-area-scrollbar"]',
      )) {
        const vertical = bar.dataset.orientation === "vertical";
        size(bar, vertical ? 10 : 190, vertical ? 190 : 10);
      }
      viewport.scrollTo = (options) => {
        if (options.top != null) viewport.scrollTop = options.top;
        if (options.left != null) viewport.scrollLeft = options.left;
        viewport.dispatchEvent(new Event("scroll"));
      };
      await settle(() => {
        for (const [callback, elements] of callbacks)
          callback(
            [...elements].map((target) => {
              const rect = target.getBoundingClientRect();
              const box = [{ inlineSize: rect.width, blockSize: rect.height }];
              return {
                target,
                contentRect: rect,
                borderBoxSize: box,
                contentBoxSize: box,
              };
            }),
            null,
          );
      });
      return { area, viewport, content };
    },
    grow() {
      scrollHeight = 1200;
      scrollWidth = 1400;
    },
  };
}

test("Scroll Area measures both axes and thumb proportions, exposes native keyboard access and follows scroll state", async () => {
  const model = measuredScrollArea();
  const controller = createScrollAreaController();
  await mount(scrollFixture(controller));
  const { area, viewport } = await model.measure();
  assert.ok(area.hasAttribute("data-overflow-y"));
  assert.ok(area.hasAttribute("data-overflow-x"));
  assert.equal(viewport.getAttribute("role"), "region");
  assert.equal(viewport.tabIndex, 0);
  const vertical = host.querySelector(
    '[data-slot="scroll-area-scrollbar"][data-orientation="vertical"]',
  );
  const horizontal = host.querySelector(
    '[data-slot="scroll-area-scrollbar"][data-orientation="horizontal"]',
  );
  assert.equal(vertical.getAttribute("aria-hidden"), "true");
  assert.equal(horizontal.getAttribute("aria-hidden"), "true");
  assert.ok(vertical.hasAttribute("data-visible"));
  const thumb = vertical.querySelector('[data-slot="scroll-area-thumb"]');
  assert.equal(thumb.style.height, "var(--scroll-area-thumb-height)");
  const initialHeight = parseFloat(
    vertical.style.getPropertyValue("--scroll-area-thumb-height"),
  );
  assert.ok(initialHeight > 0 && initialHeight < 190);
  assert.ok(
    parseFloat(horizontal.style.getPropertyValue("--scroll-area-thumb-width")) >
      0,
  );
  await settle(() => {
    viewport.focus();
    viewport.scrollTop = 120;
    viewport.dispatchEvent(new Event("scroll"));
  });
  assert.equal(document.activeElement, viewport);
  assert.equal(controller.isAtStart(), false);
  for (const key of ["ArrowDown", "PageDown", "Home", "End", " "]) {
    const event = new KeyboardEvent("keydown", {
      key,
      bubbles: true,
      cancelable: true,
    });
    viewport.dispatchEvent(event);
    assert.equal(event.defaultPrevented, false, `${key} must remain native`);
  }
  model.grow();
  await model.measure();
  assert.ok(
    parseFloat(vertical.style.getPropertyValue("--scroll-area-thumb-height")) <
      initialHeight,
  );
});

test("Scroll controller uses instant end navigation under reduced motion and start/end reflect actual positions", async () => {
  window.matchMedia = (query) => ({
    matches: query.includes("prefers-reduced-motion"),
    addEventListener() {},
    removeEventListener() {},
  });
  globalThis.matchMedia = window.matchMedia;
  const model = measuredScrollArea();
  const controller = createScrollAreaController();
  await mount(scrollFixture(controller));
  const { viewport } = await model.measure();
  await settle(() => controller.scrollToEnd({ behavior: "smooth" }));
  assert.equal(viewport.scrollTop, 400);
  assert.equal(controller.isAtEnd(), true);
  await settle(() => controller.scrollToStart({ behavior: "smooth" }));
  assert.equal(viewport.scrollTop, 0);
  assert.equal(controller.isAtStart(), true);
});

test("new examples are mounted from the catalog and remain independently copyable", async () => {
  for (const slug of ["accordion", "collapsible", "scroll-area"]) {
    const entry = componentCatalog.find((item) => item.slug === slug);
    assert.ok(entry);
    assert.equal(
      getComponentDocumentationPolicy(entry).ownership,
      "foundation",
    );
    assert.ok(getComponentDocumentationPolicy(entry).uiSdkUrl.endsWith(slug));
    assert.equal(entry.examples.length, 3);
    assert.equal(
      entry.registry.files[0].target,
      `components/navui/${slug}.tsx`,
    );
    assert.ok(
      entry.registry.dependencies.includes("@ui-sdk/react@0.1.0-beta.17"),
    );
    const source = await readFile(entry.registry.files[0].source, "utf8");
    assert.ok(!source.includes("@/components/") && !source.includes("@/lib/"));
    for (const id of [
      slug,
      ...entry.examples.map((example) => `${slug}--${example.id}`),
    ]) {
      const source =
        id === slug
          ? entry.preview
          : entry.examples.find((example) => `${slug}--${example.id}` === id)
              .source;
      const { default: Preview } = await import(
        new URL(`../../${source}`, import.meta.url)
      );
      const map = await readFile("registry/component-previews.ts", "utf8");
      assert.ok(map.includes(`"${source}":`), `Missing preview ${id}`);
      if (!root) await mount(h(Preview));
      else await settle(() => root.render(h(Preview)));
      assert.ok(host.textContent.length > 0);
    }
  }
  assert.equal(getComponentPreviewSize("accordion"), "form");
  assert.equal(getComponentPreviewSize("collapsible"), "compact");
  assert.equal(getComponentPreviewSize("scroll-area"), "form");
});

test("SDK snapshots expose disclosure state without a new agent integration", async () => {
  const agent = createAgent();
  await mount(
    h(
      "div",
      null,
      h(Accordion, { defaultValue: ["Project"] }, item("Project")),
      h(
        Collapsible,
        null,
        h(CollapsibleTrigger, null, "Technical settings"),
        h(CollapsiblePanel, null, "Settings"),
      ),
    ),
  );
  const snapshot = agent.snapshot().filter((entry) => !entry.offPage);
  assert.ok(snapshot.some((entry) => entry.component === "accordion"));
  assert.ok(snapshot.some((entry) => entry.component === "collapsible"));
  await settle(() => trigger("Technical settings").click());
  assert.ok(
    agent
      .snapshot()
      .some(
        (entry) =>
          !entry.offPage &&
          entry.component === "collapsible" &&
          entry.open === true,
      ),
  );
});

test("SSR keeps usable relationships; animations use measured presence and only motion-safe transitions", async () => {
  const html = renderToString(
    h(Accordion, { defaultValue: ["Project"] }, item("Project")),
  );
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /id="ui-sdk-[^"]*-trigger-Project"/);
  assert.match(html, /aria-labelledby=/);
  for (const [name, variable] of [
    ["accordion", "--accordion-panel-height"],
    ["collapsible", "--collapsible-panel-height"],
  ]) {
    const source = await readFile(`registry/components/${name}.tsx`, "utf8");
    assert.ok(source.includes(variable));
    assert.ok(source.includes("data-starting-style:h-0"));
    assert.ok(source.includes("data-ending-style:h-0"));
    assert.ok(source.includes("motion-safe:transition-[height]"));
    assert.ok(source.includes("motion-safe:duration-180"));
    assert.ok(!source.includes('from "motion'));
  }
});

test("latest foundation colors, centered overlays, shared preview/code surfaces and compact examples are retained", async () => {
  const css = await readFile("app/globals.css", "utf8");
  assert.ok(css.includes("--background: oklch(0.9938 0.0013 106.42)"));
  assert.ok(css.includes("--background: oklch(0.173 0 0)"));
  assert.ok(css.includes("--foreground: oklch(0.17 0 0)"));
  assert.ok(!css.includes("--foreground: ok --showcase"));
  for (const [path, classes] of [
    [
      "components/documentation/code-viewer.tsx",
      ["bg-showcase-frame", "p-1.5", "bg-showcase-surface"],
    ],
    [
      "components/documentation/compact-example.tsx",
      ["bg-showcase-frame", "p-1.5", "bg-showcase-surface", "min-h-36"],
    ],
    [
      "components/blocks/block-preview-frame.tsx",
      ["bg-showcase-frame", "p-1.5"],
    ],
  ]) {
    const source = await readFile(path, "utf8");
    for (const value of classes)
      assert.ok(source.includes(value), `${path}: ${value}`);
  }
  const route = await readFile(
    "app/preview/[designSystem]/[slug]/page.tsx",
    "utf8",
  );
  assert.ok(route.includes("items-center justify-center"));
  assert.ok(!route.includes('"items-start"'));
  const inspector = await readFile(
    "components/documentation/agent-view.tsx",
    "utf8",
  );
  assert.ok(inspector.includes('status === "live" ? "sr-only"'));
  assert.ok(inspector.includes("min-h-10 w-full"));
});

test("restrained scrollbar thumbs meet 3:1 across the shipped neutral surfaces", async () => {
  const css = await readFile("app/globals.css", "utf8");
  const source = await readFile("registry/components/scroll-area.tsx", "utf8");
  assert.ok(source.includes("bg-muted-foreground/80"));
  for (const dark of [false, true]) {
    const tokens = themeTokens(css, dark);
    tokens.thumb = tokens["muted-foreground"].replace(")", " / 80%)");
    for (const surface of [
      "background",
      "card",
      "popover",
      "muted",
      "showcase-surface",
    ]) {
      assert.ok(
        contrast(tokens, "thumb", surface) >= 3,
        `${dark ? "dark" : "light"}: ${surface}`,
      );
    }
  }
});

test("documented controlled settings and custom Button triggers work in the actual examples", async () => {
  const { default: Settings } =
    await import("../../components/examples/collapsible-controlled.tsx");
  await mount(h(Settings));
  await settle(() => trigger("Advanced deployment settings").click());
  const input = host.querySelector("input");
  input.value = "pnpm build:preview";
  await settle(() => trigger("Close advanced settings").click());
  assert.equal(
    trigger("Advanced deployment settings").getAttribute("aria-expanded"),
    "false",
  );
  await settle(() => trigger("Advanced deployment settings").click());
  assert.equal(host.querySelector("input"), input);
  assert.equal(input.value, "pnpm build:preview");
  const { default: Custom } =
    await import("../../components/examples/collapsible-custom-trigger.tsx");
  await settle(() => root.render(h(Custom)));
  assert.equal(host.querySelectorAll("button").length, 1);
  await settle(() => activate(trigger("Dependency details"), "Enter"));
  assert.equal(
    trigger("Dependency details").getAttribute("aria-expanded"),
    "true",
  );
  const { default: Topics } =
    await import("../../components/examples/accordion-controlled.tsx");
  await settle(() => root.render(h(Topics)));
  await settle(() => trigger("Handoff notes").click());
  assert.equal(trigger("Handoff notes").getAttribute("aria-expanded"), "true");
  await settle(() => trigger("Return to overview").click());
  assert.equal(
    trigger("Project overview").getAttribute("aria-expanded"),
    "true",
  );
});

test("the motion-enhanced activity example navigates through its SDK controller with reduced motion", async () => {
  window.matchMedia = (query) => ({
    matches: query.includes("prefers-reduced-motion"),
    addEventListener() {},
    removeEventListener() {},
  });
  globalThis.matchMedia = window.matchMedia;
  const model = measuredScrollArea();
  const { default: Navigation } =
    await import("../../components/examples/scroll-area-latest.tsx");
  await mount(h(Navigation));
  const { viewport } = await model.measure();
  await settle(() => activate(trigger("Latest activity"), "Enter"));
  assert.equal(viewport.scrollTop, 400);
  await settle(() => activate(trigger("First activity"), "Enter"));
  assert.equal(viewport.scrollTop, 0);
});
