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

export default function ExportProgress() {
  const [value, setValue] = useState(40);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Progress value={value}>
        <ProgressLabel>Preparing export</ProgressLabel>
        <ProgressValue />
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setValue((current) => Math.min(current + 20, 100))}
          disabled={value === 100}
        >
          Advance export
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setValue(0)}>
          Reset export
        </Button>
      </div>
      <p className="text-[13px] leading-5 text-muted-foreground">
        Local demonstration controls update the reported task progress.
      </p>
    </div>
  );
}
