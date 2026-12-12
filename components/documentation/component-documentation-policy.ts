import type { ComponentCatalogEntry } from "@/registry/types";

type ComponentSlug =
  | "ai-review-workspace"
  | "command"
  | "resizable"
  | "reasoning-trail"
  | "search-filter-builder"
  | "rich-text-editor"
  | "toggle"
  | "toolbar"
  | "segment-spotlight"
  | "animated-numbers"
  | "button"
  | "contribution-graph"
  | "dialog"
  | "expandable-card"
  | "keyboard-shortcut"
  | "magnetic-button"
  | "proximity-nav"
  | "rail-nav"
  | "tabs"
  | "field"
  | "input"
  | "select"
  | "checkbox"
  | "switch"
  | "textarea"
  | "radio-group"
  | "combobox"
  | "popover"
  | "tooltip"
  | "menu"
  | "accordion"
  | "collapsible"
  | "scroll-area"
  | "slider"
  | "progress";

type ComponentDocumentationPolicy = {
  ownership: "foundation" | "extended" | "custom";
  uiSdkUrl?: string;
  uiSdkLabel?: string;
  includeProps?: readonly string[];
  excludeProps?: readonly string[];
  summary: string;
};

const reactDocs = "https://ui-sdk.dev/docs/react/components";
const sdk = (name: string) => `${reactDocs}/${name}`;

export const componentDocumentationPolicy = {
  "ai-review-workspace": {
    ownership: "custom",
    summary:
      "A controlled review composition built from NavUI primitives. Saving and persistence belong to the application.",
  },
  command: {
    ownership: "foundation",
    uiSdkUrl: sdk("command"),
    summary:
      "Styled UI SDK Command parts. Behavior, callbacks, controllers and public types are inherited without alternate state management.",
  },
  resizable: {
    ownership: "foundation",
    uiSdkUrl: sdk("resizable"),
    summary:
      "Styled UI SDK Resizable parts. Behavior, callbacks, controllers and public types are inherited without alternate state management.",
  },
  "reasoning-trail": {
    ownership: "custom",
    summary: "NavUI composition built from styled primitives.",
  },
  "search-filter-builder": {
    ownership: "custom",
    summary: "NavUI composition built from styled primitives.",
  },
  "rich-text-editor": {
    ownership: "custom",
    summary: "NavUI composition built from styled primitives.",
  },
  toggle: {
    ownership: "foundation",
    uiSdkUrl: sdk("toggle"),
    summary: "Styled UI SDK Toggle with native SDK composition and callbacks.",
  },
  toolbar: {
    ownership: "foundation",
    uiSdkUrl: sdk("toolbar"),
    summary: "Styled UI SDK Toolbar with native SDK composition and callbacks.",
  },
  "segment-spotlight": {
    ownership: "custom",
    summary:
      "A NavUI spatial interaction experiment, with UI SDK Toolbar for keyboard navigation.",
  },
  "animated-numbers": {
    ownership: "custom",
    excludeProps: ["...props"],
    summary: "Custom NavUI component.",
  },
  button: {
    ownership: "foundation",
    uiSdkUrl: sdk("button"),
    includeProps: ["variant", "size"],
    summary: "Foundation component styled on UI SDK Button.",
  },
  "contribution-graph": {
    ownership: "custom",
    excludeProps: ["className / figure props"],
    summary: "Custom NavUI component.",
  },
  dialog: {
    ownership: "foundation",
    uiSdkUrl: sdk("dialog"),
    includeProps: ["DialogHeader / DialogFooter"],
    summary: "Foundation component built on UI SDK Dialog.",
  },
  "expandable-card": {
    ownership: "custom",
    excludeProps: ["ExpandableCard"],
    summary:
      "Custom NavUI card composition. UI SDK Dialog provides its accessible dialog lifecycle.",
  },
  "keyboard-shortcut": {
    ownership: "custom",
    summary: "Custom NavUI keyboard shortcut component.",
  },
  "magnetic-button": {
    ownership: "extended",
    uiSdkUrl: sdk("button"),
    uiSdkLabel: "Button",
    includeProps: ["movement", "wrapperClassName", "springOptions"],
    excludeProps: ["...props"],
    summary:
      "Extends UI SDK Button with pointer movement and spring configuration. Button props are inherited; see UI SDK for their complete API.",
  },
  "proximity-nav": {
    ownership: "custom",
    summary: "Custom NavUI navigation component.",
  },
  "rail-nav": {
    ownership: "custom",
    excludeProps: ["RailNav"],
    summary: "Custom NavUI navigation component.",
  },
  tabs: {
    ownership: "foundation",
    uiSdkUrl: sdk("tabs"),
    includeProps: ["TabsList variant"],
    summary: "Foundation component built on UI SDK Tabs.",
  },
  field: {
    ownership: "foundation",
    uiSdkUrl: sdk("field"),
    summary: "Foundation component built on UI SDK Field.",
  },
  input: {
    ownership: "foundation",
    uiSdkUrl: sdk("input"),
    includeProps: ["controlSize"],
    summary: "Foundation component styled on UI SDK Input.",
  },
  select: {
    ownership: "foundation",
    uiSdkUrl: sdk("select"),
    includeProps: ["size"],
    summary: "Foundation component styled on UI SDK Select.",
  },
  checkbox: {
    ownership: "foundation",
    uiSdkUrl: sdk("checkbox"),
    summary: "Foundation component styled on UI SDK Checkbox.",
  },
  textarea: {
    ownership: "foundation",
    uiSdkUrl: sdk("textarea"),
    summary: "Foundation component styled on UI SDK Textarea.",
  },
  "radio-group": {
    ownership: "foundation",
    uiSdkUrl: sdk("radio"),
    summary: "Foundation component styled on UI SDK Radio.",
  },
  combobox: {
    ownership: "foundation",
    uiSdkUrl: sdk("combobox"),
    summary: "Foundation component styled on UI SDK Combobox.",
  },
  popover: {
    ownership: "foundation",
    uiSdkUrl: sdk("popover"),
    summary: "Foundation component styled on UI SDK Popover.",
  },
  tooltip: {
    ownership: "foundation",
    uiSdkUrl: sdk("tooltip"),
    summary: "Foundation component styled on UI SDK Tooltip.",
  },
  menu: {
    ownership: "foundation",
    uiSdkUrl: sdk("menu"),
    summary: "Foundation component styled on UI SDK Menu.",
  },
  switch: {
    ownership: "foundation",
    uiSdkUrl: sdk("switch"),
    summary: "Foundation component styled on UI SDK Switch.",
  },
  accordion: {
    ownership: "foundation",
    uiSdkUrl: sdk("accordion"),
    summary:
      "Styled UI SDK Accordion parts. Values remain arrays in single and multiple modes; state, disabled semantics, cancellation, rendering and presence are inherited without extra NavUI options.",
  },
  collapsible: {
    ownership: "foundation",
    uiSdkUrl: sdk("collapsible"),
    summary:
      "Styled UI SDK Collapsible parts. open/defaultOpen, cancelable changes, render, disabled and panel mounting options are inherited without extra NavUI options.",
  },
  "scroll-area": {
    ownership: "foundation",
    uiSdkUrl: sdk("scroll-area"),
    summary:
      "Styled UI SDK Scroll Area parts. type, scrollHideDelay, stickToEnd, controller and scrollbar orientation are inherited; SDK owns overflow, thumb sizing and native scrolling.",
  },
  slider: {
    ownership: "foundation",
    uiSdkUrl: sdk("slider"),
    summary:
      "Styled UI SDK Slider parts. Scalar/range generics, cancelable changes, commit callbacks, bounds, orientation, formatting and native form behavior are inherited without new NavUI options.",
  },
  progress: {
    ownership: "foundation",
    uiSdkUrl: sdk("progress"),
    summary:
      "Styled UI SDK Progress parts. value, min/max, format/locale and getValueLabel are inherited. Null means indeterminate; this read-only display has no change or disabled API.",
  },
} satisfies Record<ComponentSlug, ComponentDocumentationPolicy>;

export function getComponentDocumentationPolicy(
  item: ComponentCatalogEntry,
): ComponentDocumentationPolicy {
  return componentDocumentationPolicy[item.slug as ComponentSlug];
}
