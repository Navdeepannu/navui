import type { ReactNode } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ReviewView = {
  id: string;
  label: string;
  title: string;
  detail: string;
  illustration?: ReactNode;
  fields: readonly (readonly [string, string])[];
};
const defaultViews: readonly ReviewView[] = [
  {
    id: "evidence",
    label: "Evidence",
    title: "Inspect the exact build.",
    detail:
      "Review the revision and its test evidence before opening the approval queue.",
    fields: [
      ["Revision", "f9b32a1"],
      ["Checks", "Type check, tests and build"],
      ["Artifact", "preview-web.tar"],
    ],
  },
  {
    id: "approval",
    label: "Approval",
    title: "Know who can sign off.",
    detail:
      "Make ownership visible before a change reaches a protected environment.",
    fields: [
      ["Owner", "Platform team"],
      ["Review", "One independent reviewer"],
      ["Decision", "Ready for review"],
    ],
  },
  {
    id: "rollout",
    label: "Rollout",
    title: "Release by environment.",
    detail:
      "Use staging to verify the deployment before promoting the same artifact.",
    fields: [
      ["First target", "Staging"],
      ["Promotion", "Production after review"],
      ["Recovery", "Previous approved revision"],
    ],
  },
];
export default function ReviewLens({
  title = "See what each reviewer sees.",
  views = defaultViews,
}: {
  title?: string;
  views?: readonly ReviewView[];
} = {}) {
  return (
    <section className="bg-background px-5 py-16 wrap-anywhere text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-[20ch] text-3xl font-medium tracking-tight text-balance sm:text-5xl">
          {title}
        </h2>
        {views.length > 0 && (
          <Tabs defaultValue={views[0].id} className="mt-8 sm:mt-12">
            <div className="min-w-0 overflow-x-auto px-1 py-2">
              <TabsList
                variant="line"
                aria-label="Release feature views"
                className="w-max max-w-none justify-start"
              >
                {views.map((view) => (
                  <TabsTrigger
                    key={view.id}
                    value={view.id}
                    className="min-h-10 max-w-52 [overflow-wrap:anywhere] whitespace-normal"
                  >
                    {view.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            {views.map((view) => (
              <TabsContent
                key={view.id}
                value={view.id}
                className="group min-w-0"
              >
                <div className="grid min-w-0 grid-cols-1 gap-6 border-t border-border py-6 group-focus-visible:outline-2 group-focus-visible:outline-ring sm:py-9 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
                  <div>
                    <h3 className="text-2xl font-medium tracking-tight text-balance">
                      {view.title}
                    </h3>
                    <p className="mt-3 max-w-[33ch] leading-relaxed text-muted-foreground">
                      {view.detail}
                    </p>
                  </div>
                  <div className="relative isolate min-w-0 overflow-hidden rounded-2xl border border-border bg-muted/50 p-4 sm:p-7">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [mask-image:linear-gradient(black,transparent)] [background-size:12px_12px]"
                    />
                    {view.illustration ??
                      (view.fields.length > 0 && (
                        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 20 20"
                              fill="none"
                              stroke="currentColor"
                              className="size-4 shrink-0 text-chart-2"
                            >
                              <path d="M3 4h14v12H3zM3 8h14m-9 0v8" />
                            </svg>
                            <span className="min-w-0 text-sm font-medium [overflow-wrap:anywhere]">
                              {view.label}
                            </span>
                          </div>
                          <dl className="divide-y divide-border px-4">
                            {view.fields.map(([label, value], i) => (
                              <div
                                key={`${label}-${i}`}
                                className="grid gap-1 py-3 text-sm [overflow-wrap:anywhere] sm:grid-cols-[1fr_1.4fr] sm:gap-3"
                              >
                                <dt className="text-muted-foreground">
                                  {label}
                                </dt>
                                <dd className="font-medium">{value}</dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                      ))}
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </section>
  );
}
