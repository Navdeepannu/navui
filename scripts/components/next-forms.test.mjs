import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { afterEach, test } from "node:test";

import { act, createRef, createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { createAgent } from "@ui-sdk/react/agent";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
} from "../../registry/components/combobox.tsx";
import {
  Field,
  FieldError,
  FieldLabel,
} from "../../registry/components/field.tsx";
import { Radio, RadioGroup } from "../../registry/components/radio-group.tsx";
import { Textarea } from "../../registry/components/textarea.tsx";

let root, host;
const agent = createAgent();
async function settle(fn) {
  await act(async () => {
    fn?.();
    await new Promise((resolve) => setTimeout(resolve, 20));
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
function key(el, key) {
  el.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
  );
}
function type(el, value) {
  const proto =
    el.tagName === "TEXTAREA"
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}
const choices = ["Alpha", "Blocked", "Gamma"];
function radios(props = {}) {
  return h(
    RadioGroup,
    { name: "frequency", "aria-label": "Frequency", ...props },
    choices.map((value) =>
      h(
        "label",
        { key: value },
        h(Radio, { value, disabled: value === "Blocked" }),
        value,
      ),
    ),
  );
}
function combo(props = {}, inputProps = {}) {
  return h(
    Combobox,
    {
      name: "project",
      items: choices.map((value) => ({
        value,
        label: value,
        disabled: value === "Blocked",
      })),
      ...props,
    },
    h(ComboboxLabel, null, "Project"),
    h(ComboboxInput, inputProps),
    h(
      ComboboxContent,
      null,
      h(ComboboxEmpty, null, "No projects found"),
      h(ComboboxList, null, (state) =>
        state.items
          .filter((entry) => typeof entry !== "string" && "value" in entry)
          .map((entry) =>
            h(
              ComboboxItem,
              { key: entry.value, ...entry },
              entry.label,
              h(ComboboxItemIndicator, { keepMounted: true }, "✓"),
            ),
          ),
      ),
    ),
  );
}
test("Textarea keeps native ref, render/state props, field validation, submission and reset", async () => {
  const ref = createRef();
  await mount(
    h(
      "form",
      null,
      h(
        Field,
        { name: "notes", invalid: true },
        h(FieldLabel, null, "Notes"),
        h(Textarea, {
          ref,
          defaultValue: "Original",
          required: true,
          render: h("textarea", { "data-custom": "" }),
          className: (s) => (s.filled ? "max-w-sm" : ""),
        }),
        h(FieldError, { match: true }, "Add detail"),
      ),
      h(Textarea, { name: "locked", disabled: true, defaultValue: "No" }),
      h(Textarea, {
        name: "reference",
        readOnly: true,
        defaultValue: "Reference",
      }),
    ),
  );
  const el = ref.current;
  assert.equal(el.tagName, "TEXTAREA");
  assert.ok(el.hasAttribute("data-custom"));
  assert.ok(el.classList.contains("max-w-sm"));
  assert.equal(el.getAttribute("aria-invalid"), "true");
  assert.equal(
    document.getElementById(el.getAttribute("aria-labelledby")).textContent,
    "Notes",
  );
  assert.match(el.getAttribute("aria-describedby"), /./);
  await settle(() => type(el, "Edited\nnotes"));
  const form = host.querySelector("form"),
    data = new FormData(form);
  assert.equal(data.get("notes"), "Edited\nnotes");
  assert.equal(data.has("locked"), false);
  assert.equal(data.get("reference"), "Reference");
  await settle(() => form.reset());
  assert.equal(el.value, "Original");
});
test("Textarea controlled values, cancellation, required validity and submit shortcut", async () => {
  let submits = 0;
  function View() {
    const [value, setValue] = useState("");
    return h(
      "form",
      {
        onReset: () => setValue(""),
        onSubmit: (e) => {
          e.preventDefault();
          submits++;
        },
      },
      h(Textarea, {
        name: "note",
        "aria-label": "Note",
        value,
        required: true,
        submitShortcut: "enter",
        onValueChange: (v, d) =>
          v.includes("blocked") ? d.cancel() : setValue(v),
      }),
      h("button", { type: "submit" }, "Save"),
    );
  }
  await mount(h(View));
  const el = host.querySelector("textarea");
  assert.equal(el.checkValidity(), false);
  await settle(() => type(el, "Hello"));
  assert.equal(el.value, "Hello");
  await settle(() => type(el, "blocked"));
  assert.equal(el.value, "Hello");
  await settle(() => key(el, "Enter"));
  assert.equal(submits, 1);
  await settle(() => host.querySelector("form").reset());
  assert.equal(el.value, "");
});
test("Radio Group arrows skip disabled items, maintain one tab stop, submit and reset", async () => {
  const ref = createRef();
  await mount(h("form", null, radios({ defaultValue: "Alpha", ref })));
  const rs = host.querySelectorAll('[role="radio"]');
  assert.equal(ref.current.getAttribute("role"), "radiogroup");
  await settle(() => {
    rs[0].focus();
    key(rs[0], "ArrowDown");
  });
  assert.equal(rs[2].getAttribute("aria-checked"), "true");
  assert.equal(document.activeElement, rs[2]);
  assert.equal(
    [...rs].filter(
      (el) =>
        el.tabIndex === 0 &&
        !el.disabled &&
        el.getAttribute("aria-disabled") !== "true",
    ).length,
    1,
  );
  assert.equal(
    new FormData(host.querySelector("form")).get("frequency"),
    "Gamma",
  );
  await settle(() => key(rs[2], "ArrowUp"));
  assert.equal(rs[0].getAttribute("aria-checked"), "true");
  await settle(() => rs[2].click());
  await settle(() => host.querySelector("form").reset());
  assert.equal(rs[0].getAttribute("aria-checked"), "true");
});
test("Radio Group controlled, canceled, read-only, disabled and required states", async () => {
  let cancel = true;
  function View() {
    const [value, setValue] = useState("Alpha");
    return h(
      "form",
      { onReset: () => setValue("Alpha") },
      radios({
        value,
        onValueChange: (v, d) => (cancel ? d.cancel() : setValue(v)),
      }),
      radios({ name: "disabled", disabled: true, defaultValue: "Alpha" }),
      radios({ name: "readonly", readOnly: true, defaultValue: "Alpha" }),
      radios({ name: "required", required: true }),
    );
  }
  await mount(h(View));
  const rs = host.querySelectorAll('[role="radio"]');
  await settle(() => rs[2].click());
  assert.equal(rs[0].getAttribute("aria-checked"), "true");
  cancel = false;
  await settle(() => rs[2].click());
  assert.equal(rs[2].getAttribute("aria-checked"), "true");
  await settle(() => rs[8].click());
  assert.equal(rs[6].getAttribute("aria-checked"), "true");
  const data = new FormData(host.querySelector("form"));
  assert.equal(data.has("disabled"), false);
  assert.equal(data.get("readonly"), "Alpha");
  await settle(() =>
    assert.equal(host.querySelector("form").checkValidity(), false),
  );
});
test("Combobox keyboard selection, empty results, disabled skipping, form value and reset", async () => {
  const ref = createRef();
  await mount(
    h(
      "form",
      null,
      combo(
        { defaultValue: "Alpha" },
        {
          ref,
          render: h("input", { "data-custom": "" }),
          className: (s) => (s.open ? "max-w-sm" : ""),
        },
      ),
    ),
  );
  const el = ref.current;
  assert.ok(el.hasAttribute("data-custom"));
  assert.equal(el.value, "Alpha");
  await settle(() => {
    el.focus();
    key(el, "ArrowDown");
  });
  assert.equal(el.getAttribute("aria-expanded"), "true");
  assert.ok(el.classList.contains("max-w-sm"));
  assert.equal(
    host.querySelector('[data-slot="combobox-empty"]').textContent,
    "",
  );
  await settle(() => key(el, "ArrowDown"));
  await settle(() => key(el, "Enter"));
  assert.equal(el.value, "Gamma");
  assert.equal(
    new FormData(host.querySelector("form")).get("project"),
    "Gamma",
  );
  await settle(() => type(el, "No match"));
  assert.ok(host.textContent.includes("No projects found"));
  assert.equal(
    host.querySelector('[data-slot="combobox-empty"]').textContent,
    "No projects found",
  );
  assert.equal(
    [...host.querySelectorAll('[role="option"]')].filter(
      (el) =>
        !el.closest("[hidden]") && getComputedStyle(el).display !== "none",
    ).length,
    0,
  );
  await settle(() => key(el, "Escape"));
  assert.equal(el.value, "Gamma");
  await settle(() => key(el, "ArrowDown"));
  assert.equal(
    host.querySelector('[data-slot="combobox-empty"]').textContent,
    "",
  );
  await settle(() => key(el, "Escape"));
  await settle(() => host.querySelector("form").reset());
  assert.equal(el.value, "Alpha");
});
test("Combobox controlled multiple values, cancellation and native multi submission", async () => {
  let cancel = true;
  function View() {
    const [value, setValue] = useState(["Alpha"]);
    return h(
      "form",
      { onReset: () => setValue(["Alpha"]) },
      combo({
        multiple: true,
        value,
        onValueChange: (v, d) => (cancel ? d.cancel() : setValue(v)),
      }),
    );
  }
  await mount(h(View));
  const el = host.querySelector('[role="combobox"]');
  await settle(() => {
    el.focus();
    key(el, "ArrowDown");
  });
  await settle(() => host.querySelectorAll('[role="option"]')[2].click());
  assert.deepEqual(new FormData(host.querySelector("form")).getAll("project"), [
    "Alpha",
  ]);
  cancel = false;
  await settle(() => host.querySelectorAll('[role="option"]')[2].click());
  assert.deepEqual(new FormData(host.querySelector("form")).getAll("project"), [
    "Alpha",
    "Gamma",
  ]);
  await settle(() => host.querySelector("form").reset());
  assert.deepEqual(new FormData(host.querySelector("form")).getAll("project"), [
    "Alpha",
  ]);
});
test("Combobox invalid, disabled, read-only and required behavior", async () => {
  await mount(
    h(
      "form",
      null,
      h(
        Field,
        { invalid: true },
        h(FieldLabel, null, "Project"),
        combo({ required: true }),
        h(FieldError, { match: true }, "Choose a project"),
      ),
      combo({ name: "disabled", disabled: true, defaultValue: "Alpha" }),
      combo({ name: "readonly", readOnly: true, defaultValue: "Alpha" }),
    ),
  );
  const els = host.querySelectorAll('[role="combobox"]');
  assert.equal(els[0].getAttribute("aria-invalid"), "true");
  assert.equal(els[1].disabled, true);
  assert.equal(els[2].readOnly, true);
  await settle(() =>
    assert.equal(host.querySelector("form").checkValidity(), false),
  );
  await settle(() => key(els[2], "ArrowDown"));
  assert.equal(els[2].getAttribute("aria-expanded"), "false");
  const data = new FormData(host.querySelector("form"));
  assert.equal(data.has("disabled"), false);
  assert.equal(data.get("readonly"), "Alpha");
});
test("Agent discovers new controls and executes their real supported actions", async () => {
  await mount(
    h(
      "div",
      null,
      h(Textarea, { "aria-label": "Notes", defaultValue: "Original" }),
      radios({ defaultValue: "Alpha" }),
      combo(),
    ),
  );
  let snapshot = agent.snapshot().filter((e) => !e.offPage);
  for (const label of ["Notes", "Frequency", "Project"])
    assert.ok(
      snapshot.some((e) => e.label === label),
      label,
    );
  const radio = snapshot.find((e) => e.label === "Frequency");
  assert.ok(radio.items.some((e) => e.value === "Gamma"));
  await act(async () => {
    const result = await agent.act({
      steps: [
        { ref: "Notes", action: "setValue", args: ["Updated"] },
        { ref: radio.ref, action: "setValue", args: ["Gamma"] },
        { ref: "Project", action: "setValue", args: ["Alpha"] },
      ],
    });
    assert.equal(result.ok, true, JSON.stringify(result.error));
  });
  assert.equal(host.querySelector("textarea").value, "Updated");
  assert.equal(host.querySelector('[role="combobox"]').value, "Alpha");
  assert.equal(
    host.querySelector('[role="radio"][aria-checked="true"]').textContent,
    "",
  );
});
test("new control motion is gated by the reduced-motion preference", async () => {
  for (const name of ["textarea", "radio-group", "combobox"]) {
    const source = await readFile(
      new URL(`../../registry/components/${name}.tsx`, import.meta.url),
      "utf8",
    );
    assert.ok(source.includes("motion-safe:transition"));
    for (const token of source
      .split(/\s+/)
      .filter((t) => t.includes("transition-")))
      assert.ok(token.replaceAll('"', "").startsWith("motion-safe:"), token);
  }
});

test("Radio Group inherits Field invalid state and an associated error", async () => {
  await mount(
    h(
      Field,
      { invalid: true },
      h(FieldLabel, null, "Delivery"),
      radios(),
      h(FieldError, { match: true }, "Choose a delivery schedule"),
    ),
  );
  const group = host.querySelector('[role="radiogroup"]');
  assert.equal(group.getAttribute("aria-invalid"), "true");
  assert.match(group.getAttribute("aria-describedby"), /./);
  assert.ok(group.hasAttribute("data-invalid"));
  assert.ok(group.classList.contains("group/radio-group"));
  assert.ok(
    host
      .querySelector('[role="radio"]')
      .className.includes("group-data-invalid/radio-group:border-destructive"),
  );
});
