"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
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

export default function SliderStates() {
  const [value, setValue] = useState(40);
  const [saved, setSaved] = useState(40);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field>
        <Slider
          value={value}
          onValueChange={setValue}
          onValueCommit={setSaved}
          step={5}
          largeStep={20}
          name="preview-quality"
        >
          <div className="flex items-center justify-between gap-3">
            <FieldLabel>Preview quality</FieldLabel>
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
          Committed quality: {saved}. Changes commit when the key or pointer is
          released.
        </FieldDescription>
      </Field>
      <Field>
        <Slider defaultValue={50} disabled>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel>Managed setting · disabled</FieldLabel>
            <SliderValue />
          </div>
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </Field>
      <Field>
        <Slider defaultValue={75} readOnly>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel>Workspace default · read only</FieldLabel>
            <SliderValue />
          </div>
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </Field>
      <div>
        <Button
          variant="outline"
          onClick={() => {
            setValue(40);
            setSaved(40);
          }}
        >
          Reset preview quality
        </Button>
      </div>
    </div>
  );
}
