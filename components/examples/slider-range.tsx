"use client";

import { Slider, SliderControl, SliderTrack, SliderIndicator, SliderThumb, SliderValue } from "@/registry/components/slider";
import { Field, FieldLabel, FieldDescription } from "@/registry/components/field";

export default function PriceRange() {
  return (
    <Field className="w-full max-w-sm">
      <Slider defaultValue={[40, 160]} min={0} max={200} step={10} minStepsBetweenThumbs={2} format={{ style: "currency", currency: "CAD", maximumFractionDigits: 0 }} locale="en-CA">
        <div className="flex flex-wrap items-center justify-between gap-3"><FieldLabel>Budget range</FieldLabel><SliderValue /></div>
        <SliderControl><SliderTrack><SliderIndicator /><SliderThumb index={0} aria-label="Minimum budget" /><SliderThumb index={1} aria-label="Maximum budget" /></SliderTrack></SliderControl>
      </Slider>
      <FieldDescription>Choose a range in increments of $10, with at least $20 between the bounds.</FieldDescription>
    </Field>
  );
}
