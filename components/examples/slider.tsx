"use client";

import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/registry/components/field";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@/registry/components/slider";

export default function PreviewVolume() {
  return (
    <Field className="w-full max-w-sm">
      <Slider
        defaultValue={60}
        min={0}
        max={100}
        step={1}
        format={(value) => `${value}%`}
      >
        <div className="flex items-center justify-between gap-3">
          <FieldLabel>Preview volume</FieldLabel>
          <SliderValue />
        </div>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb />
          </SliderTrack>
        </SliderControl>
      </Slider>
      <FieldDescription>
        Adjust the volume for a preview notification.
      </FieldDescription>
    </Field>
  );
}
