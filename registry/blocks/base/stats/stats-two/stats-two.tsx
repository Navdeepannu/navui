import type { ReactNode } from "react";

import { DottedWorldMap } from "@/registry/illustrations/dotted-world-map";
import { GrowthSparkline } from "@/registry/illustrations/growth-sparkline";
import { UptimeTracker } from "@/registry/illustrations/uptime-tracker";

type Metric = {
  id: string;
  label: string;
  value: string;
  detail?: string;
  illustration?: ReactNode;
};

type StatsTwoProps = {
  title?: string;
  description?: string;
  metrics?: readonly Metric[];
};

const defaultMetrics: readonly Metric[] = [
  {
    id: "uptime",
    label: "Uptime",
    value: "99.9%",
    illustration: <UptimeTracker label="" className="w-full max-w-60" />,
  },
  {
    id: "reach",
    label: "Countries reached",
    value: "150+",
    illustration: (
      <DottedWorldMap
        color="#a1a1aa"
        markerColor="#10b981"
        markers={[
          {
            latitude: 43.65,
            longitude: -79.38,
            label: "Toronto",
          },
          {
            latitude: 51.5,
            longitude: -0.12,
            label: "London",
          },
          {
            latitude: 1.35,
            longitude: 103.8,
            label: "Singapore",
          },
        ]}
        connections={[
          [0, 1],
          [1, 2],
        ]}
        pulse
        className="w-full"
      />
    ),
  },
  {
    id: "growth",
    label: "Active users",
    value: "24k+",
    illustration: (
      <GrowthSparkline label="" className="w-full max-w-60 text-chart-2" />
    ),
  },
];

export default function StatsTwo({
  title = "By the numbers",
  description,
  metrics = defaultMetrics,
}: StatsTwoProps = {}) {
  return (
    <section className="bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        {(title || description) && (
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5 sm:mb-12">
            {title && (
              <h2 className="text-4xl font-normal tracking-tight text-balance sm:text-5xl">
                {title}
              </h2>
            )}

            {(description || metrics === defaultMetrics) && (
              <p className="max-w-sm leading-relaxed text-muted-foreground">
                {description || "Example metrics"}
              </p>
            )}
          </div>
        )}

        {metrics.length > 0 && (
          <dl className="grid gap-px border-y border-border bg-border md:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">
            {metrics.map((metric) => (
              <div
                key={metric.id}
                className="flex min-w-0 flex-col bg-background p-6 sm:p-8"
              >
                <dt className="text-sm font-medium text-muted-foreground">
                  {metric.label}
                </dt>

                <dd className="wrap-break-words mt-4 text-5xl leading-none font-normal tracking-tighter tabular-nums sm:text-6xl">
                  {metric.value}
                </dd>

                {metric.detail && (
                  <dd className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {metric.detail}
                  </dd>
                )}

                {metric.illustration && (
                  <dd className="mt-auto pt-10">
                    <div className="flex h-28 items-center justify-center">
                      {metric.illustration}
                    </div>
                  </dd>
                )}
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
