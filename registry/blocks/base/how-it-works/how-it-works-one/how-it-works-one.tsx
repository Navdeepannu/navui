import { Badge } from "@/components/ui/badge";

type Step = { id: string; title: string; detail: string; output: string };
const defaultSteps: readonly Step[] = [
  {
    id: "connect",
    title: "Connect a repository",
    detail:
      "Choose a branch and the environment that receives its preview builds.",
    output: "A release source",
  },
  {
    id: "verify",
    title: "Verify the revision",
    detail:
      "Run your checks and collect the results next to the artifact they validated.",
    output: "A reviewable build",
  },
  {
    id: "promote",
    title: "Promote the artifact",
    detail:
      "Approve the verified artifact before it moves into the protected environment.",
    output: "An auditable deployment",
  },
];
export default function ReleaseSequence({
  title = "From commit to controlled release.",
  steps = defaultSteps,
}: {
  title?: string;
  steps?: readonly Step[];
} = {}) {
  return (
    <section className="bg-background px-5 py-16 wrap-anywhere text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-[18ch] text-4xl tracking-tight text-balance sm:text-6xl">
          {title}
        </h2>
        {steps.length > 0 && (
          <ol className="mt-10 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.id}
                className="min-w-0 border-t border-border pt-5 [overflow-wrap:anywhere]"
              >
                <div className="relative isolate flex min-h-24 items-center overflow-hidden rounded-t-lg bg-muted/50 px-5">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:9px_9px]"
                  />
                  <span
                    aria-hidden="true"
                    className="grid size-12 place-items-center rounded-lg border border-border bg-background font-mono text-xl tabular-nums shadow-xs"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 border-t border-dashed border-muted-foreground/40"
                  />
                  <span aria-hidden="true" className="text-muted-foreground">
                    →
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-medium tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  {step.detail}
                </p>
                <Badge
                  variant="outline"
                  className="mt-4 h-auto max-w-full whitespace-normal"
                >
                  {step.output}
                </Badge>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
