import type { ComponentType } from "react";

import { componentCatalog } from "@/registry/catalog";
import type { ComponentCatalogEntry } from "@/registry/types";
import Accordion from "@/components/examples/accordion";
import AccordionControlled from "@/components/examples/accordion-controlled";
import AccordionGuide from "@/components/examples/accordion-guide";
import AccordionMultiple from "@/components/examples/accordion-multiple";
import AiReviewWorkspace from "@/components/examples/ai-review-workspace";
import AiReviewWorkspaceEmpty from "@/components/examples/ai-review-workspace-empty";
import AiReviewWorkspaceRecovery from "@/components/examples/ai-review-workspace-recovery";
import AnimatedNumbers from "@/components/examples/animated-numbers";
import Button from "@/components/examples/button";
import ButtonAppearance from "@/components/examples/button-appearance";
import ButtonAsync from "@/components/examples/button-async";
import ButtonDisabled from "@/components/examples/button-disabled";
import ButtonForm from "@/components/examples/button-form";
import ButtonIcons from "@/components/examples/button-icons";
import ButtonLink from "@/components/examples/button-link";
import ButtonPending from "@/components/examples/button-pending";
import ButtonRounded from "@/components/examples/button-rounded";
import ButtonSizes from "@/components/examples/button-sizes";
import Checkbox from "@/components/examples/checkbox";
import CheckboxCard from "@/components/examples/checkbox-card";
import CheckboxDescription from "@/components/examples/checkbox-description";
import CheckboxDisabled from "@/components/examples/checkbox-disabled";
import CheckboxIndeterminate from "@/components/examples/checkbox-indeterminate";
import CheckboxMultiple from "@/components/examples/checkbox-multiple";
import CheckboxStates from "@/components/examples/checkbox-states";
import Collapsible from "@/components/examples/collapsible";
import CollapsibleControlled from "@/components/examples/collapsible-controlled";
import CollapsibleCustomTrigger from "@/components/examples/collapsible-custom-trigger";
import CollapsibleDiagnostics from "@/components/examples/collapsible-diagnostics";
import Combobox from "@/components/examples/combobox";
import ComboboxCollection from "@/components/examples/combobox-collection";
import ComboboxMultiple from "@/components/examples/combobox-multiple";
import ComboboxStates from "@/components/examples/combobox-states";
import Command from "@/components/examples/command";
import ContributionGraph from "@/components/examples/contribution-graph";
import Dialog from "@/components/examples/dialog";
import DialogAsync from "@/components/examples/dialog-async";
import DialogConfirmation from "@/components/examples/dialog-confirmation";
import DialogControlled from "@/components/examples/dialog-controlled";
import DialogForm from "@/components/examples/dialog-form";
import DialogScrollable from "@/components/examples/dialog-scrollable";
import ExpandableCard from "@/components/examples/expandable-card";
import Field from "@/components/examples/field";
import FieldForm from "@/components/examples/field-form";
import FieldLabel from "@/components/examples/field-label";
import FieldRequired from "@/components/examples/field-required";
import FieldStates from "@/components/examples/field-states";
import Input from "@/components/examples/input";
import InputAction from "@/components/examples/input-action";
import InputSizes from "@/components/examples/input-sizes";
import InputStates from "@/components/examples/input-states";
import InputTypes from "@/components/examples/input-types";
import KeyboardShortcut from "@/components/examples/keyboard-shortcut";
import KeyboardShortcutWithSound from "@/components/examples/keyboard-shortcut-with-sound";
import MagneticButton from "@/components/examples/magnetic-button";
import Menu from "@/components/examples/menu";
import MenuPreferences from "@/components/examples/menu-preferences";
import MenuShortcuts from "@/components/examples/menu-shortcuts";
import Popover from "@/components/examples/popover";
import PopoverIcon from "@/components/examples/popover-icon";
import PopoverSettings from "@/components/examples/popover-settings";
import Progress from "@/components/examples/progress";
import ProgressFiles from "@/components/examples/progress-files";
import ProgressStates from "@/components/examples/progress-states";
import ProgressWorkflow from "@/components/examples/progress-workflow";
import ProximityNav from "@/components/examples/proximity-nav";
import RadioGroup from "@/components/examples/radio-group";
import RadioGroupCards from "@/components/examples/radio-group-cards";
import RadioGroupDescription from "@/components/examples/radio-group-description";
import RadioGroupHorizontal from "@/components/examples/radio-group-horizontal";
import RadioGroupStates from "@/components/examples/radio-group-states";
import RailNav from "@/components/examples/rail-nav";
import RailNavCompact from "@/components/examples/rail-nav-compact";
import ReasoningTrail from "@/components/examples/reasoning-trail";
import Resizable from "@/components/examples/resizable";
import RichTextEditor from "@/components/examples/rich-text-editor";
import ScrollArea from "@/components/examples/scroll-area";
import ScrollAreaBothAxes from "@/components/examples/scroll-area-both-axes";
import ScrollAreaHorizontal from "@/components/examples/scroll-area-horizontal";
import ScrollAreaLatest from "@/components/examples/scroll-area-latest";
import SearchFilterBuilder from "@/components/examples/search-filter-builder";
import SegmentSpotlight from "@/components/examples/segment-spotlight";
import Select from "@/components/examples/select";
import SelectStates from "@/components/examples/select-states";
import Slider from "@/components/examples/slider";
import SliderRange from "@/components/examples/slider-range";
import SliderScrub from "@/components/examples/slider-scrub";
import SliderStates from "@/components/examples/slider-states";
import SliderVertical from "@/components/examples/slider-vertical";
import Switch from "@/components/examples/switch";
import SwitchAsync from "@/components/examples/switch-async";
import SwitchControlled from "@/components/examples/switch-controlled";
import SwitchDescription from "@/components/examples/switch-description";
import SwitchSettings from "@/components/examples/switch-settings";
import SwitchStates from "@/components/examples/switch-states";
import Tabs from "@/components/examples/tabs";
import TabsControlled from "@/components/examples/tabs-controlled";
import TabsDisabled from "@/components/examples/tabs-disabled";
import TabsIcons from "@/components/examples/tabs-icons";
import TabsSettings from "@/components/examples/tabs-settings";
import TabsUnderline from "@/components/examples/tabs-underline";
import TabsVariants from "@/components/examples/tabs-variants";
import Textarea from "@/components/examples/textarea";
import TextareaCount from "@/components/examples/textarea-count";
import TextareaField from "@/components/examples/textarea-field";
import TextareaValidation from "@/components/examples/textarea-validation";
import Toggle from "@/components/examples/toggle";
import Toolbar from "@/components/examples/toolbar";
import Tooltip from "@/components/examples/tooltip";
import TooltipDisabled from "@/components/examples/tooltip-disabled";
import TooltipShortcut from "@/components/examples/tooltip-shortcut";

type CatalogItem = (typeof componentCatalog)[number];
export type PreviewSource =
  CatalogItem["preview"] | CatalogItem["examples"][number]["source"];

const previews = {
  "components/examples/ai-review-workspace-empty.tsx": AiReviewWorkspaceEmpty,
  "components/examples/ai-review-workspace-recovery.tsx":
    AiReviewWorkspaceRecovery,
  "components/examples/ai-review-workspace.tsx": AiReviewWorkspace,
  "components/examples/command.tsx": Command,
  "components/examples/resizable.tsx": Resizable,
  "components/examples/reasoning-trail.tsx": ReasoningTrail,
  "components/examples/search-filter-builder.tsx": SearchFilterBuilder,
  "components/examples/rich-text-editor.tsx": RichTextEditor,
  "components/examples/toggle.tsx": Toggle,
  "components/examples/toolbar.tsx": Toolbar,
  "components/examples/segment-spotlight.tsx": SegmentSpotlight,
  "components/examples/popover.tsx": Popover,
  "components/examples/popover-settings.tsx": PopoverSettings,
  "components/examples/popover-icon.tsx": PopoverIcon,
  "components/examples/tooltip.tsx": Tooltip,
  "components/examples/tooltip-shortcut.tsx": TooltipShortcut,
  "components/examples/tooltip-disabled.tsx": TooltipDisabled,
  "components/examples/menu.tsx": Menu,
  "components/examples/menu-shortcuts.tsx": MenuShortcuts,
  "components/examples/menu-preferences.tsx": MenuPreferences,
  "components/examples/radio-group-states.tsx": RadioGroupStates,
  "components/examples/textarea.tsx": Textarea,
  "components/examples/textarea-field.tsx": TextareaField,
  "components/examples/textarea-validation.tsx": TextareaValidation,
  "components/examples/textarea-count.tsx": TextareaCount,
  "components/examples/radio-group.tsx": RadioGroup,
  "components/examples/radio-group-horizontal.tsx": RadioGroupHorizontal,
  "components/examples/radio-group-description.tsx": RadioGroupDescription,
  "components/examples/radio-group-cards.tsx": RadioGroupCards,
  "components/examples/combobox.tsx": Combobox,
  "components/examples/combobox-multiple.tsx": ComboboxMultiple,
  "components/examples/combobox-states.tsx": ComboboxStates,
  "components/examples/combobox-collection.tsx": ComboboxCollection,
  "components/examples/field.tsx": Field,
  "components/examples/field-form.tsx": FieldForm,
  "components/examples/field-label.tsx": FieldLabel,
  "components/examples/field-required.tsx": FieldRequired,
  "components/examples/field-states.tsx": FieldStates,
  "components/examples/input.tsx": Input,
  "components/examples/input-action.tsx": InputAction,
  "components/examples/input-sizes.tsx": InputSizes,
  "components/examples/input-states.tsx": InputStates,
  "components/examples/input-types.tsx": InputTypes,
  "components/examples/select.tsx": Select,
  "components/examples/select-states.tsx": SelectStates,
  "components/examples/checkbox.tsx": Checkbox,
  "components/examples/checkbox-card.tsx": CheckboxCard,
  "components/examples/checkbox-description.tsx": CheckboxDescription,
  "components/examples/checkbox-disabled.tsx": CheckboxDisabled,
  "components/examples/checkbox-indeterminate.tsx": CheckboxIndeterminate,
  "components/examples/checkbox-multiple.tsx": CheckboxMultiple,
  "components/examples/checkbox-states.tsx": CheckboxStates,
  "components/examples/switch.tsx": Switch,
  "components/examples/switch-async.tsx": SwitchAsync,
  "components/examples/switch-controlled.tsx": SwitchControlled,
  "components/examples/switch-description.tsx": SwitchDescription,
  "components/examples/switch-settings.tsx": SwitchSettings,
  "components/examples/switch-states.tsx": SwitchStates,

  "components/examples/animated-numbers.tsx": AnimatedNumbers,
  "components/examples/tabs.tsx": Tabs,
  "components/examples/tabs-controlled.tsx": TabsControlled,
  "components/examples/tabs-disabled.tsx": TabsDisabled,
  "components/examples/tabs-icons.tsx": TabsIcons,
  "components/examples/tabs-settings.tsx": TabsSettings,
  "components/examples/tabs-underline.tsx": TabsUnderline,
  "components/examples/tabs-variants.tsx": TabsVariants,
  "components/examples/button.tsx": Button,
  "components/examples/button-appearance.tsx": ButtonAppearance,
  "components/examples/button-async.tsx": ButtonAsync,
  "components/examples/button-disabled.tsx": ButtonDisabled,
  "components/examples/button-form.tsx": ButtonForm,
  "components/examples/button-icons.tsx": ButtonIcons,
  "components/examples/button-link.tsx": ButtonLink,
  "components/examples/button-pending.tsx": ButtonPending,
  "components/examples/button-rounded.tsx": ButtonRounded,
  "components/examples/button-sizes.tsx": ButtonSizes,
  "components/examples/dialog.tsx": Dialog,
  "components/examples/dialog-async.tsx": DialogAsync,
  "components/examples/dialog-confirmation.tsx": DialogConfirmation,
  "components/examples/dialog-controlled.tsx": DialogControlled,
  "components/examples/dialog-form.tsx": DialogForm,
  "components/examples/dialog-scrollable.tsx": DialogScrollable,
  "components/examples/contribution-graph.tsx": ContributionGraph,
  "components/examples/expandable-card.tsx": ExpandableCard,
  "components/examples/keyboard-shortcut.tsx": KeyboardShortcut,
  "components/examples/keyboard-shortcut-with-sound.tsx":
    KeyboardShortcutWithSound,
  "components/examples/magnetic-button.tsx": MagneticButton,
  "components/examples/proximity-nav.tsx": ProximityNav,
  "components/examples/rail-nav.tsx": RailNav,
  "components/examples/rail-nav-compact.tsx": RailNavCompact,
  "components/examples/accordion.tsx": Accordion,
  "components/examples/accordion-multiple.tsx": AccordionMultiple,
  "components/examples/accordion-controlled.tsx": AccordionControlled,
  "components/examples/accordion-guide.tsx": AccordionGuide,
  "components/examples/collapsible.tsx": Collapsible,
  "components/examples/collapsible-controlled.tsx": CollapsibleControlled,
  "components/examples/collapsible-custom-trigger.tsx":
    CollapsibleCustomTrigger,
  "components/examples/collapsible-diagnostics.tsx": CollapsibleDiagnostics,
  "components/examples/scroll-area.tsx": ScrollArea,
  "components/examples/scroll-area-horizontal.tsx": ScrollAreaHorizontal,
  "components/examples/scroll-area-both-axes.tsx": ScrollAreaBothAxes,
  "components/examples/scroll-area-latest.tsx": ScrollAreaLatest,
  "components/examples/slider.tsx": Slider,
  "components/examples/slider-range.tsx": SliderRange,
  "components/examples/slider-states.tsx": SliderStates,
  "components/examples/slider-vertical.tsx": SliderVertical,
  "components/examples/slider-scrub.tsx": SliderScrub,
  "components/examples/progress.tsx": Progress,
  "components/examples/progress-states.tsx": ProgressStates,
  "components/examples/progress-files.tsx": ProgressFiles,
  "components/examples/progress-workflow.tsx": ProgressWorkflow,
} satisfies Record<PreviewSource, ComponentType>;

export const publishedComponents: readonly ComponentCatalogEntry[] =
  componentCatalog.filter((item) => item.status === "published");

export function getComponentDefinition(slug: string) {
  return publishedComponents.find((item) => item.slug === slug);
}

export function getComponentPreview(slug: string) {
  for (const item of publishedComponents) {
    const example = item.examples.find(
      (example) => `${item.slug}--${example.id}` === slug,
    );
    const source = item.slug === slug ? item.preview : example?.source;
    if (source && source in previews) {
      return {
        item,
        example,
        Preview: previews[source as keyof typeof previews],
      };
    }
  }
}

export function getComponentPreviewSlugs(): string[] {
  return publishedComponents.flatMap((item) => [
    item.slug,
    ...item.examples.map((example) => `${item.slug}--${example.id}`),
  ]);
}
