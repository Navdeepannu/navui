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

export default function ReviewPosition() {
  return (
    <Field className="w-full max-w-sm">
      <Slider
        defaultValue={45}
        max={120}
        step={1}
        format={(value) => `${value} seconds`}
      >
        <div className="flex items-center justify-between gap-3">
          <FieldLabel>Review position</FieldLabel>
          <SliderValue />
        </div>
        <div className="pt-8">
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb className="group/review-thumb">
                {(state) => (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 translate-y-1 rounded-sm bg-foreground px-2 py-1 text-[13px] leading-5 whitespace-nowrap text-background opacity-0 group-has-[:focus-visible]/review-thumb:translate-y-0 group-has-[:focus-visible]/review-thumb:opacity-100 group-data-dragging/review-thumb:translate-y-0 group-data-dragging/review-thumb:opacity-100 motion-safe:transition-[opacity,translate] motion-safe:duration-150"
                  >
                    {state.thumbValue}s
                  </span>
                )}
              </SliderThumb>
            </SliderTrack>
          </SliderControl>
        </div>
      </Slider>
      <FieldDescription>
        A position hint stays near the active thumb while dragging or using the
        keyboard.
      </FieldDescription>
    </Field>
  );
}
