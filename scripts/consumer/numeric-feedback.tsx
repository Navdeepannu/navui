"use client";

import { useState } from "react";

import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/registry/components/progress";
import {
  createSliderController,
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@/registry/components/slider";

export default function NumericConsumer() {
  const [volume, setVolume] = useState(40);
  const [range, setRange] = useState<number[]>([20, 80]);
  const [committed, setCommitted] = useState<number[]>([20, 80]);
  const [controller] = useState(createSliderController<number[]>);
  return (
    <main>
      <h1>Independent numeric control and feedback consumer</h1>
      <form>
        <Slider<number>
          value={volume}
          onValueChange={(value, details) => {
            if (value > 90) details.cancel();
            else setVolume(value);
          }}
          name="volume"
          aria-label="Preview volume"
        >
          <SliderValue />
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb aria-label="Preview volume" />
            </SliderTrack>
          </SliderControl>
        </Slider>
        <Slider<number[]>
          controller={controller}
          value={range}
          onValueChange={setRange}
          onValueCommit={setCommitted}
          name="budget"
          aria-label="Budget range"
          minStepsBetweenThumbs={2}
        >
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb index={0} aria-label="Minimum budget" />
              <SliderThumb index={1} aria-label="Maximum budget" />
            </SliderTrack>
          </SliderControl>
        </Slider>
        <p>Committed budget: {committed.join("–")}</p>
      </form>
      <Progress
        value={3}
        max={12}
        getValueLabel={(value) => `${value} of 12 files`}
      >
        <ProgressLabel>Preparing files</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <Progress value={null}>
        <ProgressLabel>Connecting to export service</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </main>
  );
}
