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

const stages = ["Collect files", "Create archive", "Ready to download"];

export default function ExportWorkflow() {
  const [step, setStep] = useState(0);
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <Progress
        value={step}
        max={stages.length}
        getValueLabel={(value) => `${value} of 3 export stages complete`}
      >
        <ProgressLabel>Project export</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <ol className="grid gap-3 sm:grid-cols-3">
        {stages.map((stage, index) => (
          <li
            key={stage}
            aria-current={step === index ? "step" : undefined}
            className="flex flex-col gap-1 text-[13px] leading-5"
          >
            <span
              className={
                index < step
                  ? "font-medium text-foreground"
                  : "text-muted-foreground"
              }
            >
              {index < step ? "Completed" : `Step ${index + 1}`}
            </span>
            <span>{stage}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          onClick={() => setStep((current) => Math.min(current + 1, 3))}
          disabled={step === 3}
        >
          Complete next stage
        </Button>
        <Button size="sm" variant="outline" onClick={() => setStep(0)}>
          Restart export
        </Button>
      </div>
      <p className="text-[13px] leading-5 text-muted-foreground">
        Measured completion changes ease over 180ms; reduced motion updates the
        fill immediately.
      </p>
    </div>
  );
}
