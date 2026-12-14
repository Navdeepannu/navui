import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { afterEach, test } from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { createAgent } from "@ui-sdk/react/agent";

import {
  getComponentPreviewSize,
  previewMinimumHeights,
} from "../../components/documentation/preview-size.ts";
import { Button } from "../../registry/components/button.tsx";
import { Input } from "../../registry/components/input.tsx";
import Settings from "../testing/fixtures/foundation-settings.tsx";
import { contrast, themeTokens } from "../testing/foundation-contrast.mjs";

let root, host;
async function settle(fn, ms = 25) {
  await act(async () => {
    fn?.();
    await new Promise((resolve) => setTimeout(resolve, ms));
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
  root = null;
});
function type(input, value) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(
    input,
    value,
  );
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
async function eventually(predicate) {
  const deadline = Date.now() + 2000;
  while (!predicate() && Date.now() < deadline) await settle();
  assert.ok(predicate());
}
function button(name) {
  return [...host.querySelectorAll("button")].find(
    (element) => element.textContent === name,
  );
}

test("input edges and focus colors meet 3:1 while supporting text meets 4.5:1 in both token themes", async () => {
  const css = await readFile("app/globals.css", "utf8");
  assert.equal(
    contrast(
      { foreground: "oklch(1 0 0)", background: "oklch(0 0 0)" },
      "foreground",
      "background",
    ),
    21,
  );
  assert.ok(
    Math.abs(
      contrast(
        { foreground: "oklch(1 0 0 / 50%)", background: "oklch(0 0 0)" },
        "foreground",
        "background",
      ) - 5.2808,
    ) < 0.001,
  );
  for (const dark of [false, true]) {
    const tokens = themeTokens(css, dark);
    for (const surface of ["background", "card", "popover", "muted"]) {
      for (const edge of ["input", "ring", "destructive"])
        assert.ok(
          contrast(tokens, edge, surface) >= 3,
          `${dark ? "dark" : "light"} ${edge}/${surface}`,
        );
      assert.ok(
        contrast(tokens, "muted-foreground", surface) >= 4.5,
        `${dark ? "dark" : "light"} supporting text/${surface}`,
      );
    }
    assert.ok(
      contrast(tokens, "input", "background") >
        contrast(tokens, "border", "background"),
    );
  }
});

test("Button and Input preserve the 24/28/32/40 sizing contract and a single canonical focus treatment", async () => {
  await mount(
    h(
      "div",
      null,
      ...["xs", "sm", "default", "lg"].map((size) =>
        h(
          "div",
          { key: size },
          h(Button, { size }, size),
          h(Input, { controlSize: size, "aria-label": size }),
        ),
      ),
    ),
  );
  const heights = ["6", "7", "8", "10"];
  [...host.querySelectorAll("input")].forEach((input, index) => {
    assert.ok(input.classList.contains(`h-${heights[index]}`));
    assert.ok(input.classList.contains("focus-visible:ring-2"));
    assert.ok(input.classList.contains("focus-visible:ring-offset-2"));
    assert.ok(input.classList.contains("text-base"));
    assert.ok(input.classList.contains("sm:pointer-fine:text-[13px]"));
    assert.ok(!input.className.includes("ring-3"));
  });
  [...host.querySelectorAll("button")].forEach((control, index) => {
    assert.ok(control.classList.contains(`min-h-${heights[index]}`));
    assert.ok(control.classList.contains("leading-5"));
    assert.ok(control.classList.contains("focus-visible:ring-2"));
    assert.ok(control.className.includes("not-data-disabled:hover:"));
  });
  assert.ok(host.querySelector("button").classList.contains("py-0"));
});

test("composed settings validate, submit actual SDK values, expose pending state, and reset controlled chips", async () => {
  let submitted, complete;
  const agent = createAgent();
  await mount(
    h(Settings, {
      onSave: (values) => {
        submitted = values;
        return new Promise((resolve) => {
          complete = resolve;
        });
      },
    }),
  );
  const form = host.querySelector("form");
  await settle(() => assert.equal(form.checkValidity(), false));
  await settle(() =>
    type(host.querySelector('input[name="slug"]'), "navui-foundation"),
  );
  await settle(() => assert.equal(form.checkValidity(), true));
  const find = (component, label) =>
    agent
      .snapshot()
      .find(
        (entry) =>
          !entry.offPage &&
          entry.component === component &&
          entry.label === label,
      );
  async function change(ref, value) {
    let result;
    await settle(() => {
      void agent
        .act({ steps: [{ ref, action: "setValue", args: [value] }] })
        .then((value) => {
          result = value;
        });
    });
    await eventually(() => !!result);
    assert.ok(result.ok, JSON.stringify(result.error));
  }
  await change(find("select", "Access").ref, "Workspace");
  await change(find("combobox", "Project labels").ref, [
    "Design",
    "Engineering",
  ]);
  await settle(() => button("Save changes").click());
  await eventually(() => !!complete);
  assert.equal(submitted.get("project"), "NavUI Foundation");
  assert.equal(submitted.get("access"), "Workspace");
  assert.deepEqual(submitted.getAll("labels"), ["Design", "Engineering"]);
  assert.equal(submitted.get("density"), "Comfortable");
  assert.equal(submitted.get("backups"), "on");
  assert.equal(submitted.get("organization"), null);
  assert.ok(button("Saving settings…").hasAttribute("data-pending"));
  await settle(() => complete());
  await eventually(() => !!button("Save changes"));
  assert.match(host.textContent, /Settings saved/);
  await settle(() => button("Discard changes").click());
  assert.equal(host.querySelector('input[name="slug"]').value, "not valid");
  assert.ok(!host.querySelector('[aria-label="Remove Engineering"]'));
});

test("composition overlay triggers preserve form behavior, focus return and isolated actions", async () => {
  let saves = 0;
  await mount(
    h(Settings, {
      onSave: async () => {
        saves++;
      },
    }),
  );
  await settle(() => button("Project actions").click());
  assert.ok(host.querySelector('[role="menu"]'));
  const duplicate = [...host.querySelectorAll('[role="menuitem"]')].find(
    (element) => element.textContent === "Duplicate project",
  );
  await settle(() => duplicate.click());
  assert.match(host.textContent, /Selected: duplicate/);
  await settle(() => button("Display preferences").click());
  assert.ok(
    [...host.querySelectorAll('[role="dialog"]')].some((element) =>
      element.textContent.includes("Project icons"),
    ),
  );
  await settle(() =>
    host
      .querySelector('[data-slot="popover-content"]')
      .dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      ),
  );
  await settle(() => {
    button("Review settings").focus();
    button("Review settings").click();
  });
  await settle(() => button("Done reviewing").click());
  await eventually(() => document.activeElement === button("Review settings"));
  assert.equal(saves, 0);
});

test("preview minima distinguish controls, forms and overlays while TOC constraints stay documentation-only", async () => {
  assert.equal(previewMinimumHeights[getComponentPreviewSize("input")], 280);
  assert.equal(previewMinimumHeights[getComponentPreviewSize("tabs")], 320);
  assert.equal(previewMinimumHeights[getComponentPreviewSize("popover")], 480);
  const outline = await readFile("components/library/on-the-page.tsx", "utf8");
  assert.ok(outline.includes("[&_nav>div[id]]:min-w-0"));
  assert.ok(outline.includes("[&_nav>div[id]]:max-w-full"));
  assert.ok(outline.includes("[&_a]:wrap-anywhere"));
  const rail = await readFile("registry/components/rail-nav.tsx", "utf8");
  assert.ok(!rail.includes("[data-toc]"));
  for (const name of ["menu", "tooltip"])
    assert.ok(
      !(await readFile(`registry/components/${name}.tsx`, "utf8")).includes(
        "text-[11px]",
      ),
    );
});
