import type { ComponentCatalogEntry } from "@/registry/types";

const usageIntroductions: Record<string, string> = {
  "ai-review-workspace":
    "Provide review items with stable unique ids and commit decisions through onDecision. Update the controlled items before the callback resolves; reject to show recoverable feedback. The workspace owns selection, views, layout and transient UI, while data and saving remain application-owned.",
  resizable:
    "Compose panels and named handles, with bounds that fit the container. Use the SDK controller for collapse, expansion and restoring a default layout. Do not animate sizes during a pointer drag.",
  command:
    "Compose a named search input and grouped actions. Return a Promise for pending feedback; use Dialog when a modal palette is appropriate. Command does not register a global launcher shortcut by default.",

  "rich-text-editor":
    "Give the editor an accessible name and use onValueChange to store its normalized runs or HTML.",
  "search-filter-builder":
    "Provide unique field keys, available values, and a controlled list of unique field/value conditions. Conditions combine with AND. Use the callback to filter local data, update a URL query, or request results in your application.",
  "reasoning-trail":
    "Supply stable task steps and user-facing explanations from your application. Status and task controls are application-owned. This display makes no model requests and does not expose private model reasoning.",
  toolbar:
    "Compose named actions, toggle groups, and fields into one keyboard focus order. ToolbarButton uses NavUI Button by default; render custom fields and links through the SDK parts without replacing their keyboard behavior.",
  toggle:
    "Use a stable label for a persistent action. Compose ToggleGroup for single or multiple selections; arrows move focus and Enter or Space applies the choice. SDK owns values, cancellation and keyboard navigation.",

  slider:
    "Compose a control, track, indicator and one thumb per value. Use Field for a visible label, or name each thumb explicitly. Scalar values stay numbers; range values stay arrays.",
  progress:
    "Supply the current task value, or null while progress is unknown. Compose a visible label, value and track. SDK owns percentage calculation and accessible progress semantics; the application owns task state.",
  accordion:
    "Match each item with a stable value and put its trigger inside AccordionHeader. Single and multiple expansion both use arrays; keep state and cancellation in the SDK callbacks.",
  collapsible:
    "Compose a named trigger and its panel. Use the SDK render prop for a custom trigger and keepMounted when a closed panel should retain a form draft.",
  "scroll-area":
    "Size the root, place content inside its viewport, and render a scrollbar for each custom axis. The SDK measures thumbs and preserves native scrolling; give important regions an accessible name.",
  "animated-numbers":
    "Pass the final value; add a prefix, suffix, or locale when the number needs context. Screen readers receive the final formatted value.",
  button:
    'Use variant to set the visual emphasis of an action. Set type="submit" to submit a form, or return a Promise from onClick to show pending feedback.',
  dialog:
    "Compose a trigger, backdrop, and named content inside Dialog. Install NavUI Button for the trigger and footer actions shown here.",
  "contribution-graph":
    "Pass daily dates and counts. Missing days and intensity levels are calculated by the component.",
  "expandable-card":
    "Compose a compact trigger and expanded content within one card. Include a title, description, and explicit close action in the expanded view.",
  "keyboard-shortcut":
    "Describe the complete key combination with keys. Use onTrigger for the action; editable fields are ignored by default.",
  "magnetic-button":
    "Use it like Button. The pointer effect enhances the action without changing keyboard activation or disabled behavior.",
  "proximity-nav":
    "Provide destination titles and links. Keep the active destination tied to your application's route or controlled state.",
  "rail-nav":
    "Use meaningful anchor destinations and match them to the sections in your page. The reveal effect supplements ordinary links.",
  tabs: "Match each tab and panel by value. Use a filled list for compact view switching or an underline list for section navigation. Add TabsIndicator inside the list to animate selection.",
  field:
    "Place a label, one control, and optional supporting text inside Field. Install NavUI Input alongside Field to use the examples on this page.",
  input:
    "Choose a native type and autocomplete value for the data you need. Use a visible label in forms, or provide an accessible name when the surrounding context already identifies the input.",
  textarea:
    "Use native rows and constraints, and compose with Field for labels and errors. Character counts belong in the consuming form; autoResize uses SDK measurement.",
  "radio-group":
    "Name the group and every option. Compose descriptive rows or selectable cards with Field; use className for the group’s layout. Arrow-key selection and native form values belong to UI SDK.",
  combobox:
    "Pass items for server-rendered labels and render options from ComboboxList’s filtered state.items. Install Lucide icons for the example. Multiple selection uses the same root and SDK selection state.",
  popover:
    "Compose a Button trigger and titled content. The SDK positions the surface and manages focus; NavUI styles its neutral surface and presence transition.",
  tooltip:
    "Pair a named control with a short, non-interactive hint. The SDK exposes the text before focus; the transition only enhances its visual appearance.",
  menu: "Compose an action trigger with grouped items. Use selectable menu parts for settings, and let SDK own selection, keyboard navigation, typeahead and dismissal.",
  select:
    "Provide items and render the matching options. Install NavUI Field to use the example’s visible label. Set size on SelectTrigger to match neighboring controls.",
  checkbox:
    "Use a checkbox for an independent choice or compose a set with UI SDK’s CheckboxGroup. Install NavUI Field for the labels and descriptions in these examples.",
  switch:
    "Use a switch for an on/off setting and keep its label stable across states. Install NavUI Field to connect visible labels and descriptions.",
};

export function getUsageIntroduction(item: ComponentCatalogEntry) {
  return (
    usageIntroductions[item.slug] ??
    "Import the component from its installed path and compose the parts shown below."
  );
}
export function getUsageCode(item: ComponentCatalogEntry) {
  if (item.slug === "animated-numbers")
    return `import { AnimatedNumber } from "@/components/navui/animated-numbers";

export function Example() {
  return <AnimatedNumber value={1240} prefix="$" locale="en-CA" />;
}`;
  const code = item.usageExample;
  return /on[A-Z]\w*=|\buse[A-Z]\w*\(/.test(code) &&
    !/^['"]use client['"]/m.test(code)
    ? '"use client";\n\n' + code
    : code;
}
export const requiredProps: Record<string, readonly string[]> = {
  "animated-numbers": ["value"],
  "contribution-graph": ["data"],
  "keyboard-shortcut": ["keys"],
};

export function getAccessibilityNotes(
  item: ComponentCatalogEntry,
): readonly string[] {
  if (item.slug === "button") return [];
  if (item.slug === "dialog")
    return [
      "Use DialogTitle to give the dialog an accessible name and DialogDescription for supporting context.",
      "Tab and Shift+Tab stay within modal content. Escape closes a dismissible dialog and focus returns to the opening trigger; initialFocus and finalFocus customize this policy.",
      "Long content scrolls within the dialog. The neutral opacity transition is disabled when reduced motion is requested.",
    ];
  return item.notes.filter(
    (note) =>
      /keyboard|arrow|focus|accessible|accessibility|screen reader|motion|label|aria|shortcut|disabled|validation|form|touch|rtl/i.test(
        note,
      ) && !note.startsWith("Breaking change:"),
  );
}
