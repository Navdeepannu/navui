import type { ComponentProps } from "react";
import { cn } from "cn";

import { ActivityMatrix } from "@/registry/illustrations/activity-matrix";
import { LatencyVisualization } from "@/registry/illustrations/latency-visualization";
import { RevisionCyclesIllustration } from "@/registry/illustrations/revision-cycles";

export type ContentSectionFourContent = {
  eyebrow: string;
  heading: string;
  description: string;
};
export type ContentSectionFourMetric = { value: string; label: string };
export type ContentSectionFourProps = Omit<
  ComponentProps<"section">,
  "children" | "content"
> & {
  content?: ContentSectionFourContent;
  metric?: ContentSectionFourMetric;
  outputs?: readonly string[];
};

const defaultContent = {
  eyebrow: "Workflow",
  heading: "Make each iteration count.",
  description: "Keep feedback, activity, and progress in one shared rhythm.",
};

export default function BentoGridThree({
  className,
  content = defaultContent,
  metric,
  outputs,
  ...props
}: ContentSectionFourProps) {
  return (
    <section
      data-slot="content-section-four"
      className={cn(
        "bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24",
        className,
      )}
      {...props}
    >
      <div className="mx-auto max-w-6xl">
        <header className="max-w-xl">
          <p className="mb-4 text-sm text-muted-foreground">
            {content.eyebrow}
          </p>
          <h2 className="text-4xl font-normal tracking-tight text-balance sm:text-5xl">
            {content.heading}
          </h2>
          <p className="mt-4 text-muted-foreground">{content.description}</p>
        </header>
        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-[1fr_1.15fr]">
          <div className="min-w-0 bg-background lg:row-span-2">
            <RevisionCyclesIllustration />
          </div>
          <article className="flex min-w-0 flex-col justify-between gap-6 bg-muted p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h3 className="text-xl font-normal tracking-tight">
                {metric?.label ?? "Quicker feedback"}
              </h3>
              {metric ? (
                <p className="mt-2 text-3xl tabular-nums">{metric.value}</p>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  See changes as they happen.
                </p>
              )}
            </div>
            <LatencyVisualization
              label=""
              className="w-full max-w-60 text-chart-2 sm:w-1/2"
            />
          </article>
          <article className="flex min-w-0 flex-col justify-between gap-6 bg-background p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h3 className="text-xl font-normal tracking-tight">
                Visible progress
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Follow activity across the work.
              </p>
              {outputs && outputs.length > 0 && (
                <ul className="mt-3 grid gap-1 text-sm text-muted-foreground">
                  {outputs.map((output) => (
                    <li key={output}>{output}</li>
                  ))}
                </ul>
              )}
            </div>
            <ActivityMatrix
              label=""
              className="w-full max-w-60 text-chart-2 sm:w-1/2"
            />
          </article>
        </div>
      </div>
    </section>
  );
}
