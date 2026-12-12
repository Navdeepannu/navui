# Feature Section One

Capture, Coordinate, and Release keep the existing workflow illustrations and
responsive composition. The canonical `base-feature-section-one` item uses Base UI
Tabs; `base-feature-section-one-ui-sdk` uses UI SDK Tabs. Both install the same
shared presentation file. No documentation helpers or agent bridge are distributed.

## Installation

```bash
pnpm dlx shadcn add @navui/base-feature-section-one
# Or choose the UI SDK implementation:
pnpm dlx shadcn add @navui/base-feature-section-one-ui-sdk
```

The original item declares `@base-ui/react`, `cn`, and `motion`. The SDK item
declares the pinned SDK packages, `cn`, and `motion`, without Base UI or Radix.
The importing project must already configure Tailwind and semantic theme tokens.

## Content and artwork

Both entrypoints preserve `ExpandableFeaturesProps`, `ExpandableFeature`,
`IllustrationName`, `FeatureIllustrationProps`, `expandableFeatures`, and the three
named illustration exports. Existing imports and the original registry name remain
valid. Customize the heading, eyebrow, section description, items, and initial
selection through the existing props. Empty items render nothing; an unavailable
initial or removed selection falls back to the first remaining item.

Items now accept an optional `description`, rendered as a readable panel caption.
Illustrations are decorative; describe the feature's purpose in the caption rather
than requiring someone to infer it from the drawing.

The default decorative backgrounds retain the three existing externally hosted
`https://p1r7j2dwef.ufs.sh/` assets. They require network access. They are CSS
backgrounds and do not require a Next.js image configuration. Consumers can supply
self-hosted URLs, or omit `backgroundImage` entirely for a semantic muted backdrop.
The illustrations, captions, and controls work without loading those images.

```tsx
<FeatureSectionOne
  items={expandableFeatures.map(({ backgroundImage, ...item }) => item)}
/>
```

## Selection and motion

The primitive provider owns selection, focus, ARIA relationships, and keyboard
navigation. Each feature has its own labelled panel. Up/Down navigate the vertical
list on mobile and desktop; Left/Right navigate its horizontal tablet layout
(640–1023 px). Home/End select the first/last feature. Tab enters the selected panel.
Native pointer activation also works without hover. Focus stays visible when a
feature becomes selected.

**Automatic cycling now defaults to `false`.** This deliberately changes the old
default, so visitors can read at their own pace. Set `autoPlay` explicitly to retain
cycling. `interval` remains milliseconds and defaults to 8000; invalid values fall
back to 8000 and values below 1000 are clamped to 1000.

When enabled, a visible Pause/Play button controls cycling. Hover, focus anywhere
inside the section, and a hidden document pause it temporarily. Choosing a feature
stops cycling until Play is requested. After a temporary pause, the current feature
gets a full interval. The timer indicator follows the actual cycling state.

Reduced motion disables cycling and the panel fade, including when the preference
changes while the component is mounted. The pause control explains this state.
Without reduced motion, a panel uses a short 150 ms opacity fade. Static selection
feedback remains visible in both modes.

See [the roadmap](roadmap.md) for verification evidence and remaining release work.
