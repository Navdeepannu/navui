import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { afterEach, test } from "node:test";

import { act, createRef, createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { createAgent } from "@ui-sdk/react/agent";

import EditProjectName from "../../components/examples/popover-settings.tsx";
import DisabledPublish from "../../components/examples/tooltip-disabled.tsx";
import { Button } from "../../registry/components/button.tsx";
import { Input } from "../../registry/components/input.tsx";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "../../registry/components/menu.tsx";
import {
  createPopoverController,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "../../registry/components/popover.tsx";
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "../../registry/components/tooltip.tsx";

let root, host;
const agent = createAgent();
async function settle(fn, ms = 25) {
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
  root = null;
});
function key(el, key) {
  const down = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
  });
  el.dispatchEvent(down);
  if (key === "Enter" && el.tagName === "BUTTON" && !down.defaultPrevented)
    el.click();
  el.dispatchEvent(
    new KeyboardEvent("keyup", { key, bubbles: true, cancelable: true }),
  );
}
function type(el, value) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(
    el,
    value,
  );
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

test("Popover forwards refs/render/state, names content and owns Escape/focus return", async () => {
  const ref = createRef();
  await mount(
    h(
      Popover,
      null,
      h(
        PopoverTrigger,
        { render: h(Button, { variant: "outline" }) },
        "Preferences",
      ),
      h(
        PopoverContent,
        {
          ref,
          render: h("section", { "data-composed": "" }),
          className: (state) => (state.open ? "max-w-sm" : ""),
        },
        h(PopoverTitle, null, "Display preferences"),
        h(PopoverDescription, null, "Control visible details"),
        h(Input, { "aria-label": "Workspace" }),
        h(PopoverClose, { render: h(Button, null) }, "Done"),
      ),
    ),
  );
  const trigger = host.querySelector("button");
  await settle(() => key(trigger, "Enter"));
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  assert.ok(ref.current.hasAttribute("data-composed"));
  assert.ok(ref.current.classList.contains("max-w-sm"));
  assert.equal(
    document.getElementById(ref.current.getAttribute("aria-labelledby"))
      .textContent,
    "Display preferences",
  );
  assert.ok(document.activeElement === host.querySelector("input"));
  await settle(() => key(host.querySelector("input"), "Escape"));
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
  assert.ok(document.activeElement === trigger);
});

test("Popover controlled/uncontrolled callbacks cancel opening and forward typed controller payloads", async () => {
  let cancel = true,
    seen;
  const controller = createPopoverController();
  function Demo() {
    const [open, setOpen] = useState(false);
    return h(
      Popover,
      {
        controller,
        open,
        onOpenChange: (next, details) => {
          seen = details.reason;
          if (cancel) details.cancel();
          else setOpen(next);
        },
      },
      h(PopoverTrigger, { render: h(Button, null) }, "Edit"),
      h(PopoverContent, null, h(PopoverTitle, null, "Edit settings")),
    );
  }
  await mount(h(Demo));
  await settle(() => host.querySelector("button").click());
  assert.equal(
    host.querySelector("button").getAttribute("aria-expanded"),
    "false",
  );
  assert.equal(seen, "trigger-press");
  cancel = false;
  await settle(() => controller.setOpen(true));
  assert.equal(
    host.querySelector("button").getAttribute("aria-expanded"),
    "true",
  );
  await settle(() => controller.close());
  assert.equal(
    host.querySelector("button").getAttribute("aria-expanded"),
    "false",
  );
});

test("small-settings Popover saves locally and cancel discards unsaved text", async () => {
  await mount(h(EditProjectName));
  await settle(() => host.querySelector("button").click());
  await settle(() => type(host.querySelector("input"), "Revised project"));
  await settle(() => host.querySelector("form").requestSubmit());
  assert.match(host.textContent, /Revised project/);
  assert.equal(
    host.querySelector("button").getAttribute("aria-expanded"),
    "false",
  );
  await settle(() => host.querySelector("button").click());
  await settle(() => type(host.querySelector("input"), "Discard this"));
  await settle(() =>
    [...host.querySelectorAll("button")]
      .find((button) => button.textContent === "Cancel")
      .click(),
  );
  assert.ok(!host.textContent.includes("Discard this"));
});

test("Tooltip describes its trigger before opening, opens on focus and Escape retains focus", async () => {
  const ref = createRef();
  await mount(
    h(
      Tooltip,
      { delay: 0, shortcut: "mod+s" },
      h(
        TooltipTrigger,
        { ref, render: h(Button, { variant: "outline" }) },
        "Save",
      ),
      h(TooltipContent, null, "Save your draft", h(TooltipShortcut)),
    ),
  );
  const trigger = ref.current;
  const description = trigger.getAttribute("aria-describedby");
  assert.ok(description);
  assert.match(
    document.getElementById(description).textContent,
    /Save your draft/,
  );
  await settle(() => trigger.focus());
  assert.ok(host.querySelector('[role="tooltip"]').hasAttribute("data-open"));
  assert.ok(trigger.getAttribute("aria-keyshortcuts"));
  await settle(() => key(trigger, "Escape"));
  assert.ok(!host.querySelector('[role="tooltip"]').hasAttribute("data-open"));
  assert.ok(document.activeElement === trigger);
});

test("Tooltip cancellation and accessible disabled explanations use SDK composition", async () => {
  await mount(h(DisabledPublish));
  const publish = host.querySelector("button");
  assert.equal(publish.disabled, false);
  assert.equal(publish.getAttribute("aria-disabled"), "true");
  await settle(() => {
    publish.focus();
    publish.click();
  });
  assert.ok(!host.textContent.includes("Published in this local preview"));
  assert.match(
    document.getElementById(publish.getAttribute("aria-describedby"))
      .textContent,
    /Add a title/,
  );
  await settle(() => type(host.querySelector("input"), "Release notes"));
  await settle(() => publish.click());
  assert.match(host.textContent, /Published in this local preview/);
  await settle(() =>
    root.render(
      h(
        Tooltip,
        {
          onOpenChange: (open, details) => {
            if (open) details.cancel();
          },
        },
        h(TooltipTrigger, null, "Export"),
        h(TooltipContent, null, "Export data"),
      ),
    ),
  );
  await settle(() => host.querySelector("button").focus());
  assert.ok(!host.querySelector('[role="tooltip"]').hasAttribute("data-open"));
});

test("Menu keeps disabled items discoverable, prevents activation and returns focus", async () => {
  let selected;
  const ref = createRef();
  await mount(
    h(
      Menu,
      {
        onAction: (value) => {
          selected = value;
        },
      },
      h(MenuTrigger, { render: h(Button, null) }, "Project actions"),
      h(
        MenuContent,
        { ref, render: h("section", { "data-composed": "" }) },
        h(
          MenuGroup,
          null,
          h(MenuItem, { value: "rename" }, "Rename"),
          h(MenuItem, { value: "blocked", disabled: true }, "Blocked"),
          h(MenuItem, { value: "duplicate" }, "Duplicate"),
        ),
      ),
    ),
  );
  const trigger = host.querySelector("button");
  await settle(() => key(trigger, "ArrowDown"));
  const items = host.querySelectorAll('[role="menuitem"]');
  assert.equal(ref.current.tagName, "SECTION");
  assert.ok(document.activeElement === items[0]);
  await settle(() => key(items[0], "ArrowDown"));
  assert.ok(document.activeElement === items[1]);
  await settle(() => key(items[1], "Enter"));
  assert.equal(selected, undefined);
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  await settle(() => key(items[1], "ArrowDown"));
  assert.ok(document.activeElement === items[2]);
  await settle(() => key(items[2], "Home"));
  assert.ok(document.activeElement === items[0]);
  await settle(() => key(items[0], "End"));
  assert.ok(document.activeElement === items[2]);
  await settle(() => key(items[2], "Enter"));
  assert.equal(selected, "duplicate");
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
  assert.ok(document.activeElement === trigger);
});

test("Menu nested keyboard navigation and selectable callbacks preserve cancellation", async () => {
  let checked, radio;
  await mount(
    h(
      Menu,
      null,
      h(MenuTrigger, { render: h(Button, null) }, "Options"),
      h(
        MenuContent,
        null,
        h(
          MenuGroup,
          null,
          h(
            MenuCheckboxItem,
            {
              value: "archived",
              defaultChecked: false,
              closeOnSelect: false,
              onCheckedChange: (next) => {
                checked = next;
              },
            },
            "Show archived",
          ),
        ),
        h(
          MenuSub,
          null,
          h(MenuSubTrigger, null, "Sort"),
          h(
            MenuSubContent,
            null,
            h(
              MenuRadioGroup,
              {
                defaultValue: "updated",
                onValueChange: (next, details) => {
                  radio = next;
                  if (next === "name") details.cancel();
                },
              },
              h(MenuRadioItem, { value: "updated" }, "Last updated"),
              h(MenuRadioItem, { value: "name" }, "Project name"),
            ),
          ),
        ),
      ),
    ),
  );
  await settle(() => host.querySelector("button").click());
  const checkbox = host.querySelector('[role="menuitemcheckbox"]');
  await settle(() => checkbox.click());
  assert.equal(checked, true);
  assert.equal(checkbox.getAttribute("aria-checked"), "true");
  const sub = host.querySelector('[role="menuitem"][aria-haspopup]');
  await settle(() => {
    sub.focus();
    key(sub, "ArrowRight");
  });
  const radios = host.querySelectorAll('[role="menuitemradio"]');
  assert.equal(radios.length, 2);
  await settle(() => radios[1].click());
  assert.equal(radio, "name");
  assert.equal(radios[0].getAttribute("aria-checked"), "true");
  await settle(() => key(radios[0], "Escape"));
  assert.ok(document.activeElement === sub);
});

test("Menu async actions retain pending/error state and remain actionable after rejection", async () => {
  let resolve,
    reject,
    attempt = 0;
  await mount(
    h(
      Menu,
      null,
      h(MenuTrigger, { render: h(Button, null) }, "Export"),
      h(
        MenuContent,
        null,
        h(
          MenuGroup,
          null,
          h(
            MenuItem,
            {
              value: "export",
              onSelect: () =>
                new Promise((yes, no) => {
                  resolve = yes;
                  reject = no;
                  attempt++;
                }),
            },
            (state) => (state.error ? "Retry export" : "Export file"),
          ),
        ),
      ),
    ),
  );
  await settle(() => host.querySelector("button").click());
  const item = host.querySelector('[role="menuitem"]');
  await settle(() => item.click());
  assert.equal(item.getAttribute("aria-busy"), "true");
  await settle(() => item.click());
  assert.equal(attempt, 1);
  await settle(() => reject(new Error("Offline")));
  assert.match(host.textContent, /Retry export/);
  assert.equal(
    host.querySelector("button").getAttribute("aria-expanded"),
    "true",
  );
  await settle(() => item.click());
  await settle(() => resolve());
  assert.equal(
    host.querySelector("button").getAttribute("aria-expanded"),
    "false",
  );
});

test("new primitives are discoverable and motion uses SDK attributes with reduced-motion guards", async () => {
  await mount(
    h(
      "div",
      null,
      h(
        Popover,
        null,
        h(PopoverTrigger, null, "Preferences"),
        h(
          PopoverContent,
          { keepMounted: true },
          h(PopoverTitle, null, "Preferences"),
        ),
      ),
      h(
        Tooltip,
        { "aria-label": "Save hint" },
        h(TooltipTrigger, { "aria-label": "Save" }),
        h(TooltipContent, null, "Save draft"),
      ),
      h(
        Menu,
        null,
        h(MenuTrigger, null, "Actions"),
        h(
          MenuContent,
          null,
          h(MenuGroup, null, h(MenuItem, { value: "rename" }, "Rename")),
        ),
      ),
    ),
  );
  const snapshot = agent.snapshot().filter((entry) => !entry.offPage);
  for (const name of ["popover", "tooltip", "menu"])
    assert.ok(
      snapshot.some((entry) => entry.component === name),
      name,
    );
  for (const name of ["popover", "tooltip", "menu"]) {
    const source = await readFile(
      new URL(`../../registry/components/${name}.tsx`, import.meta.url),
      "utf8",
    );
    assert.ok(source.includes("data-starting-style"));
    assert.ok(source.includes("motion-safe:transition"));
    assert.ok(!source.includes("motion/react"));
  }
});
