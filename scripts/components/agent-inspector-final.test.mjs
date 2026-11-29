import assert from "node:assert/strict";
import { test, afterEach } from "node:test";
import { createElement as h, act, createRef } from "react";
import { createRoot } from "react-dom/client";
import { AgentViewJson } from "../../components/documentation/agent-view-json.tsx";
import {
  AgentViewEditor,
  useAgentViewActions,
} from "../../components/documentation/agent-view-actions.tsx";
import { AgentView } from "../../components/documentation/agent-view.tsx";
import { PREVIEW_AGENT_CHANNEL } from "../../components/documentation/preview-agent-protocol.ts";
let root, host;
async function settle(fn, ms = 30) {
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
async function eventually(predicate) {
  const deadline = Date.now() + 2500;
  while (!predicate() && Date.now() < deadline) await settle(undefined, 30);
  assert.ok(predicate(), "Expected inspector update");
}
function type(input, value) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(
    input,
    value,
  );
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

test("live JSON keeps one scroll/focus surface, coalesces rapid changes, rejects stale colors and preserves the existing dual themes", async () => {
  const source = JSON.stringify({ value: "Original", enabled: false }, null, 2);
  await mount(h(AgentViewJson, { source }));
  const surface = host.querySelector("[data-code-content]");
  const pre = surface.querySelector("pre"),
    code = pre.querySelector("code");
  assert.equal(host.querySelector("[data-code-frame]"), null);
  assert.equal(host.querySelector("button"), null);
  await settle(() => {
    surface.focus();
    surface.scrollTop = 24;
    surface.scrollLeft = 10;
    surface.dispatchEvent(new Event("scroll"));
  });
  for (let i = 0; i < 5; i++)
    await settle(
      () =>
        root.render(
          h(AgentViewJson, {
            source: JSON.stringify({ value: `Rapid ${i}` }, null, 2),
          }),
        ),
      20,
    );
  assert.ok(surface.textContent.includes("Rapid 4"));
  assert.ok(!surface.textContent.includes("Original"));
  assert.equal(surface.querySelectorAll(".line > span").length, 0);
  await eventually(() => !!surface.querySelector('[style*="--shiki-dark"]'));
  assert.ok(host.querySelector("[data-code-content]") === surface);
  assert.ok(surface.querySelector("pre") === pre);
  assert.ok(pre.querySelector("code") === code);
  assert.ok(document.activeElement === surface);
  assert.equal(surface.scrollTop, 24);
  assert.equal(surface.scrollLeft, 10);
  const next = JSON.stringify({ value: "Newest" }, null, 2);
  await settle(() => root.render(h(AgentViewJson, { source: next })));
  assert.equal(surface.textContent, next);
  assert.equal(surface.querySelectorAll(".line > span").length, 0);
  await eventually(() => !!surface.querySelector('[style*="--shiki-dark"]'));
  assert.equal(surface.textContent, next);
  const { highlightAgentJson } = await import(
    "../../components/documentation/highlight-agent-json.ts"
  );
  assert.equal(await highlightAgentJson(source, () => false), null);
});

test("large JSON uses complete readable plain text without highlighting", async () => {
  const source = JSON.stringify({ value: "A".repeat(60000) }, null, 2);
  await mount(h(AgentViewJson, { source }));
  await settle(undefined, 400);
  assert.equal(host.querySelector("[data-code-content]").textContent, source);
  assert.equal(host.querySelectorAll(".line > span").length, 0);
});

test("choice search ignores obsolete searches and pagination, and reports failed requests", async () => {
  const requests = [];
  const readChoices = (ref, query, from = 0) =>
    new Promise((resolve, reject) =>
      requests.push({ ref, query, from, resolve, reject }),
    );
  const entry = {
    ref: "choices",
    component: "combobox",
    label: "Projects",
    value: "latest",
    actions: ["setValue"],
    items: [],
    more: 60,
  };
  await mount(
    h(AgentViewEditor, {
      entry,
      actions: [],
      editor: "choices",
      execute: async () => {},
      readChoices,
      busy: false,
      live: true,
    }),
  );
  await eventually(() => requests.length === 1);
  await settle(() => type(host.querySelector("input"), "new"));
  await eventually(() => requests.length === 2);
  await settle(() =>
    requests[1].resolve({
      items: [{ value: "new", label: "New result" }],
      more: 2,
    }),
  );
  await settle(() =>
    requests[0].resolve({
      items: [{ value: "old", label: "Old result" }],
      more: 0,
    }),
  );
  assert.ok(host.textContent.includes("New result"));
  assert.ok(!host.textContent.includes("Old result"));
  await settle(() =>
    [...host.querySelectorAll("button")]
      .find((button) => button.textContent.includes("Load more"))
      .click(),
  );
  await eventually(() => requests.length === 3);
  assert.equal(requests[2].from, 1);
  await settle(() => type(host.querySelector("input"), "latest"));
  await eventually(() => requests.length === 4);
  await settle(() =>
    requests[3].resolve({
      items: [{ value: "latest", label: "Latest result" }],
      more: 0,
    }),
  );
  await settle(() =>
    requests[2].resolve({
      items: [{ value: "stale-page", label: "Stale page" }],
      more: 0,
    }),
  );
  assert.ok(host.textContent.includes("Latest result"));
  assert.ok(!host.textContent.includes("Stale page"));
  await settle(() => type(host.querySelector("input"), "failure"));
  await eventually(() => requests.length === 5);
  await settle(() => requests[4].reject(new Error("Network unavailable")));
  assert.match(host.textContent, /Choices could not be read/);
  assert.ok(!host.textContent.includes("Latest result"));
});

test("details span three columns, keep choices collapsed and distinguish SDK actions from local permissions", async () => {
  const frame = createRef();
  const tree = (inspect) =>
    h(
      "div",
      null,
      h("iframe", { ref: frame, title: "Preview" }),
      inspect &&
        h(AgentView, { iframeRef: frame, previewId: "components/test" }),
    );
  await mount(tree(false));
  const sent = [];
  frame.current.contentWindow.postMessage = (data) => sent.push(data);
  await settle(() => root.render(tree(true)));
  const identity = sent.find((message) => message.type === "connect");
  const snapshot = [
    {
      ref: "button-1",
      component: "button",
      label: "Preview action",
      actions: ["press"],
    },
    {
      ref: "combo-1",
      component: "combobox",
      label: "Projects",
      actions: ["setValue", "setQuery"],
      value: "Nuxt",
      query: "Nuxt",
      open: false,
      min: { nested: "A".repeat(240) },
      items: [{ value: "nuxt", label: "Nuxt" }],
      more: 60,
    },
  ];
  const event = new window.MessageEvent("message", {
    origin: location.origin,
    data: {
      ...identity,
      channel: PREVIEW_AGENT_CHANNEL,
      environmentId: "environment-test",
      type: "snapshot",
      sequence: 0,
      snapshot,
      capabilities: { "button-1": [], "combo-1": ["setValue"] },
    },
  });
  Object.defineProperty(event, "source", {
    value: frame.current.contentWindow,
  });
  await settle(() => window.dispatchEvent(event));
  await settle(() => host.querySelector('[aria-label="Agent View"]').click());
  const groups = host.querySelectorAll("tbody");
  assert.match(groups[0].textContent, /No exposed state/);
  const main = groups[1].querySelector("tr");
  assert.equal(
    main.querySelector("td dt code").classList.contains("bg-muted"),
    false,
  );
  assert.ok(main.querySelector("td dd code").classList.contains("bg-muted"));
  await settle(() =>
    [...main.querySelectorAll("button")]
      .find((button) => button.textContent === "Details")
      .click(),
  );
  const cell = groups[1].querySelector("td[colspan]");
  assert.equal(cell.colSpan, 3);
  assert.match(cell.textContent, /SDK-supported actions/);
  assert.match(cell.textContent, /Permitted demo actions/);
  assert.match(cell.textContent, /setQuery/);
  assert.ok(!main.textContent.includes("setQuery"));
  const choices = [...cell.querySelectorAll("button")].find((button) =>
    button.textContent.includes("Available choices"),
  );
  assert.equal(choices.getAttribute("aria-expanded"), "false");
  assert.equal(cell.querySelector("li"), null);
  assert.ok(!main.querySelector("td[colspan]"));
  await settle(() => choices.click());
  assert.equal(cell.querySelector("li code").textContent, "nuxt");
});

test("failed actions retain the editable draft and temporary permission changes do not replace it", async () => {
  const entry = {
    ref: "name",
    component: "input",
    label: "Project name",
    value: "Initial",
    actions: ["setValue"],
  };
  function Editor({ allowed }) {
    const execution = useAgentViewActions(entry, async () => {
      throw new Error("Unavailable");
    });
    return h(
      "div",
      null,
      h(AgentViewEditor, {
        entry,
        editor: "value",
        actions: allowed ? ["setValue"] : [],
        readChoices: async () => ({ items: [], more: 0 }),
        live: true,
        ...execution,
      }),
      h("p", { role: "status" }, execution.result?.message),
    );
  }
  await mount(h(Editor, { allowed: true }));
  await settle(() => type(host.querySelector("input"), "Unsaved project"));
  await settle(() =>
    host
      .querySelector("form")
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
  );
  assert.match(host.textContent, /could not complete/);
  assert.equal(host.querySelector("input").value, "Unsaved project");
  await settle(() => root.render(h(Editor, { allowed: false })));
  assert.ok(host.querySelector("input").disabled);
  await settle(() => root.render(h(Editor, { allowed: true })));
  assert.equal(host.querySelector("input").value, "Unsaved project");
  assert.ok(!host.querySelector('button[type="submit"]').disabled);
});
