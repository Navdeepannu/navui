import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { afterEach, test } from "node:test";

import { act, createRef, createElement as h, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { createAgent } from "@ui-sdk/react/agent";

import { getComponentDocumentationPolicy } from "../../components/documentation/component-documentation-policy.ts";
import { getComponentPreviewSize } from "../../components/documentation/preview-size.ts";
import {
  blockCatalog,
  componentCatalog,
  retiredComponents,
} from "../../registry/catalog.ts";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "../../registry/components/progress.tsx";
import {
  createSliderController,
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "../../registry/components/slider.tsx";
import { contrast, themeTokens } from "../testing/foundation-contrast.mjs";

let root, host;
async function settle(fn) {
  await act(async () => {
    fn?.();
    await new Promise((resolve) => setTimeout(resolve, 30));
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
});
// Flush between the physical key events so controlled state is current at commit.
function key(element, value, extras = {}) {
  flushSync(() =>
    element.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: value,
        bubbles: true,
        cancelable: true,
        ...extras,
      }),
    ),
  );
  element.dispatchEvent(
    new KeyboardEvent("keyup", {
      key: value,
      bubbles: true,
      cancelable: true,
      ...extras,
    }),
  );
}
const ranges = () => [...host.querySelectorAll('input[type="range"]')];
function slider(props = {}, range = false) {
  return h(
    Slider,
    { "aria-label": "Preview volume", ...props },
    h(SliderValue),
    h(
      SliderControl,
      null,
      h(
        SliderTrack,
        null,
        h(SliderIndicator),
        h(SliderThumb, {
          index: 0,
          "aria-label": range ? "Lower bound" : "Preview volume",
        }),
        range && h(SliderThumb, { index: 1, "aria-label": "Upper bound" }),
      ),
    ),
  );
}
function progress(props = {}, valueProps) {
  return h(
    Progress,
    props,
    h(ProgressLabel, null, "Preparing files"),
    h(ProgressValue, valueProps),
    h(ProgressTrack, null, h(ProgressIndicator)),
  );
}
function button(name) {
  const match = [...host.querySelectorAll("button")].find(
    (node) => node.textContent === name,
  );
  assert.ok(match, `Missing ${name}`);
  return match;
}

test("Slider native range focus, steps, large steps, bounds and commit details survive styling", async () => {
  const controller = createSliderController();
  let changed, committed;
  await mount(
    slider({
      defaultValue: 40,
      step: 5,
      largeStep: 20,
      controller,
      onValueChange: (value, details) => {
        changed = { value, reason: details.reason, thumb: details.thumb };
      },
      onValueCommit: (value, details) => {
        committed = { value, thumb: details.thumb };
      },
    }),
  );
  const input = ranges()[0];
  assert.equal(input.getAttribute("aria-label"), "Preview volume");
  await settle(() => {
    controller.focus();
    key(input, "ArrowRight");
  });
  assert.equal(document.activeElement === input, true);
  assert.equal(controller.getValue(), 45);
  assert.deepEqual(changed, { value: 45, reason: "step-key", thumb: 0 });
  assert.deepEqual(committed, { value: 45, thumb: 0 });
  await settle(() => key(input, "PageUp"));
  assert.equal(controller.getValue(), 65);
  await settle(() => key(input, "ArrowLeft", { shiftKey: true }));
  assert.equal(controller.getValue(), 45);
  await settle(() => key(input, "Home"));
  assert.equal(controller.getValue(), 0);
  await settle(() => key(input, "End"));
  assert.equal(controller.getValue(), 100);
});

test("Slider controlled changes support cancellation and native rendering/state callbacks", async () => {
  let veto = true,
    commits = 0;
  const ref = createRef();
  function Controlled() {
    const [value, setValue] = useState(20);
    return h(
      Slider,
      {
        value,
        onValueChange: (next, details) => {
          if (veto) details.cancel();
          else setValue(next);
        },
        onValueCommit: () => {
          commits++;
        },
      },
      h(
        SliderControl,
        null,
        h(
          SliderTrack,
          null,
          h(SliderIndicator),
          h(
            SliderThumb,
            {
              ref,
              "aria-label": "Quality",
              render: h("span"),
              className: (state) =>
                state.thumbValue > 20 ? "test-updated" : undefined,
            },
            (state) => h("span", { "aria-hidden": true }, state.thumbValue),
          ),
        ),
      ),
    );
  }
  await mount(h(Controlled));
  assert.equal(ref.current.tagName, "SPAN");
  assert.ok(ref.current.contains(ranges()[0]));
  await settle(() => key(ranges()[0], "ArrowUp"));
  assert.equal(ranges()[0].value, "20");
  assert.equal(commits, 0);
  veto = false;
  await settle(() => key(ranges()[0], "ArrowUp"));
  assert.equal(ranges()[0].value, "21");
  assert.equal(commits, 1);
  assert.ok(ref.current.classList.contains("test-updated"));
});

test("Slider range constraints, sorted controller values and neighboring thumb bounds stay SDK-owned", async () => {
  const controller = createSliderController();
  await mount(
    slider(
      {
        defaultValue: [20, 80],
        step: 10,
        minStepsBetweenThumbs: 2,
        controller,
      },
      true,
    ),
  );
  assert.equal(ranges().length, 2);
  assert.equal(ranges()[0].getAttribute("aria-label"), "Lower bound");
  assert.equal(ranges()[1].getAttribute("aria-label"), "Upper bound");
  await settle(() => key(ranges()[0], "End"));
  assert.deepEqual(controller.getValue(), [60, 80]);
  await settle(() => key(ranges()[1], "Home"));
  assert.deepEqual(controller.getValue(), [60, 80]);
  await settle(() => controller.setValue([90, 10]));
  assert.deepEqual(controller.getValue(), [10, 90]);
});

test("Slider submits and resets scalar/range defaults, omits disabled values and preserves read-only values", async () => {
  await mount(
    h(
      "form",
      null,
      slider({ name: "volume", defaultValue: 40 }),
      slider({ name: "budget", defaultValue: [20, 80] }, true),
      slider({ name: "managed", defaultValue: 50, disabled: true }),
      slider({ name: "fixed", defaultValue: 70, readOnly: true }),
    ),
  );
  const form = host.querySelector("form");
  const inputs = ranges();
  assert.equal(inputs[3].disabled, true);
  assert.equal(inputs[4].disabled, false);
  await settle(() => {
    key(inputs[0], "ArrowRight");
    key(inputs[3], "ArrowRight");
    key(inputs[4], "ArrowRight");
  });
  assert.equal(new FormData(form).get("volume"), "41");
  assert.equal(new FormData(form).get("budget"), "20/80");
  assert.equal(new FormData(form).get("managed"), null);
  assert.equal(new FormData(form).get("fixed"), "70");
  await settle(() => form.reset());
  assert.equal(new FormData(form).get("volume"), "40");
  assert.equal(inputs[0].value, "40");
});

test("Slider vertical and RTL arrow behavior follows the installed SDK", async () => {
  const controller = createSliderController();
  await mount(
    slider({ defaultValue: 50, orientation: "vertical", controller }),
  );
  assert.equal(
    host.querySelector('[data-slot="slider-control"]').dataset.orientation,
    "vertical",
  );
  await settle(() => key(ranges()[0], "ArrowUp"));
  assert.equal(controller.getValue(), 51);
  await settle(() =>
    root.render(
      slider({
        key: "rtl",
        dir: "rtl",
        style: { direction: "rtl" },
        defaultValue: 50,
        controller,
      }),
    ),
  );
  // jsdom does not inherit computed direction from dir as browsers do.
  for (const part of host.querySelectorAll('[data-slot^="slider"]'))
    part.style.direction = "rtl";
  await settle(() => key(ranges()[0], "ArrowRight"));
  assert.equal(controller.getValue(), 49);
});

test("Progress exposes named bounds and changes determinate/unknown/complete state without stale widths", async () => {
  const ref = createRef();
  await mount(progress({ value: 40, ref }));
  const element = ref.current;
  assert.equal(element.getAttribute("role"), "progressbar");
  const name = host.querySelector(
    `[id="${element.getAttribute("aria-labelledby")}"]`,
  );
  assert.equal(name.textContent, "Preparing files");
  const indicator = host.querySelector('[data-slot="progress-indicator"]');
  assert.equal(indicator.style.width, "40%");
  assert.equal(
    host
      .querySelector('[data-slot="progress-value"]')
      .getAttribute("aria-hidden"),
    "true",
  );
  await settle(() => root.render(progress({ value: null, ref })));
  assert.equal(ref.current, element);
  assert.ok(element.hasAttribute("data-indeterminate"));
  assert.equal(element.getAttribute("aria-valuenow"), null);
  assert.equal(indicator.style.width, "");
  assert.equal(
    host.querySelector('[data-slot="progress-value"]').textContent,
    "Working…",
  );
  await settle(() => root.render(progress({ value: 100, ref })));
  assert.ok(element.hasAttribute("data-complete"));
  assert.equal(indicator.style.width, "100%");
  await settle(() => root.render(progress({ value: 0, ref })));
  assert.ok(element.hasAttribute("data-progressing"));
  assert.equal(indicator.style.width, "0%");
  assert.equal(
    host.querySelector('[data-slot="progress-value"]').textContent,
    "0%",
  );
});

test("Progress custom ranges, formatted labels and render callbacks remain intact", async () => {
  await mount(
    progress(
      {
        value: 3,
        max: 12,
        getValueLabel: (value) => `${value} of 12 files prepared`,
      },
      { children: (state) => `${state.value} / 12` },
    ),
  );
  const element = host.querySelector('[role="progressbar"]');
  assert.equal(element.getAttribute("aria-valuenow"), "3");
  assert.equal(element.getAttribute("aria-valuemax"), "12");
  assert.equal(
    element.getAttribute("aria-valuetext"),
    "3 of 12 files prepared",
  );
  assert.equal(
    host.querySelector('[data-slot="progress-indicator"]').style.width,
    "25%",
  );
  assert.equal(
    host.querySelector('[data-slot="progress-value"]').textContent,
    "3 / 12",
  );
  await settle(() =>
    root.render(
      progress({
        value: 50,
        locale: "fr-CA",
        format: { style: "percent", maximumFractionDigits: 0 },
      }),
    ),
  );
  assert.equal(
    host.querySelector('[data-slot="progress-value"]').textContent,
    new Intl.NumberFormat("fr-CA", {
      style: "percent",
      maximumFractionDigits: 0,
    }).format(0.5),
  );
});

test("read-only Progress introduces no form inputs, keyboard stops or editing state", async () => {
  await mount(h("form", null, progress({ value: 30 })));
  assert.equal(host.querySelectorAll("input,button,[tabindex]").length, 0);
  assert.deepEqual([...new FormData(host.querySelector("form"))], []);
  assert.equal(
    host.querySelector('[role="progressbar"]').getAttribute("aria-disabled"),
    null,
  );
});

test("the actual Slider example connects Field naming, description and keyboard interaction", async () => {
  const { default: Preview } =
    await import("../../components/examples/slider.tsx");
  await mount(h(Preview));
  const input = ranges()[0];
  const label = host.querySelector('[data-slot="field-label"]');
  assert.equal(label.textContent, "Preview volume");
  assert.ok(input.getAttribute("aria-labelledby").includes(label.id));
  assert.ok(input.getAttribute("aria-describedby"));
  await settle(() => {
    input.focus();
    key(input, "ArrowRight");
  });
  assert.equal(document.activeElement === input, true);
  assert.equal(input.value, "61");
  assert.equal(
    host.querySelector('[data-slot="slider-value"]').textContent,
    "61%",
  );
});

test("the actual Progress preview and staged workflow update supplied readings", async () => {
  const { default: Export } =
    await import("../../components/examples/progress.tsx");
  await mount(h(Export));
  await settle(() => button("Advance export").click());
  assert.equal(
    host.querySelector('[role="progressbar"]').getAttribute("aria-valuenow"),
    "60",
  );
  await settle(() => button("Reset export").click());
  assert.equal(
    host.querySelector('[role="progressbar"]').getAttribute("aria-valuenow"),
    "0",
  );
  const { default: Workflow } =
    await import("../../components/examples/progress-workflow.tsx");
  await settle(() => root.render(h(Workflow)));
  for (let i = 0; i < 3; i++)
    await settle(() => button("Complete next stage").click());
  assert.ok(
    host.querySelector('[role="progressbar"]').hasAttribute("data-complete"),
  );
  assert.equal(button("Complete next stage").disabled, true);
  await settle(() => button("Restart export").click());
  assert.equal(
    host.querySelector('[role="progressbar"]').getAttribute("aria-valuenow"),
    "0",
  );
});

test("numeric primitives are independently registered, previewable and remain separate from the block catalog", async () => {
  const previewMap = await readFile("registry/component-previews.ts", "utf8");
  for (const slug of ["slider", "progress"]) {
    assert.ok(!blockCatalog.some((block) => block.slug === slug));
    const entry = componentCatalog.find((item) => item.slug === slug);
    assert.ok(entry);
    const policy = getComponentDocumentationPolicy(entry);
    assert.equal(policy.ownership, "foundation");
    assert.ok(policy.uiSdkUrl.endsWith(slug));
    assert.equal(getComponentPreviewSize(slug), "compact");
    assert.equal(
      entry.registry.files[0].target,
      `components/navui/${slug}.tsx`,
    );
    assert.deepEqual(entry.registry.registryDependencies, []);
    assert.ok(
      entry.registry.dependencies.includes("@ui-sdk/react@0.1.0-beta.17"),
    );
    const source = await readFile(entry.registry.files[0].source, "utf8");
    assert.ok(!source.includes("@/components/") && !source.includes("@/lib/"));
    for (const example of [{ source: entry.preview }, ...entry.examples]) {
      assert.ok(previewMap.includes(`"${example.source}":`));
      const { default: Preview } = await import(
        new URL(`../../${example.source}`, import.meta.url)
      );
      if (!root) await mount(h(Preview));
      else await settle(() => root.render(h(Preview)));
      assert.ok(host.textContent.length > 0);
    }
  }
});

test("Slider state is SDK-visible without changing the documentation execution policy", async () => {
  const agent = createAgent();
  await mount(slider({ defaultValue: 25 }));
  const find = () =>
    agent
      .snapshot()
      .find((entry) => !entry.offPage && entry.component === "slider");
  assert.ok(find());
  assert.equal(find().value, 25);
  await settle(() => key(ranges()[0], "ArrowRight"));
  assert.equal(find().value, 26);
});

test("SSR values and reduced-motion styling are portable and numeric contrast remains semantic", async () => {
  assert.match(renderToString(progress({ value: 40 })), /role="progressbar"/);
  assert.match(renderToString(slider({ defaultValue: 40 })), /type="range"/);
  for (const slug of ["progress"]) {
    const source = await readFile(`registry/components/${slug}.tsx`, "utf8");
    assert.ok(source.includes("motion-safe:transition-[width]"));
    assert.ok(source.includes("motion-safe:duration-180"));
    assert.ok(!source.includes("setInterval") && !source.includes("useEffect"));
  }
  const progressSource = await readFile(
    "registry/components/progress.tsx",
    "utf8",
  );
  assert.ok(
    progressSource.includes("motion-safe:data-indeterminate:animate-pulse"),
  );
  const sliderSource = await readFile("registry/components/slider.tsx", "utf8");
  assert.ok(sliderSource.includes("has-[:focus-visible]:ring-2"));
  assert.ok(sliderSource.includes("pointer-coarse:h-11"));
  assert.ok(!sliderSource.includes("before:-inset"));
  assert.ok(
    !sliderSource.includes("transition-[left") &&
      !sliderSource.includes("transition-[translate"),
  );
  const css = await readFile("app/globals.css", "utf8");
  for (const dark of [false, true]) {
    const tokens = themeTokens(css, dark);
    assert.ok(contrast(tokens, "primary", "muted") >= 3);
    assert.ok(contrast(tokens, "input", "background") >= 3);
  }
});

test("Meter is retired and absent from distributed files and documentation previews", async () => {
  assert.ok(retiredComponents.some((item) => item.slug === "meter"));
  assert.ok(!componentCatalog.some((item) => item.slug === "meter"));
  for (const path of ["registry.json", "public/r/registry.json"]) {
    const registry = JSON.parse(await readFile(path, "utf8"));
    assert.ok(!registry.items.some((item) => item.name === "meter"));
  }
  const previews = await readFile("registry/component-previews.ts", "utf8");
  assert.ok(!previews.includes("components/examples/meter"));
  for (const path of [
    "registry/components/meter.tsx",
    "public/r/meter.json",
    "components/examples/meter.tsx",
    "components/examples/meter-bounds.tsx",
    "components/examples/meter-format.tsx",
    "components/examples/meter-planner.tsx",
  ]) {
    await assert.rejects(access(path), { code: "ENOENT" });
  }
});
