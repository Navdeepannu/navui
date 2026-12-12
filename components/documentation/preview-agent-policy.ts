import type { AgentAction, AgentComponent } from "@ui-sdk/react/agent";
import { elementOf } from "@ui-sdk/react/observe";

import type { DemoAction, DemoCommand } from "./preview-agent-protocol";

export function belongsToDemo(
  entry: AgentComponent,
  root: HTMLElement,
): boolean {
  if (!root.isConnected || entry.offPage) return false;
  try {
    return root.contains(elementOf(entry.ref));
  } catch {
    return false;
  }
}
export function allowedDemoActions(
  entry: AgentComponent,
  root: HTMLElement,
): DemoAction[] {
  if (
    !belongsToDemo(entry, root) ||
    entry.confirm ||
    entry.disabled ||
    entry.readOnly ||
    entry.pending ||
    entry.value === "[redacted]"
  )
    return [];
  const element = elementOf(entry.ref);
  if (
    element.closest(
      "[data-agent-hidden],[data-agent-secret],[data-agent-confirm],[inert]",
    ) ||
    element.matches(
      ':disabled,[readonly],[aria-disabled="true"],[aria-busy="true"],input[type="password"],[autocomplete="cc-number"],[autocomplete="cc-csc"],[autocomplete="one-time-code"]',
    )
  )
    return [];
  const allowed: DemoAction[] = [];
  if (["input", "textarea"].includes(entry.component))
    allowed.push("setValue", "clear");
  if (["checkbox", "switch"].includes(entry.component))
    allowed.push("setChecked");
  if (["select", "combobox"].includes(entry.component))
    allowed.push("setValue", "clear", "setOpen");
  if (["dialog", "popover"].includes(entry.component)) allowed.push("setOpen");
  if (
    entry.component === "button" &&
    element.matches('[data-navui-agent-press="safe"]') &&
    !element.matches('a,[type="submit"],[type="reset"]')
  )
    allowed.push("press");
  return allowed.filter((action) => entry.actions.includes(action));
}
export function canReadDemoChoices(
  entry: AgentComponent,
  root: HTMLElement,
): boolean {
  return (
    belongsToDemo(entry, root) &&
    ["select", "combobox"].includes(entry.component) &&
    !entry.confirm &&
    entry.value !== "[redacted]" &&
    !elementOf(entry.ref).closest(
      "[data-agent-hidden],[data-agent-secret],[data-agent-confirm]",
    )
  );
}
export function validCommandFor(
  entry: AgentComponent,
  command: DemoCommand,
): boolean {
  if (command.action !== "setValue") return true;
  if (["input", "textarea"].includes(entry.component))
    return typeof command.value === "string";
  return entry.multiple === true
    ? Array.isArray(command.value)
    : typeof command.value === "string";
}
export function permitsAgentAction(
  step: AgentAction,
  snapshot: AgentComponent[],
  root: HTMLElement | null,
): boolean {
  if (!root || step.confirm) return false;
  const entry = snapshot.find((entry) => entry.ref === step.ref);
  if (
    !entry ||
    !allowedDemoActions(entry, root).some((action) => action === step.action)
  )
    return false;
  if (step.action === "press" || step.action === "clear")
    return step.args.length === 0;
  if (step.args.length !== 1) return false;
  if (step.action === "setChecked" || step.action === "setOpen")
    return typeof step.args[0] === "boolean";
  if (step.action === "setValue")
    return (
      (typeof step.args[0] === "string" ||
        (Array.isArray(step.args[0]) &&
          step.args[0].every((value) => typeof value === "string"))) &&
      validCommandFor(entry, { action: "setValue", value: step.args[0] })
    );
  return false;
}
