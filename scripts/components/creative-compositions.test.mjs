import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { createAgent } from "@ui-sdk/react/agent";

import TrailExample from "../../components/examples/reasoning-trail.tsx";
import {
  componentCatalog,
  getComponentRelationships,
} from "../../registry/catalog.ts";
import { FormattingToolbar } from "../../registry/components/formatting-toolbar.tsx";
import { ReasoningTrail } from "../../registry/components/reasoning-trail.tsx";
import { SearchFilterBuilder } from "../../registry/components/search-filter-builder.tsx";

const agent = createAgent();
let root, host;
async function settle(fn) {
  await act(async () => {
    await fn?.();
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
}
async function agentAction(step) {
  let result;
  await settle(() => {
    agent.act({ steps: [step] }).then((value) => {
      result = value;
    });
  });
  const deadline = Date.now() + 2500;
  while (!result && Date.now() < deadline) await settle();
  assert.ok(result, "agent action timed out");
  return result;
}
async function mount(node) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await settle(() => root.render(node));
}
afterEach(async () => {
  if (root) await act(() => root.unmount());
  host?.remove();
  root = null;
});
function named(name) {
  return [...host.querySelectorAll("button")].find(
    (el) =>
      el.getAttribute("aria-label") === name || el.textContent.trim() === name,
  );
}
function key(el, value) {
  el.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: value,
      bubbles: true,
      cancelable: true,
    }),
  );
  el.dispatchEvent(new KeyboardEvent("keyup", { key: value, bubbles: true }));
}

test("formatting toolbar preserves one keyboard stop, pressed state, callbacks and cancellation", async () => {
  let marks, alignment;
  await mount(
    h(FormattingToolbar, {
      onMarksChange: (next, details) => {
        marks = next;
        if (next.includes("italic")) details.cancel();
      },
      onAlignmentChange: (next) => {
        alignment = next;
      },
    }),
  );
  const bold = named("Bold");
  await settle(() => bold.focus());
  await settle(() => key(bold, "ArrowRight"));
  assert.equal(document.activeElement, named("Italic"));
  assert.equal(named("Italic").getAttribute("aria-pressed"), "false");
  await settle(() => named("Italic").click());
  assert.ok(marks.includes("italic"));
  assert.equal(named("Italic").getAttribute("aria-pressed"), "false");
  await settle(() => bold.click());
  assert.equal(bold.getAttribute("aria-pressed"), "true");
  await settle(() => named("Align center").click());
  assert.deepEqual(alignment, ["center"]);
  assert.equal(named("Align center").getAttribute("aria-pressed"), "true");
  assert.equal(
    host.querySelectorAll('[data-slot="toggle"][tabindex="0"]').length,
    1,
  );
  const entries = agent
    .snapshot()
    .filter((entry) => !entry.offPage && entry.component !== "more");
  for (const entry of entries) assert.ok(entry.label, entry.component);
  assert.ok(entries.some((entry) => entry.label === "Text style"));
});

test("filter builder adds searchable conditions, prevents duplicates and recovers focus on removal", async () => {
  let values = [];
  function Controlled() {
    const [value, setValue] = useState([]);
    return h(SearchFilterBuilder, {
      fields: [{ value: "status", label: "Status", options: ["Open", "Done"] }],
      value,
      onValueChange: (next) => {
        values = next;
        setValue(next);
      },
    });
  }
  await mount(h(Controlled));
  await settle(() => named("Add filter").click());
  const snapshot = agent
    .snapshot()
    .filter((entry) => !entry.offPage && entry.component !== "more");
  for (const entry of snapshot) assert.ok(entry.label, entry.component);
  const combo = snapshot.find(
    (entry) => entry.label === "Filter value" && entry.component === "combobox",
  );
  assert.ok(combo);
  const result = await agentAction({
    ref: combo.ref,
    action: "setValue",
    args: ["Open"],
  });
  assert.equal(result.ok, true, result.error?.message);
  await settle(() => named("Add condition").click());
  assert.deepEqual(values, [{ field: "status", value: "Open" }]);
  assert.match(host.textContent, /Status is Open/);
  await settle(() => named("Add filter").click());
  const nextCombo = agent
    .snapshot()
    .find(
      (entry) =>
        !entry.offPage &&
        entry.label === "Filter value" &&
        entry.component === "combobox",
    );
  assert.equal(
    (
      await agentAction({
        ref: nextCombo.ref,
        action: "setValue",
        args: ["Open"],
      })
    ).ok,
    true,
  );
  assert.match(host.textContent, /already included/);
  assert.equal(named("Add condition").disabled, true);
  await settle(() => key(document.activeElement, "Escape"));
  await settle(() => named("Remove Status: Open").click());
  assert.deepEqual(values, []);
  assert.equal(document.activeElement, named("Add filter"));
  assert.match(host.textContent, /All results are included/);
});

test("reasoning trail discloses details and shows recoverable failure, completion and empty states", async () => {
  await mount(h(TrailExample));
  assert.match(host.textContent, /1 of 3 steps/);
  const trigger = [...host.querySelectorAll("button")].find((el) =>
    el.textContent.includes("Read the project brief"),
  );
  await settle(() => trigger.click());
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  assert.match(host.textContent, /supplied brief/);
  await settle(() => named("Simulate failure").click());
  assert.match(host.textContent, /Review needed/);
  await settle(() => named("Retry step").click());
  assert.match(host.textContent, /In progress/);
  await settle(() => named("Complete next step").click());
  await settle(() => named("Complete next step").click());
  assert.match(host.textContent, /Complete · 3 of 3/);
  assert.equal(
    host.querySelector('[role="progressbar"]').getAttribute("aria-valuenow"),
    "3",
  );
  await settle(() => named("Reset").click());
  assert.match(host.textContent, /0 of 3/);
  await settle(() => root.render(h(ReasoningTrail, { steps: [] })));
  assert.match(host.textContent, /No steps yet/);
});

test("built-with relationships connect real dependencies in both directions", () => {
  for (const slug of [
    "rich-text-editor",
    "search-filter-builder",
    "reasoning-trail",
  ]) {
    const item = componentCatalog.find((item) => item.slug === slug);
    const { foundations } = getComponentRelationships(item);
    assert.ok(foundations.length >= 2);
    for (const foundation of foundations) {
      assert.ok(
        item.registry.registryDependencies.includes(
          "@navui/" + foundation.slug,
        ),
      );
      assert.equal(
        getComponentRelationships(foundation).compositions.some(
          (candidate) => candidate.slug === slug,
        ),
        item.status === "published",
      );
    }
  }
});

test("disabled formatting and empty filter schema remain safe and discoverable", async () => {
  await mount(h(FormattingToolbar, { disabled: true }));
  await settle(() => named("Bold").click());
  assert.equal(named("Bold").getAttribute("aria-disabled"), "true");
  assert.equal(named("Bold").getAttribute("aria-pressed"), "false");
  await settle(() =>
    root.render(
      h(SearchFilterBuilder, {
        fields: [],
        value: [],
        onValueChange: () => assert.fail("empty schema changed"),
      }),
    ),
  );
  assert.equal(named("Add filter").disabled, true);
});

test("controlled formatting updates without supplying conflicting SDK defaults", async () => {
  const warnings = [];
  const warn = console.warn;
  console.warn = (...args) => warnings.push(args.join(" "));
  try {
    function Controlled() {
      const [marks, setMarks] = useState([]);
      const [alignment, setAlignment] = useState(["start"]);
      return h(FormattingToolbar, {
        marks,
        onMarksChange: setMarks,
        alignment,
        onAlignmentChange: setAlignment,
      });
    }
    await mount(h(Controlled));
    await settle(() => named("Bold").click());
    await settle(() => named("Align center").click());
    assert.equal(named("Bold").getAttribute("aria-pressed"), "true");
    assert.equal(named("Align center").getAttribute("aria-pressed"), "true");
    assert.equal(
      warnings.filter((message) => message.includes("defaultValue")).length,
      0,
    );
  } finally {
    console.warn = warn;
  }
});
