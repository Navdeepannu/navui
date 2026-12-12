import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";

import {
  readEditor,
  readSelection,
  restoreSelection,
  safeHref,
  writeEditor,
} from "../../registry/components/rich-text-editor-engine.ts";
import { RichTextEditor } from "../../registry/components/rich-text-editor.tsx";

let root, host;
const wait = () => new Promise((resolve) => setTimeout(resolve, 40));
async function settle(fn) {
  await act(async () => {
    fn?.();
    await wait();
  });
}
afterEach(async () => {
  if (root) await act(() => root.unmount());
  host?.remove();
  root = null;
});

function key(target, key, modifiers = {}) {
  return target.dispatchEvent(
    new KeyboardEvent("keydown", {
      key,
      bubbles: true,
      cancelable: true,
      ...modifiers,
    }),
  );
}
function pointer(target, type, pointerType = "mouse") {
  const event = new MouseEvent(type, { bubbles: true });
  Object.assign(event, { pointerId: 1, isPrimary: true, pointerType });
  target.dispatchEvent(event);
}
const button = (name) => document.querySelector(`button[aria-label="${name}"]`);

async function mount(props) {
  window.Range.prototype.getBoundingClientRect = () =>
    new DOMRect(120, 115, 180, 40);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await settle(() => root.render(h(RichTextEditor, props)));
  return host.querySelector('[role="textbox"]');
}

test("multiline offsets round-trip and normalized links reject unsafe destinations", () => {
  const editor = document.createElement("div");
  document.body.append(editor);
  const runs = [
    { text: "One", marks: ["bold"] },
    { text: "\n\n" },
    { text: "Two", href: "javascript:alert(1)" },
  ];
  writeEditor(editor, runs);
  assert.equal(
    readEditor(editor)
      .runs.map((run) => run.text)
      .join(""),
    "One\n\nTwo",
  );
  assert.equal(editor.querySelector("a"), null);
  assert.equal(safeHref("https://user:secret@example.com"), undefined);
  restoreSelection(editor, { from: 4, to: 7 });
  assert.deepEqual(readSelection(editor), { from: 4, to: 7 });
  editor.remove();
});

test("pointer selection waits for release, keyboard and toolbar synchronize overlapping marks, and history restores runs", async () => {
  let value;
  const editor = await mount({
    defaultValue: "Alpha\nBeta",
    onValueChange: (next) => {
      value = next;
    },
  });
  await settle(() => {
    editor.focus();
    pointer(editor, "pointerdown");
    restoreSelection(editor, { from: 0, to: 8 });
    document.dispatchEvent(new Event("selectionchange"));
  });
  assert.equal(button("Bold"), null);
  await settle(() => pointer(editor, "pointerup"));
  assert.equal(button("Bold").getAttribute("aria-pressed"), "false");
  await settle(() => key(editor, "b", { ctrlKey: true }));
  assert.equal(button("Bold").getAttribute("aria-pressed"), "true");
  await settle(() => button("Italic").click());
  assert.equal(button("Italic").getAttribute("aria-pressed"), "true");
  assert.deepEqual(
    value.runs.map((run) => run.marks),
    [["bold", "italic"], [], ["bold", "italic"], []],
  );
  await settle(() => key(editor, "z", { ctrlKey: true }));
  assert.deepEqual(value.runs[0].marks, ["bold"]);
  await settle(() => key(editor, "z", { ctrlKey: true, shiftKey: true }));
  assert.deepEqual(value.runs[0].marks, ["bold", "italic"]);
  assert.equal(key(editor, "k", { metaKey: true }), true);
});

test("keyboard access and touch selection support safe link add, edit, and remove with saved selection", async () => {
  let value;
  const editor = await mount({
    defaultValue: "Design reference",
    onValueChange: (next) => {
      value = next;
    },
  });
  await settle(() => {
    editor.focus();
    restoreSelection(editor, { from: 0, to: 6 });
    document.dispatchEvent(new Event("selectionchange"));
  });
  assert.equal(button("Bold"), null);
  await settle(() => key(editor, "F10", { altKey: true }));
  assert.equal(document.activeElement, button("Bold"));
  await settle(() => key(button("Bold"), "Escape"));
  assert.equal(document.activeElement, editor);
  await settle(() => {
    pointer(editor, "pointerdown", "touch");
    restoreSelection(editor, { from: 0, to: 6 });
    pointer(editor, "pointerup", "touch");
  });
  await settle(() => button("Edit link").click());
  const input = document.querySelector('input[aria-label="Link URL"]');
  assert.equal(document.activeElement, input);
  function enter(url) {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set.call(input, url);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  await settle(() => enter("javascript:alert(1)"));
  await settle(() => button("Apply link").click());
  assert.match(document.querySelector('[role="alert"]').textContent, /valid/);
  await settle(() => enter("https://example.com/design"));
  await settle(() => key(input, "Enter"));
  assert.equal(value.runs[0].href, "https://example.com/design");
  assert.deepEqual(readSelection(editor), { from: 0, to: 6 });
  await settle(() => {
    restoreSelection(editor, { from: 1, to: 3 });
    document.dispatchEvent(new Event("selectionchange"));
  });
  await settle(() => button("Edit link").click());
  assert.equal(
    document.querySelector('input[aria-label="Link URL"]').value,
    "https://example.com/design",
  );
  await settle(() => button("Remove link").click());
  assert.equal(value.runs[0].href, undefined);
  assert.equal(document.activeElement, editor);
});

test("native beforeinput history and line breaks keep the multiline document editable", async () => {
  let value;
  const editor = await mount({
    defaultValue: "One",
    onValueChange: (next) => {
      value = next;
    },
  });
  function beforeInput(inputType) {
    return editor.dispatchEvent(
      new window.InputEvent("beforeinput", {
        inputType,
        cancelable: true,
        bubbles: true,
      }),
    );
  }
  await settle(() => {
    editor.focus();
    restoreSelection(editor, { from: 3, to: 3 });
    assert.equal(beforeInput("insertParagraph"), false);
  });
  assert.equal(value.text, "One\n");
  assert.deepEqual(readSelection(editor), { from: 4, to: 4 });
  await settle(() => {
    document
      .getSelection()
      .getRangeAt(0)
      .insertNode(document.createTextNode("Two"));
    restoreSelection(editor, { from: 7, to: 7 });
    editor.dispatchEvent(
      new window.InputEvent("input", {
        bubbles: true,
        inputType: "insertText",
      }),
    );
  });
  assert.equal(value.text, "One\nTwo");
  await settle(() => beforeInput("historyUndo"));
  assert.equal(value.text, "One\n");
  await settle(() => beforeInput("historyRedo"));
  assert.equal(value.text, "One\nTwo");
});

test("floating controls flip below a selection and fit the visible mobile viewport", async () => {
  const editor = await mount({ defaultValue: "Responsive selection" });
  const viewport = new window.EventTarget();
  Object.assign(viewport, {
    offsetLeft: 12,
    offsetTop: 20,
    width: 300,
    height: 310,
  });
  const original = Object.getOwnPropertyDescriptor(window, "visualViewport");
  Object.defineProperty(window, "visualViewport", {
    configurable: true,
    value: viewport,
  });
  const measure = HTMLElement.prototype.getBoundingClientRect;
  HTMLElement.prototype.getBoundingClientRect = () =>
    new DOMRect(0, 0, 240, 48);
  window.Range.prototype.getBoundingClientRect = () =>
    new DOMRect(270, 35, 30, 18);
  try {
    await settle(() => {
      editor.focus();
      pointer(editor, "pointerdown", "touch");
      restoreSelection(editor, { from: 0, to: 10 });
      pointer(editor, "pointerup", "touch");
    });
    const panel = document.querySelector(
      '[aria-label="Text formatting"]',
    ).parentElement;
    assert.equal(panel.style.left, "64px");
    assert.equal(panel.style.top, "61px");
  } finally {
    HTMLElement.prototype.getBoundingClientRect = measure;
    if (original) Object.defineProperty(window, "visualViewport", original);
    else delete window.visualViewport;
  }
});
