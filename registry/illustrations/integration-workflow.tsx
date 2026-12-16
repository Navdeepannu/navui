import { cn } from "cn";
import { Check, LoaderCircle } from "lucide-react";

import { GithubLogo, LinearLogo, VercelLogo, SlackLogo } from "@/components/ui/svgs";

const integrations = [
  {
    name: "GitHub",
    icon: GithubLogo,
    description: "Pull request opened",
    completed: true,
  },
  {
    name: "Linear",
    icon: LinearLogo,
    description: "Updating issue",
    completed: false,
  },
  {
    name: "Slack",
    icon: SlackLogo,
    description: "Notify team",
    completed: false,
  },
];

export function IntegrationWorkflowIllustration({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative h-64 w-full min-w-0 overflow-hidden rounded-sm border border-border bg-background sm:h-80",
        className,
      )}
    >
      <div className="absolute inset-x-0 top-0 mx-auto h-full max-w-md overflow-hidden mask-[linear-gradient(to_bottom,black_0%,black_48%,transparent_96%)] px-4 pt-8 sm:px-8 sm:pt-12">
        {/* Workspace */}
        <div className="relative z-10 inline-flex h-9 max-w-full items-center gap-2.5 rounded-full border border-border bg-card px-3.5 text-sm shadow-xs dark:shadow-none">
          <VercelLogo className="size-4 shrink-0" />

          <span className="truncate font-mono text-xs text-muted-foreground">
            workspace/project
          </span>

          <span className="h-4 w-px shrink-0 bg-border" />

          <span className="shrink-0 font-medium">workflows</span>
        </div>

        {/* Workflow */}
        <div className="flex flex-col gap-5 pt-5">
          {integrations.map((item, index) => (
            <div
              key={item.name}
              className="relative min-w-0 [--step:24px] sm:[--step:32px]"
              style={{
                marginLeft: `calc(var(--step) * ${index + 1})`,
              }}
            >
              {/* Connector */}
              <div className="pointer-events-none absolute -top-5 left-[calc(12px-var(--step))] h-9.5 w-[calc(var(--step)-12px)] rounded-bl-[14px] border-b border-l border-border" />

              {/* Integration */}
              <div className="relative z-10 inline-flex h-9 max-w-full items-center gap-2.5 rounded-full border border-border bg-card px-3.5 shadow-xs dark:shadow-none">
                <item.icon className="size-4 shrink-0" />

                <span className="min-w-0 truncate text-sm font-medium tracking-tight">
                  {item.name}
                </span>

                <span className="min-w-0 truncate text-sm text-muted-foreground">
                  {item.description}
                </span>

                {item.completed ? (
                  <span className="ml-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Check className="size-3" strokeWidth={2.5} />
                  </span>
                ) : (
                  <LoaderCircle className="ml-0.5 size-4 shrink-0 text-muted-foreground/60" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
