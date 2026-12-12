import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createRef, createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";

import { BlockShowcaseTabs } from "../../components/blocks/block-showcase-tabs.tsx";
import { AgentView } from "../../components/documentation/agent-view.tsx";
import { createPreviewAgentEnvironment } from "../../components/documentation/preview-agent-bridge.tsx";
import {
  isPreviewAgentRequest,
  PREVIEW_AGENT_CHANNEL,
} from "../../components/documentation/preview-agent-protocol.ts";
import { Button } from "../../registry/components/button.tsx";
import { Checkbox } from "../../registry/components/checkbox.tsx";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxList,
} from "../../registry/components/combobox.tsx";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "../../registry/components/dialog.tsx";
import { Input } from "../../registry/components/input.tsx";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "../../registry/components/menu.tsx";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "../../registry/components/popover.tsx";
import { Switch } from "../../registry/components/switch.tsx";
import { Textarea } from "../../registry/components/textarea.tsx";

let host, root, cleanup;
async function settle(fn, ms = 45) {
  await act(async () => {
    fn?.();
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}
async function eventually(predicate) {
  const deadline = Date.now() + 2500;
  while (!predicate() && Date.now() < deadline) await settle(undefined, 30);
  assert.ok(predicate(), "Expected asynchronous SDK state to settle");
}
async function mount(node) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await settle(() => root.render(node));
}
afterEach(async () => {
  cleanup?.();
  cleanup = undefined;
  if (root) await act(() => root.unmount());
  host?.remove();
  root = null;
});
// Node's global MessageEvent rejects a jsdom iframe Window; use the DOM event class.
function messageEvent(init) {
  const event = new window.MessageEvent("message", {
    origin: init.origin,
    data: init.data,
  });
  Object.defineProperty(event, "source", { value: init.source });
  return event;
}
function type(element, value) {
  const proto =
    element.tagName === "TEXTAREA"
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(element, value);
  element.dispatchEvent(new Event("input", { bubbles: true }));
}
const previewId = "components/fixture";
const identity = {
  channel: PREVIEW_AGENT_CHANNEL,
  previewId,
  sessionId: "session-1",
};
function fixture() {
  const replies = [];
  const listeners = new Map();
  const parent = {
    postMessage: (data, origin) => replies.push({ data, origin }),
  };
  const fakeWindow = {
    parent,
    document,
    location: { origin: window.location.origin },
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: (name) => listeners.delete(name),
  };
  const environment = createPreviewAgentEnvironment(fakeWindow);
  cleanup = environment.attach(
    previewId,
    host.querySelector("[data-navui-agent-demo]"),
  );
  const receive = (data, extra = {}) =>
    listeners.get("message")?.({
      origin: window.location.origin,
      source: parent,
      data: { ...identity, ...data },
      ...extra,
    });
  const latest = () =>
    replies.filter((reply) => reply.data.type === "snapshot").at(-1)?.data;
  return { replies, receive, latest, environment, fakeWindow };
}

test("bridge isolates the mounted demo and preserves SDK hidden, secret and confirmation metadata", async () => {
  await mount(
    h(
      "div",
      null,
      h(Input, { "aria-label": "Shell", defaultValue: "Not part of demo" }),
      h(
        "div",
        { "data-navui-agent-demo": "" },
        h(Textarea, { "aria-label": "Visible", defaultValue: "Live" }),
        h(Input, { "aria-label": "Empty password", type: "password" }),
        h(Input, { "aria-label": "Empty card", autoComplete: "cc-number" }),
        h(
          "div",
          { "data-agent-secret": "" },
          h(Input, { "aria-label": "Secret", defaultValue: "PRIVATE" }),
        ),
        h(
          "div",
          { "data-agent-hidden": "" },
          h(Input, { "aria-label": "Hidden", defaultValue: "HIDDEN" }),
        ),
        h(
          Button,
          {
            "data-agent-confirm": "Delete record",
            "data-navui-agent-press": "safe",
          },
          "Remove",
        ),
        h(Button, null, "Unsafe"),
      ),
    ),
  );
  const f = fixture();
  f.receive({ type: "connect" }, { origin: "https://attacker.test" });
  f.receive({ type: "connect" }, { source: {} });
  f.receive({ type: "connect", previewId: "components/other" });
  f.receive({ type: "connect", channel: "wrong" });
  assert.equal(f.latest(), undefined);
  f.receive({ type: "connect" });
  const data = f.latest();
  assert.ok(data.snapshot.some((entry) => entry.label === "Visible"));
  assert.ok(
    !data.snapshot.some((entry) => ["Hidden", "Shell"].includes(entry.label)),
  );
  assert.equal(
    data.snapshot.find((entry) => entry.label === "Secret").value,
    "[redacted]",
  );
  assert.ok(!JSON.stringify(data).includes("PRIVATE"));
  for (const label of [
    "Secret",
    "Remove",
    "Unsafe",
    "Empty password",
    "Empty card",
  ])
    assert.deepEqual(
      data.capabilities[
        data.snapshot.find((entry) => entry.label === label).ref
      ],
      [],
    );
  assert.equal(
    data.snapshot.find((entry) => entry.label === "Remove").confirm,
    "Delete record",
  );
  const ref = data.snapshot.find((entry) => entry.label === "Remove").ref;
  f.receive({
    type: "action",
    requestId: "denied",
    ref,
    command: { action: "press" },
  });
  assert.match(f.replies.at(-1).data.message, /unavailable|confirmation/);
});

test("live subscription catches pending/completion, controlled values, mounting and cleans up replacement sessions", async () => {
  let release, changeOwner;
  function Demo() {
    const [value, setValue] = useState("Original");
    changeOwner = setValue;
    return h(
      "div",
      { "data-navui-agent-demo": "" },
      h(Input, { "aria-label": "Owned", value, onValueChange: setValue }),
      h(
        Button,
        {
          "data-navui-agent-press": "safe",
          onClick: () =>
            new Promise((resolve) => {
              release = resolve;
            }),
        },
        "Save",
      ),
      value !== "Original" &&
        h(Checkbox, { "aria-label": "New checkbox", defaultChecked: true }),
    );
  }
  await mount(h(Demo));
  const f = fixture();
  f.receive({ type: "connect" });
  const button = f
    .latest()
    .snapshot.find((entry) => entry.component === "button");
  await settle(() =>
    f.receive({
      type: "action",
      requestId: "press-1",
      ref: button.ref,
      command: { action: "press" },
    }),
  );
  await eventually(
    () =>
      f.latest().snapshot.find((entry) => entry.ref === button.ref)?.pending ===
      true,
  );
  assert.deepEqual(f.latest().capabilities[button.ref], []);
  await settle(() => release());
  await eventually(
    () =>
      !f.latest().snapshot.find((entry) => entry.ref === button.ref)?.pending &&
      f.replies.some((reply) => reply.data.type === "action-result"),
  );
  assert.ok(
    f.replies.some(
      (reply) => reply.data.type === "action-result" && reply.data.ok,
    ),
  );
  await settle(() => changeOwner("Accepted"));
  await eventually(
    () =>
      f.latest().snapshot.find((entry) => entry.label === "Owned").value ===
      "Accepted",
  );
  assert.ok(
    f.latest().snapshot.some((entry) => entry.label === "New checkbox"),
  );
  await settle(() => changeOwner("Original"));
  await eventually(
    () => !f.latest().snapshot.some((entry) => entry.label === "New checkbox"),
  );
  f.receive({ type: "connect", sessionId: "session-2" });
  const count = f.replies.length;
  await settle(() =>
    type(host.querySelector("input:not([type=hidden])"), "Second"),
  );
  await eventually(
    () =>
      f.latest().snapshot.find((entry) => entry.label === "Owned").value ===
      "Second",
  );
  const updates = f.replies
    .slice(count)
    .filter((reply) => reply.data.type === "snapshot");
  assert.ok(updates.length > 0);
  assert.equal(
    new Set(updates.map((update) => JSON.stringify(update.data.snapshot))).size,
    updates.length,
  );
  assert.equal(updates[0].data.sessionId, "session-2");
  f.receive({ type: "disconnect", sessionId: "session-2" });
  const stopped = f.replies.length;
  await settle(() => changeOwner("Stopped"));
  assert.equal(f.replies.length, stopped);
});

test("typed actions respect cancellation, checked state and real SDK choice queries", async () => {
  const items = Array.from({ length: 61 }, (_, i) => `Project ${i}`);
  await mount(
    h(
      "div",
      { "data-navui-agent-demo": "" },
      h(Input, {
        "aria-label": "Locked",
        defaultValue: "Original",
        onValueChange: (_, details) => details.cancel(),
      }),
      h(Switch, { "aria-label": "Backups" }),
      h(Checkbox, { "aria-label": "Alerts", disabled: true }),
      h(
        Combobox,
        { items, name: "project" },
        h(ComboboxInput, { "aria-label": "Project" }),
        h(ComboboxContent, null, h(ComboboxList)),
      ),
    ),
  );
  const f = fixture();
  f.receive({ type: "connect" });
  const entry = (label) =>
    f.latest().snapshot.find((entry) => entry.label === label);
  await settle(() =>
    f.receive({
      type: "action",
      requestId: "checked",
      ref: entry("Backups").ref,
      command: { action: "setChecked", value: true },
    }),
  );
  await eventually(
    () =>
      entry("Backups").checked === true &&
      f.replies.some(
        (reply) =>
          reply.data.type === "action-result" &&
          reply.data.requestId === "checked",
      ),
  );
  assert.equal(entry("Backups").checked, true);
  f.receive({
    type: "action",
    requestId: "disabled",
    ref: entry("Alerts").ref,
    command: { action: "setChecked", value: true },
  });
  assert.equal(f.replies.at(-1).data.ok, false);
  await settle(() =>
    f.receive({
      type: "choices",
      requestId: "choices-1",
      ref: entry("Project").ref,
      text: "",
      from: 0,
    }),
  );
  const choices = f.replies.find(
    (reply) => reply.data.requestId === "choices-1",
  ).data;
  assert.equal(choices.items.length, 50);
  assert.equal(choices.more, 11);
  await settle(() =>
    f.receive({
      type: "action",
      requestId: "choose",
      ref: entry("Project").ref,
      command: { action: "setValue", value: choices.items[2].value },
    }),
  );
  await eventually(
    () =>
      entry("Project").value === choices.items[2].value &&
      f.replies.some(
        (reply) =>
          reply.data.type === "action-result" &&
          reply.data.requestId === "choose",
      ),
  );
  await settle(() =>
    f.receive({
      type: "action",
      requestId: "clear",
      ref: entry("Project").ref,
      command: { action: "clear" },
    }),
  );
  await eventually(
    () =>
      entry("Project").value === null &&
      f.replies.some(
        (reply) =>
          reply.data.type === "action-result" &&
          reply.data.requestId === "clear",
      ),
  );
  await settle(() =>
    f.receive({
      type: "action",
      requestId: "cancel",
      ref: entry("Locked").ref,
      command: { action: "setValue", value: "Blocked" },
    }),
  );
  await eventually(() =>
    f.replies.some(
      (reply) =>
        reply.data.type === "action-result" &&
        reply.data.requestId === "cancel",
    ),
  );
  assert.equal(entry("Locked").value, "Original");
  const cancelled = f.replies.find(
    (reply) =>
      reply.data.type === "action-result" && reply.data.requestId === "cancel",
  );
  assert.ok(cancelled);
  assert.equal(cancelled.data.ok, false);
});

test("live snapshots follow asynchronous Switch values and Dialog/Popover open/close", async () => {
  let finish;
  function Demo() {
    const [checked, setChecked] = useState(false);
    return h(
      "div",
      { "data-navui-agent-demo": "" },
      h(Switch, {
        "aria-label": "Async backups",
        checked,
        onCheckedChange: (next, details) => {
          details.cancel();
          finish = () => setChecked(next);
        },
      }),
      h(
        Dialog,
        null,
        h(DialogTrigger, { render: h(Button, null, "Edit settings") }),
        h(
          DialogContent,
          { keepMounted: true },
          h(DialogTitle, null, "Settings"),
        ),
      ),
      h(
        Popover,
        null,
        h(PopoverTrigger, { render: h(Button, null, "Display") }),
        h(
          PopoverContent,
          { keepMounted: true },
          h(PopoverTitle, null, "Display settings"),
        ),
      ),
    );
  }
  await mount(h(Demo));
  const f = fixture();
  f.receive({ type: "connect" });
  async function setOpen(ref, value, requestId) {
    await settle(() =>
      f.receive({
        type: "action",
        requestId,
        ref,
        command: { action: "setOpen", value },
      }),
    );
    await eventually(() =>
      f.replies.some((reply) => reply.data.requestId === requestId),
    );
    const result = f.replies.find(
      (reply) => reply.data.requestId === requestId,
    ).data;
    assert.ok(result.ok, result.message);
  }
  let sw = f.latest().snapshot.find((entry) => entry.component === "switch");
  await settle(() => host.querySelector('[role="switch"]').click());
  assert.equal(
    f.latest().snapshot.find((entry) => entry.ref === sw.ref).checked,
    false,
  );
  await settle(() => finish());
  await eventually(
    () =>
      f.latest().snapshot.find((entry) => entry.ref === sw.ref).checked ===
      true,
  );
  const dialog = f
    .latest()
    .snapshot.find((entry) => entry.component === "dialog");
  assert.ok(dialog);
  await setOpen(dialog.ref, true, "open-dialog");
  await eventually(
    () =>
      f.latest().snapshot.find((entry) => entry.ref === dialog.ref).open ===
      true,
  );
  await setOpen(dialog.ref, false, "close-dialog");
  await eventually(
    () =>
      f.latest().snapshot.find((entry) => entry.ref === dialog.ref).open ===
      false,
  );
  const popover = f
    .latest()
    .snapshot.find((entry) => entry.component === "popover");
  assert.ok(popover);
  await setOpen(popover.ref, true, "open-popover");
  await eventually(
    () =>
      f.latest().snapshot.find((entry) => entry.ref === popover.ref).open ===
      true,
  );
  await setOpen(popover.ref, false, "close-popover");
  await eventually(
    () =>
      f.latest().snapshot.find((entry) => entry.ref === popover.ref).open ===
      false,
  );
});

test("inspector uses Components by default, validates updates, highlights changes and copies the original JSON", async () => {
  const iframeRef = createRef();
  await mount(
    h("div", null, h("iframe", { ref: iframeRef, title: "Live preview" })),
  );
  const sent = [];
  iframeRef.current.contentWindow.postMessage = (data, origin) =>
    sent.push({ data, origin });
  await settle(() =>
    root.render(
      h(
        "div",
        null,
        h("iframe", { ref: iframeRef, title: "Live preview" }),
        h(AgentView, { iframeRef, previewId }),
      ),
    ),
  );
  const disclosure = host.querySelector('button[aria-label="Agent View"]');
  assert.equal(disclosure.getAttribute("aria-expanded"), "false");
  await settle(() => disclosure.click());
  const current = sent.find((message) => message.data.type === "connect").data;
  assert.ok(isPreviewAgentRequest(current));
  const envelope = {
    ...current,
    environmentId: "environment-1",
    type: "snapshot",
    sequence: 0,
    snapshot: [
      {
        ref: "c1",
        component: "textarea",
        label: "Live note",
        value: "Edited",
        actions: ["setValue"],
      },
    ],
    capabilities: { c1: ["setValue"] },
  };
  const valid = {
    origin: window.location.origin,
    source: iframeRef.current.contentWindow,
    data: envelope,
  };
  for (const invalid of [
    { ...valid, origin: "https://attacker.test" },
    { ...valid, source: window },
    { ...valid, data: { ...envelope, sessionId: "stale" } },
    { ...valid, data: { ...envelope, previewId: "components/other" } },
    ...[{ label: {} }, { items: "invalid" }, { items: [{ label: {} }] }].map(
      (malformed) => ({
        ...valid,
        data: {
          ...envelope,
          snapshot: [{ ...envelope.snapshot[0], ...malformed }],
        },
      }),
    ),
  ])
    await settle(() => window.dispatchEvent(messageEvent(invalid)));
  assert.ok(!host.textContent.includes("Live note"));
  await settle(() => window.dispatchEvent(messageEvent(valid)));
  assert.ok(host.textContent.includes("Live note"));
  const status = host.querySelector(
    '[aria-label="Agent View"] [role="status"]',
  );
  assert.ok(status.classList.contains("sr-only"));
  assert.match(status.textContent, /Live/);
  assert.deepEqual(
    [...host.querySelectorAll("thead th")].map((el) => el.textContent),
    ["Component", "State", "Action"],
  );
  assert.equal(host.querySelector("tbody th code").textContent, "textarea");
  assert.equal(host.querySelector("pre"), null);
  await settle(() =>
    window.dispatchEvent(
      messageEvent({
        ...valid,
        data: {
          ...envelope,
          sequence: 1,
          snapshot: [{ ...envelope.snapshot[0], value: "Updated" }],
        },
      }),
    ),
  );
  assert.ok(
    host
      .querySelector('[data-changed="true"]')
      ?.textContent.includes("Updated"),
  );
  await settle(() => window.dispatchEvent(messageEvent(valid)));
  assert.ok(host.textContent.includes("Updated"));
  await settle(() => {
    const tab = [...host.querySelectorAll('[role="tab"]')].find(
      (tab) => tab.textContent === "Components",
    );
    tab.focus();
    tab.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
  });
  assert.equal(
    host.querySelector('[role="tab"][aria-selected="true"]').textContent,
    "JSON",
  );
  let copied;
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: async (value) => {
        copied = value;
      },
    },
  });
  await settle(() => host.querySelector('[aria-label="Copy JSON"]').click());
  assert.equal(JSON.parse(copied)[0].value, "Updated");
  assert.equal(host.querySelector('[aria-label="Reconnect inspector"]'), null);
  await settle(() =>
    window.dispatchEvent(
      messageEvent({
        ...valid,
        data: { ...envelope, type: "error", message: "Snapshot unavailable" },
      }),
    ),
  );
  assert.ok(host.querySelector('[aria-label="Reconnect inspector"]'));
  assert.match(
    host.querySelector('button[aria-label="Agent View"] [role="status"]')
      .textContent,
    /Interrupted/,
  );
  await settle(() =>
    [...host.querySelectorAll('[role="tab"]')]
      .find((tab) => tab.textContent === "Components")
      .click(),
  );
  assert.ok(host.textContent.includes("Updated"));
  assert.ok(
    ![...host.querySelectorAll("button")].some(
      (button) => button.textContent === "Set value",
    ),
  );
});

test("opening and closing the inspector, Code, and reload preserve state until explicit reset", async () => {
  await mount(
    h(BlockShowcaseTabs, {
      blockId: previewId,
      title: "Fixture",
      previewPath: "/preview/components/fixture",
      previewSize: "compact",
      commands: {
        npm: "install",
        pnpm: "install",
        yarn: "install",
        bun: "install",
      },
      sourceFiles: [],
    }),
  );
  const frame = host.querySelector("iframe");
  const button = () => host.querySelector('button[aria-label="Agent View"]');
  const panel = () =>
    document.getElementById(button().getAttribute("aria-controls"));
  assert.equal(button().getAttribute("aria-expanded"), "false");
  assert.equal(button().tagName, "BUTTON");
  await settle(() => button().focus());
  assert.ok(document.activeElement === button());
  assert.ok(panel().hidden);
  assert.ok(
    frame.parentElement.nextElementSibling.matches("[data-agent-view]"),
  );
  const geometry = [
    frame.style.width,
    frame.style.height,
    frame.parentElement.style.width,
    frame.parentElement.style.height,
  ];
  const src = frame.src;
  const field = frame.contentDocument.createElement("input");
  const previewDocument = frame.contentDocument;
  const html =
    previewDocument.documentElement ??
    previewDocument.appendChild(previewDocument.createElement("html"));
  const body =
    previewDocument.body ??
    html.appendChild(previewDocument.createElement("body"));
  body.append(field);
  field.value = "Keep this draft";
  await settle(() => button().click());
  assert.equal(button().getAttribute("aria-expanded"), "true");
  assert.ok(!panel().hidden);
  assert.equal(host.querySelector("iframe"), frame);
  assert.deepEqual(
    [
      frame.style.width,
      frame.style.height,
      frame.parentElement.style.width,
      frame.parentElement.style.height,
    ],
    geometry,
  );
  await settle(() => button().click());
  assert.equal(button().getAttribute("aria-expanded"), "false");
  assert.ok(panel().hidden);
  assert.equal(host.querySelector("iframe"), frame);
  assert.equal(frame.src, src);
  assert.equal(field.value, "Keep this draft");
  await settle(() => button().click());
  assert.equal(field.value, "Keep this draft");
  await settle(() =>
    [...host.querySelectorAll('[role="tab"]')]
      .find((tab) => tab.textContent === "Code")
      .click(),
  );
  await settle(() =>
    [...host.querySelectorAll('[role="tab"]')]
      .find((tab) => tab.textContent === "Preview")
      .click(),
  );
  assert.equal(host.querySelector("iframe"), frame);
  await settle(() =>
    host.querySelector('[aria-label="Reload Fixture preview"]').click(),
  );
  assert.notEqual(host.querySelector("iframe"), frame);
});

test("navigation replaces the active scope and refuses old identities and unsupported commands", async () => {
  await mount(
    h(
      "div",
      { "data-navui-agent-demo": "" },
      h(Input, { "aria-label": "First demo", defaultValue: "First" }),
    ),
  );
  const f = fixture();
  f.receive({ type: "connect" });
  const first = f.latest().snapshot[0];
  await settle(() =>
    root.render(
      h(
        "div",
        { "data-navui-agent-demo": "" },
        h(Input, {
          key: "second",
          "aria-label": "Second demo",
          defaultValue: "Second",
        }),
      ),
    ),
  );
  cleanup = f.environment.attach(
    "components/second",
    host.querySelector("[data-navui-agent-demo]"),
  );
  f.receive({
    type: "connect",
    previewId: "components/second",
    sessionId: "session-2",
  });
  assert.equal(f.latest().previewId, "components/second");
  assert.deepEqual(
    f.latest().snapshot.map((entry) => entry.label),
    ["Second demo"],
  );
  const count = f.replies.length;
  f.receive({
    type: "action",
    requestId: "old-action",
    ref: first.ref,
    command: { action: "clear" },
  });
  f.receive({
    type: "action",
    previewId: "components/second",
    sessionId: "session-2",
    requestId: "unsupported",
    ref: f.latest().snapshot[0].ref,
    command: { action: "deleteEverything" },
  });
  await settle();
  assert.equal(f.replies.length, count);
  assert.equal(host.querySelector("input").value, "Second");
});

test("disclosure stays live while collapsed and permitted inspector actions update the isolated demo", async () => {
  const iframeRef = createRef();
  function Demo() {
    return h(
      "div",
      { "data-navui-agent-demo": "" },
      h(Input, { "aria-label": "Project name", defaultValue: "Original" }),
      h(Switch, { "aria-label": "Project icons" }),
      h(Button, null, "Inspect this button"),
      h(
        Menu,
        null,
        h(MenuTrigger, null, "Project actions"),
        h(
          MenuContent,
          null,
          h(MenuItem, { value: "duplicate" }, "Duplicate project"),
        ),
      ),
      h(
        Popover,
        null,
        h(PopoverTrigger, null, "Display preferences"),
        h(
          PopoverContent,
          null,
          h(PopoverTitle, null, "Preferences"),
          h(Input, {
            "aria-label": "Mounted setting",
            defaultValue: "Visible now",
          }),
        ),
      ),
    );
  }
  const tree = (inspect) =>
    h(
      "div",
      null,
      h(Demo),
      h("iframe", { ref: iframeRef, title: "Preview transport" }),
      inspect && h(AgentView, { iframeRef, previewId }),
    );
  await mount(tree(false));
  const f = fixture();
  const messages = [];
  iframeRef.current.contentWindow.postMessage = (data) => {
    messages.push(data);
    f.receive(data);
  };
  const recordReply = f.fakeWindow.parent.postMessage;
  f.fakeWindow.parent.postMessage = (data, origin) => {
    recordReply(data, origin);
    window.dispatchEvent(
      messageEvent({
        data,
        origin: window.location.origin,
        source: iframeRef.current.contentWindow,
      }),
    );
  };
  await settle(() => root.render(tree(true)));
  const inspector = host.querySelector("[data-agent-view]");
  const disclosure = inspector.querySelector('[aria-label="Agent View"]');
  await eventually(() => inspector.textContent.includes("Live"));
  const count = f.latest().snapshot.length;
  assert.ok(inspector.textContent.includes(`${count} components`));
  assert.equal(disclosure.getAttribute("aria-expanded"), "false");
  await settle(() =>
    host
      .querySelector('[data-navui-agent-demo] [aria-haspopup="menu"]')
      .click(),
  );
  await eventually(() =>
    f
      .latest()
      .snapshot.some((entry) => entry.component === "menu" && entry.open),
  );
  assert.ok(
    inspector.textContent.includes(`${f.latest().snapshot.length} components`),
  );
  await settle(() =>
    host
      .querySelector('[data-navui-agent-demo] [aria-haspopup="menu"]')
      .click(),
  );
  await settle(() =>
    host
      .querySelector('[data-navui-agent-demo] [aria-haspopup="dialog"]')
      .click(),
  );
  await eventually(() =>
    f.latest().snapshot.some((entry) => entry.label === "Mounted setting"),
  );
  await settle(() =>
    host
      .querySelector('[data-navui-agent-demo] [aria-haspopup="dialog"]')
      .click(),
  );
  await settle(() => disclosure.click());
  const row = (label) =>
    [...inspector.querySelectorAll("tbody tr")].find(
      (row) => row.querySelector("th > div > span")?.textContent === label,
    );
  assert.ok(row("Inspect this button").textContent.includes("Inspect only"));
  assert.ok(!row("Inspect this button").querySelector("td button"));
  await settle(() =>
    [...row("Project icons").querySelectorAll("button")]
      .find((button) => button.textContent === "Set true")
      .click(),
  );
  await eventually(
    () =>
      host
        .querySelector('[data-navui-agent-demo] [role="switch"]')
        .getAttribute("aria-checked") === "true",
  );
  await eventually(() =>
    row("Project icons").textContent.includes("Set false"),
  );
  await settle(() =>
    [...row("Project name").querySelectorAll("button")]
      .find((button) => button.textContent === "Set value")
      .click(),
  );
  await settle(() =>
    type(
      row("Project name").closest("tbody").querySelector("input"),
      "Edited through inspector",
    ),
  );
  await settle(() =>
    row("Project name")
      .closest("tbody")
      .querySelector("form")
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
  );
  await eventually(
    () =>
      host.querySelector("[data-navui-agent-demo] input").value ===
      "Edited through inspector",
  );
  const editorGroup = () => row("Project name").closest("tbody");
  const toggleValue = () =>
    [...row("Project name").querySelectorAll("button")].find(
      (button) => button.textContent === "Set value",
    );
  const editorCell = editorGroup().querySelector("td[colspan]");
  assert.equal(editorCell.colSpan, 3);
  assert.ok(editorCell.querySelector("form"));
  assert.ok(!row("Project name").querySelector("form"));
  await settle(() => toggleValue().click());
  await settle(() =>
    type(
      host.querySelector("[data-navui-agent-demo] input"),
      "External update",
    ),
  );
  await eventually(() =>
    row("Project name").textContent.includes("External update"),
  );
  await settle(() => toggleValue().click());
  assert.equal(editorGroup().querySelector("input").value, "External update");
  await settle(() =>
    type(editorGroup().querySelector("input"), "Unsaved draft"),
  );
  await settle(() =>
    type(
      host.querySelector("[data-navui-agent-demo] input"),
      "New server value",
    ),
  );
  await eventually(() =>
    row("Project name").textContent.includes("New server value"),
  );
  assert.equal(editorGroup().querySelector("input").value, "Unsaved draft");
  await settle(() => toggleValue().click());
  await settle(() => toggleValue().click());
  assert.equal(editorGroup().querySelector("input").value, "New server value");
  await settle(() => disclosure.click());
  await settle(() => disclosure.click());
  assert.equal(
    host.querySelector("[data-navui-agent-demo] input").value,
    "New server value",
  );
  assert.equal(
    messages.filter((message) => message.type === "connect").length,
    1,
  );
  assert.ok(
    !f
      .latest()
      .snapshot.some(
        (entry) =>
          entry.label === "Agent View" ||
          entry.label === "New value for Project name",
      ),
  );
});
