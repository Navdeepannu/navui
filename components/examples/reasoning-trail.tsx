"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import {
  ReasoningTrail,
  type ReasoningStep,
} from "@/registry/components/reasoning-trail";

const stages = [
  {
    id: "context",
    title: "Read the project brief",
    detail:
      "Use the supplied brief to identify the audience, constraints, and requested outcome.",
  },
  {
    id: "sources",
    title: "Compare available evidence",
    detail:
      "Check the supplied notes for conflicting requirements. Keep unresolved assumptions visible.",
  },
  {
    id: "draft",
    title: "Prepare a reviewable draft",
    detail:
      "Summarize the evidence and outline the next actions for a person to review.",
  },
];
export default function ReasoningTrailExample() {
  const [completed, setCompleted] = useState(1);
  const [failed, setFailed] = useState(false);
  const steps: ReasoningStep[] = stages.map((step, index) => ({
    ...step,
    status:
      index < completed
        ? "complete"
        : index === completed
          ? failed
            ? "error"
            : "running"
          : "pending",
  }));
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <ReasoningTrail
        label="Prepare a project brief"
        steps={steps}
        actions={
          <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
            Local simulation
          </span>
        }
      />
      <div className="flex flex-wrap gap-2">
        <Button
          focusableWhenDisabled
          disabled={completed === stages.length}
          onClick={() => {
            if (failed) setFailed(false);
            else setCompleted(completed + 1);
          }}
        >
          {failed ? "Retry step" : "Complete next step"}
        </Button>
        <Button
          variant="outline"
          focusableWhenDisabled
          disabled={failed || completed === stages.length}
          onClick={() => setFailed(true)}
        >
          Simulate failure
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setCompleted(0);
            setFailed(false);
          }}
        >
          Reset
        </Button>
      </div>
      <p className="text-xs leading-5 text-muted-foreground">
        Expand any step to inspect its explanation. This preview uses authored
        task summaries and makes no model requests.
      </p>
    </div>
  );
}
