import { Badge } from "@/components/ui/badge";

type DeploymentEvent = {
  id: string;
  time: string;
  title: string;
  detail: string;
};
const defaultEvents: readonly DeploymentEvent[] = [
  {
    id: "validation",
    time: "10:42",
    title: "Artifact validated",
    detail: "Web build and integration checks passed.",
  },
  {
    id: "review",
    time: "10:48",
    title: "Change approved",
    detail: "Platform reviewer signed off on this revision.",
  },
  {
    id: "rollout",
    time: "10:51",
    title: "Staging healthy",
    detail: "Health checks passed after rollout.",
  },
];
export default function DeploymentInspector({
  title = "Open a deployment. See the whole story.",
  revision = "f9b32a1",
  environment = "Staging",
  events = defaultEvents,
}: {
  title?: string;
  revision?: string;
  environment?: string;
  events?: readonly DeploymentEvent[];
} = {}) {
  return (
    <section className="bg-muted/45 px-5 py-16 wrap-anywhere text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-9 lg:grid-cols-[0.75fr_1.25fr]">
        <div className="lg:pt-9">
          <h2 className="max-w-[14ch] text-4xl tracking-tight text-balance sm:text-6xl">
            {title}
          </h2>
          <p className="mt-5 max-w-[34ch] leading-relaxed text-muted-foreground">
            See what ran, who approved it and when it reached the target
            environment.
          </p>
        </div>
        <div className="min-w-0 rounded-2xl border border-border bg-card shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/55 px-5 py-3 sm:px-7">
            <span className="flex items-center gap-2 text-sm font-medium">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                className="size-4"
              >
                <rect x="2" y="3" width="16" height="14" rx="2" />
                <path d="M2 7h16M6 11l2 2-2 2m4 0h4" />
              </svg>{" "}
              Deployment inspector
            </span>
            <Badge
              variant="outline"
              className="h-auto max-w-full [overflow-wrap:anywhere] whitespace-normal"
            >
              {environment}
            </Badge>
          </div>
          <div className="px-5 py-6 sm:px-7">
            <div className="flex flex-wrap items-baseline gap-x-3 border-b border-border pb-4">
              <h3 className="font-medium">Revision</h3>
              <code className="min-w-0 font-mono text-sm [overflow-wrap:anywhere] text-muted-foreground">
                {revision}
              </code>
            </div>
            {events.length ? (
              <ol className="mt-5">
                {events.map((event) => (
                  <li
                    key={event.id}
                    className="relative grid gap-x-4 gap-y-1 border-s border-border ps-4 pb-5 last:border-transparent last:pb-0 sm:grid-cols-[4.5rem_1fr]"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute start-0 top-1.5 size-2 -translate-x-1/2 rounded-full bg-chart-2 ring-4 ring-card rtl:translate-x-1/2"
                    />
                    <span className="font-mono text-xs leading-6 [overflow-wrap:anywhere] text-muted-foreground">
                      {event.time}
                    </span>
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <p className="text-sm leading-6 font-medium">
                        {event.title}
                      </p>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {event.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">
                No deployment events recorded.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
