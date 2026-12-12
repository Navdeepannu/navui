"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/registry/components/progress";

export default function FileProgress() {
  const [completed, setCompleted] = useState(3);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Progress
        value={completed}
        max={12}
        getValueLabel={(value) => `${value} of 12 files prepared`}
      >
        <ProgressLabel>Preparing project files</ProgressLabel>
        <ProgressValue>{(state) => `${state.value} / 12`}</ProgressValue>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <div>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            setCompleted((count) => (count === 12 ? 0 : count + 1))
          }
        >
          {completed === 12 ? "Start again" : "Prepare next file"}
        </Button>
      </div>
      <p className="text-[13px] leading-5 text-muted-foreground">
        The SDK calculates the fill from the 0–12 range and supplies a
        descriptive spoken value.
      </p>
    </div>
  );
}
