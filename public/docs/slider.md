# Slider

Adjust a number or range with accessible thumbs, keyboard controls and native form values.

Documentation: https://navui.dev/components/slider

Registry: https://navui.dev/r/slider.json

Preview: https://navui.dev/preview/components/slider

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/slider

```

## Usage

import { Slider, SliderControl, SliderTrack, SliderIndicator, SliderThumb, SliderValue } from "@/components/navui/slider";

export function Volume() {
  return <Slider defaultValue={60} aria-label="Volume">
    <SliderValue />
    <SliderControl><SliderTrack>
      <SliderIndicator /><SliderThumb aria-label="Volume" />
    </SliderTrack></SliderControl>
  </Slider>;
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

Name a single thumb through FieldLabel or aria-label. For ranges, name the group and each indexed thumb separately. Field-based examples use NavUI Field.

Scalar values stay numbers and ranges stay arrays. Use value/onValueChange for controlled state or defaultValue for uncontrolled state. details.cancel() can veto a change; onValueCommit reports the end of an interaction.

The native range input inside each thumb owns focus. Arrow keys, Shift/largeStep, Page Up/Down and Home/End are SDK-owned, including RTL and vertical behavior. The thumb uses a rounded 2px has-focus-visible ring.

Disabled sliders are not focusable or submitted. Read-only sliders remain focusable and submitted. Named scalar values submit as numbers and ranges as start/end strings; uncontrolled defaults reset through SDK.

The thin track and 16px thumb remain visually compact. The shared control is 32px high, or 44px on coarse pointers, with reserved endpoint space. SDK nearest-thumb handling stays intact without overlapping pseudo-element thumb targets. Thumb positions never transition during dragging; only the optional hint animates.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
