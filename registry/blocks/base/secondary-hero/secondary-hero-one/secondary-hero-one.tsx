import { Badge } from "@/components/ui/badge";

type Release = { id: string; version: string; title: string; href?: string };
const defaultReleases: readonly Release[] = [
  { id: "review", version: "2.8", title: "Environment review queues" },
  { id: "history", version: "2.7", title: "Portable change history" },
  { id: "access", version: "2.6", title: "Scoped reviewer access" },
];
export default function ReleaseArchiveIntro({
  title = "Every change, in context.",
  description = "Follow what shipped, why it changed and what your team should do next.",
  releases = defaultReleases,
}: {
  title?: string;
  description?: string;
  releases?: readonly Release[];
} = {}) {
  return (
    <section className="bg-background px-5 py-16 wrap-anywhere text-foreground sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="mb-5 flex items-center gap-3 text-sm font-medium text-muted-foreground">
            <span className="h-px w-8 bg-current" /> Release archive
          </p>
          <h2 className="max-w-[12ch] text-5xl leading-[0.98] tracking-tight text-pretty [overflow-wrap:anywhere] sm:text-6xl lg:text-7xl">
            {title}
          </h2>
          <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
        {releases.length > 0 && (
          <div className="relative isolate min-w-0 rounded-3xl border border-border bg-muted/60 p-5 sm:p-10">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 rounded-[inherit] bg-[repeating-linear-gradient(135deg,transparent_0_13px,var(--border)_13px_14px)] [mask-image:linear-gradient(to_bottom_right,black,transparent_75%)] opacity-70"
            />
            <div className="rounded-xl border border-border bg-card shadow-sm">
              <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-5">
                <span className="text-sm font-medium">Change log</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {releases.length} entries
                </span>
              </div>
              <ul className="divide-y divide-border">
                {releases.map(({ id, version, title, href }) => (
                  <li
                    key={id}
                    className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-3 px-4 py-4 sm:px-5"
                  >
                    <Badge
                      variant="outline"
                      className="max-w-24 [overflow-wrap:anywhere] whitespace-normal"
                    >
                      v{version}
                    </Badge>
                    {href ? (
                      <a
                        href={href}
                        className="rounded-sm font-medium [overflow-wrap:anywhere] hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {title} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span className="font-medium [overflow-wrap:anywhere]">
                        {title}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
