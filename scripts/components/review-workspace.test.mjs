import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { act, createRef, createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { createAgent } from "@ui-sdk/react/agent";

import { AIReviewWorkspace } from "../../registry/components/ai-review-workspace.tsx";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../registry/components/command.tsx";
import { FormattingToolbar } from "../../registry/components/formatting-toolbar.tsx";
import {
  createResizableController,
  Resizable,
  ResizableHandle,
  ResizablePanel,
} from "../../registry/components/resizable.tsx";
import { SearchFilterBuilder } from "../../registry/components/search-filter-builder.tsx";

let root,
  host,
  width = 1024;
const originalBounds = HTMLElement.prototype.getBoundingClientRect;
const OriginalObserver = globalThis.ResizeObserver;
const observers = new Set();
HTMLElement.prototype.getBoundingClientRect = function () {
  if (this.tagName === "SECTION" || this.dataset.slot === "resizable")
    return {
      width,
      height: 600,
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: width,
      bottom: 600,
      toJSON() {},
    };
  return originalBounds.call(this);
};
globalThis.ResizeObserver = class {
  constructor(callback) {
    this.callback = callback;
    observers.add(this);
  }
  observe(target) {
    this.target = target;
    queueMicrotask(() =>
      this.callback([
        {
          target,
          contentRect: { width, height: 600 },
          borderBoxSize: [{ inlineSize: width, blockSize: 600 }],
          contentBoxSize: [{ inlineSize: width, blockSize: 600 }],
        },
      ]),
    );
  }
  unobserve() {}
  disconnect() {
    observers.delete(this);
  }
};
const agent = createAgent();
const fixture = [
  {
    id: "a",
    title: "Release draft",
    category: "Release",
    summary: "Check the release scope.",
    status: "pending",
    output: "Original release output.",
    reasoning: [
      {
        id: "brief",
        title: "Compare source",
        status: "complete",
        detail: "Reviewed the supplied brief.",
      },
    ],
    details: [{ label: "Source", value: "Release brief" }],
  },
  {
    id: "b",
    title: "Support reply",
    category: "Support",
    summary: "Check the next step.",
    status: "pending",
    output: "Original support output.",
    reasoning: [],
    details: [],
  },
];
async function settle(fn, ms = 45) {
  await act(async () => {
    fn?.();
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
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
  root = undefined;
  width = 1024;
});
function button(name) {
  const found = [...host.querySelectorAll("button")].find(
    (el) =>
      el.getAttribute("aria-label") === name || el.textContent.trim() === name,
  );
  assert.ok(found, name);
  return found;
}
function queue(title) {
  return [
    ...host.querySelectorAll('ul[aria-label="Review queue"] button'),
  ].find((el) => el.textContent.includes(title));
}
function key(element, key, options = {}) {
  element.dispatchEvent(
    new KeyboardEvent("keydown", {
      key,
      bubbles: true,
      cancelable: true,
      ...options,
    }),
  );
  element.dispatchEvent(
    new KeyboardEvent("keyup", { key, bubbles: true, ...options }),
  );
}
function type(element, value) {
  Object.getOwnPropertyDescriptor(
    element.tagName === "TEXTAREA"
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype,
    "value",
  ).set.call(element, value);
  element.dispatchEvent(new Event("input", { bubbles: true }));
}
async function resize(next) {
  width = next;
  await settle(() => {
    for (const observer of observers)
      observer.callback([
        {
          target: observer.target,
          contentRect: { width, height: 600 },
          borderBoxSize: [{ inlineSize: width, blockSize: 600 }],
          contentBoxSize: [{ inlineSize: width, blockSize: 600 }],
        },
      ]);
  });
}

test("Resizable preserves bounds, refs, cancelable keyboard sizing, collapse and restore", async () => {
  const controller = createResizableController();
  const ref = createRef();
  let veto = false,
    last;
  await mount(
    h(
      Resizable,
      {
        controller,
        onLayoutChange: (next, details) => {
          last = next;
          if (veto) details.cancel();
        },
      },
      h(
        ResizablePanel,
        { defaultSize: 30, minSize: 20, maxSize: 50, collapsible: true },
        "Queue",
      ),
      h(ResizableHandle, { ref, "aria-label": "Resize queue" }),
      h(ResizablePanel, { defaultSize: 70, minSize: 40 }, "Output"),
    ),
  );
  assert.equal(ref.current.getAttribute("role"), "separator");
  await settle(() => {
    ref.current.focus();
    key(ref.current, "ArrowRight");
  });
  assert.equal(Math.round(controller.getLayout()[0]), 31);
  veto = true;
  await settle(() => key(ref.current, "ArrowRight"));
  assert.equal(Math.round(controller.getLayout()[0]), 31);
  assert.ok(last[0] > 31);
  veto = false;
  await settle(() => key(ref.current, "Enter"));
  assert.equal(controller.isCollapsed(0), true);
  await settle(() => controller.setLayout([30, 70]));
  assert.equal(controller.isCollapsed(0), false);
  assert.equal(Math.round(controller.getLayout()[0]), 30);
  await settle(() => key(ref.current, "End"));
  assert.ok(controller.getLayout()[0] <= 50);
});

test("Command filters, skips disabled actions and activates through its search input", async () => {
  let action;
  await mount(
    h(
      Command,
      {
        onAction: (value) => {
          action = value;
        },
      },
      h(CommandInput, { "aria-label": "Find actions" }),
      h(CommandEmpty, null, "No matching actions."),
      h(
        CommandList,
        null,
        h(
          CommandGroup,
          { "aria-label": "Actions" },
          h(CommandItem, { value: "approve" }, "Approve draft"),
          h(
            CommandItem,
            { value: "publish", disabled: true },
            "Publish output",
          ),
          h(CommandItem, { value: "changes" }, "Request changes"),
        ),
      ),
    ),
  );
  const input = host.querySelector("input");
  await settle(() => {
    input.focus();
    key(input, "ArrowDown");
    key(input, "Enter");
  });
  assert.equal(action, "changes");
  await settle(() => type(input, "unmatched"));
  assert.match(host.textContent, /No matching actions/);
  await settle(() => type(input, "Approve"));
  await settle(() => key(input, "Enter"));
  assert.equal(action, "approve");
});

test("narrow workspace has one real pane, working back navigation and selected-heading focus", async () => {
  width = 360;
  await mount(h(AIReviewWorkspace, { items: fixture, onDecision: () => {} }));
  assert.equal(host.querySelector('[role="separator"]'), null);
  assert.equal(host.querySelector('[aria-label="Generated output"]'), null);
  await settle(() => queue("Support reply").click());
  assert.match(host.textContent, /Original support output/);
  assert.equal(host.querySelector('ul[aria-label="Review queue"]'), null);
  assert.equal(document.activeElement.textContent, "Support reply");
  await settle(() => button("Back to queue").click());
  assert.equal(
    document.activeElement,
    host.querySelector('input[type="search"]'),
  );
  assert.equal(queue("Support reply").getAttribute("aria-current"), "true");
});

test("workspace decisions prevent duplicate saves and retain their target during rapid navigation", async () => {
  let resolveSave,
    calls = [];
  function Controlled() {
    const [items, setItems] = useState(fixture);
    return h(AIReviewWorkspace, {
      items,
      onDecision: (id, decision) => {
        calls.push(id);
        return new Promise((resolve) => {
          resolveSave = () => {
            setItems((current) =>
              current.map((item) =>
                item.id === id ? { ...item, status: decision.status } : item,
              ),
            );
            resolve();
          };
        });
      },
    });
  }
  await mount(h(Controlled));
  await settle(() => {
    button("Approve").click();
    button("Approve").click();
    queue("Support reply").click();
  });
  assert.deepEqual(calls, ["a"]);
  assert.match(host.textContent, /Original support output/);
  await settle(() => resolveSave());
  assert.match(queue("Release draft").textContent, /Approved/);
  assert.match(queue("Support reply").textContent, /Awaiting review/);
  assert.match(
    host.querySelector('[role="status"]').textContent,
    /Release draft: Approved/,
  );
});

test("requested changes validate, preserve feedback after failure, retry and restore focus", async () => {
  let calls = 0;
  function Controlled() {
    const [items, setItems] = useState(fixture);
    return h(AIReviewWorkspace, {
      items,
      onDecision: (id, decision) => {
        calls++;
        if (calls === 1) throw new Error("Offline");
        assert.equal(decision.feedback, "Clarify the release limits.");
        setItems((current) =>
          current.map((item) =>
            item.id === id ? { ...item, status: decision.status } : item,
          ),
        );
      },
    });
  }
  await mount(h(Controlled));
  await settle(() => button("Request changes").click());
  await settle(() => button("Send request").click());
  assert.equal(calls, 0);
  assert.match(host.textContent, /Describe the changes needed/);
  await settle(() =>
    type(host.querySelector("textarea"), "Clarify the release limits."),
  );
  await settle(() => button("Send request").click());
  assert.equal(
    host.querySelector("textarea").value,
    "Clarify the release limits.",
  );
  assert.match(host.textContent, /Could not save/);
  await settle(() => button("Send request").click(), 230);
  assert.equal(calls, 2);
  assert.equal(host.querySelector('[role="dialog"]'), null);
  assert.equal(document.activeElement, button("Request changes"));
  assert.match(queue("Release draft").textContent, /Changes requested/);
});

test("commands are scoped to workspace focus, switch views and recover focus after closing", async () => {
  await mount(
    h(
      "div",
      null,
      h("button", { id: "outside" }, "Outside"),
      h(AIReviewWorkspace, { items: fixture, onDecision: () => {} }),
    ),
  );
  await settle(() => {
    host.querySelector("#outside").focus();
    key(host.querySelector("#outside"), "k", { ctrlKey: true, shiftKey: true });
  });
  assert.equal(host.querySelector('[role="dialog"]'), null);
  const search = host.querySelector('input[type="search"]');
  await settle(() => {
    search.focus();
    key(search, "k", { ctrlKey: true, shiftKey: true });
  });
  const commandInput = host.querySelector(
    'input[aria-label="Search review commands"]',
  );
  assert.ok(commandInput);
  await settle(() => type(commandInput, "Show Reasoning"));
  await settle(() => key(commandInput, "Enter"), 230);
  assert.equal(
    host.querySelector('[role="tab"][aria-selected="true"]').textContent,
    "Reasoning",
  );
  assert.equal(document.activeElement, button("Commands"));
  const snapshot = agent
    .snapshot()
    .filter((item) => !item.offPage && item.component !== "more");
  assert.ok(snapshot.some((item) => item.label === "Review views"));
  for (const item of snapshot) assert.ok(item.label, item.component);
});

test("container resizing swaps layouts without leaving inaccessible zero-width panels", async () => {
  await mount(h(AIReviewWorkspace, { items: fixture, onDecision: () => {} }));
  assert.ok(host.querySelector('[role="separator"]'));
  await settle(() => queue("Support reply").click());
  await resize(360);
  assert.equal(host.querySelector('[role="separator"]'), null);
  assert.match(host.textContent, /Original support output/);
  await settle(() => button("Back to queue").click());
  assert.ok(queue("Release draft"));
  await resize(1024);
  assert.ok(host.querySelector('[role="separator"]'));
  await settle(() => button("Restore default layout").click());
  assert.equal(
    host.querySelector('[role="separator"]').getAttribute("aria-valuenow"),
    "32",
  );
  assert.ok(queue("Support reply"));
  assert.match(
    host.querySelector('[role="status"]').textContent,
    /Default panel layout restored/,
  );
});

test("previous compositions support vertical toolbar navigation and embedding inside a form", async () => {
  await mount(h(FormattingToolbar, { orientation: "vertical" }));
  const bold = button("Bold");
  await settle(() => {
    bold.focus();
    key(bold, "ArrowDown");
  });
  assert.equal(document.activeElement, button("Italic"));
  assert.equal(
    host
      .querySelector('[data-slot="toggle-group"]')
      .getAttribute("data-orientation"),
    "vertical",
  );
  await settle(() =>
    root.render(
      h(
        "form",
        null,
        h(SearchFilterBuilder, {
          fields: [{ value: "status", label: "Status", options: ["Open"] }],
          value: [],
          onValueChange: () => {},
        }),
      ),
    ),
  );
  await settle(() => button("Add filter").click());
  assert.equal(host.querySelectorAll("form").length, 1);
});

test.after(() => {
  HTMLElement.prototype.getBoundingClientRect = originalBounds;
  globalThis.ResizeObserver = OriginalObserver;
});
