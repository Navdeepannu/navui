"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "cn";
import {
  CheckIcon,
  CircleIcon,
  LoaderCircleIcon,
  OctagonAlertIcon,
} from "lucide-react";

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "./collapsible";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "./progress";

export type ReasoningStep = {
  id: string;
  title: string;
  status: "pending" | "running" | "complete" | "error";
  detail: ReactNode;
};
export type ReasoningTrailProps = Omit<
  ComponentProps<"section">,
  "children"
> & {
  steps: readonly ReasoningStep[];
  label?: string;
  headingLevel?: 2 | 3 | 4;
  variant?: "default" | "plain";
  actions?: ReactNode;
};

const statusLabels = {
  pending: "Queued",
  running: "In progress",
  complete: "Complete",
  error: "Needs attention",
};

export function ReasoningTrail({
  steps,
  label = "Reasoning trail",
  actions,
  variant = "default",
  headingLevel = 2,
  className,
  ...props
}: ReasoningTrailProps) {
  const titleId = useId();
  const Heading = headingLevel === 4 ? "h4" : headingLevel === 3 ? "h3" : "h2";
  const completed = steps.filter((step) => step.status === "complete").length;
  const failed = steps.some((step) => step.status === "error");
  const running = steps.some((step) => step.status === "running");
  const summary = !steps.length
    ? "No steps yet"
    : failed
      ? "Review needed"
      : completed === steps.length
        ? "Complete"
        : running
          ? "In progress"
          : "Ready";
  return (
    <section
      aria-labelledby={titleId}
      {...props}
      className={cn(
        "w-full min-w-0",
        variant === "plain"
          ? "text-foreground"
          : "rounded-xl border border-border bg-card text-card-foreground",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-5">
        <div className="flex min-w-0 flex-col gap-1">
          <Heading id={titleId} className="text-sm font-semibold wrap-anywhere">
            {label}
          </Heading>
          <p
            role="status"
            className="text-[13px] leading-5 text-muted-foreground"
          >
            {summary} · {completed} of {steps.length} steps
          </p>
        </div>
        {actions}
      </div>
      {steps.length ? (
        <>
          <div className="px-5 pt-4">
            <Progress value={completed} max={steps.length}>
              <ProgressLabel>Task progress</ProgressLabel>
              <ProgressValue />
              <ProgressTrack>
                <ProgressIndicator />
              </ProgressTrack>
            </Progress>
          </div>
          <ol className="p-5">
            {steps.map((step, index) => {
              const Icon =
                step.status === "complete"
                  ? CheckIcon
                  : step.status === "running"
                    ? LoaderCircleIcon
                    : step.status === "error"
                      ? OctagonAlertIcon
                      : CircleIcon;
              return (
                <li
                  key={step.id}
                  className="relative flex gap-3 pb-4 last:pb-0"
                >
                  {index !== steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute start-2.5 top-7 bottom-0 w-px bg-border"
                    />
                  )}
                  <span
                    className={cn(
                      "mt-1.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground",
                      step.status === "error" &&
                        "bg-destructive/10 text-destructive",
                      step.status === "complete" &&
                        "bg-primary text-primary-foreground",
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        "size-3.5",
                        step.status === "running" && "motion-safe:animate-spin",
                      )}
                    />
                  </span>
                  <Collapsible className="min-w-0 flex-1">
                    <CollapsibleTrigger className="w-full">
                      <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <span className="wrap-anywhere text-foreground">
                          {step.title}
                        </span>
                        <span className="text-xs font-normal text-muted-foreground">
                          {statusLabels[step.status]}
                        </span>
                      </span>
                    </CollapsibleTrigger>
                    <CollapsiblePanel>{step.detail}</CollapsiblePanel>
                  </Collapsible>
                </li>
              );
            })}
          </ol>
        </>
      ) : (
        <p className="p-5 text-sm text-muted-foreground">
          Steps will appear when the task starts.
        </p>
      )}
    </section>
  );
}
