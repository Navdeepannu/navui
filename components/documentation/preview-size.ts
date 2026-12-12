export const previewMinimumHeights = {
  compact: 280,
  form: 320,
  overlay: 480,
  default: 320,
  large: 640,
} as const;
export type ComponentPreviewSize = keyof typeof previewMinimumHeights;
export const mobilePreviewMinimumHeights = {
  compact: 256,
  form: 360,
  overlay: 480,
  default: 360,
  large: 480,
} as const satisfies Record<ComponentPreviewSize, number>;
export const previewMobileBreakpoint = 640;

export function getPreviewMinimumHeight(
  size: ComponentPreviewSize,
  width: number,
) {
  return width < previewMobileBreakpoint
    ? mobilePreviewMinimumHeights[size]
    : previewMinimumHeights[size];
}
const compact = new Set([
  "button",
  "input",
  "checkbox",
  "switch",
  "textarea",
  "radio-group",
  "magnetic-button",
  "keyboard-shortcut",
  "collapsible",
  "slider",
  "progress",
]);
const forms = new Set(["field", "tabs", "accordion", "scroll-area"]);
const overlays = new Set([
  "dialog",
  "select",
  "combobox",
  "popover",
  "tooltip",
  "menu",
]);
const large = new Set([
  "ai-review-workspace",
  "resizable",
  "command",
  "rich-text-editor",
  "search-filter-builder",
  "reasoning-trail",
  "segment-spotlight",
  "expandable-card",
  "rail-nav",
  "proximity-nav",
]);
export function getComponentPreviewSize(slug: string): ComponentPreviewSize {
  if (overlays.has(slug)) return "overlay";
  if (forms.has(slug)) return "form";
  if (large.has(slug)) return "large";
  return compact.has(slug) ? "compact" : "default";
}
