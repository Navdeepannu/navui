import type { MapLocation } from "@/registry/illustrations/dotted-world-map";
import { Globe } from "@/registry/illustrations/globe";

const exampleMetrics = [
  { value: "150+", label: "Countries reached" },
  { value: "24k+", label: "Active users" },
  { value: "120ms", label: "Response time" },
];

export default function StatsThree({
  metrics = exampleMetrics,
  heading = "Reach beyond borders",
  markers,
}: {
  heading?: string;
  metrics?: readonly { label: string; value: string }[];
  markers?: readonly MapLocation[];
} = {}) {
  const [primary, ...support] = metrics;
  return (
    <section className="bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          {metrics === exampleMetrics && (
            <p className="mb-4 text-sm text-muted-foreground">
              Example metrics
            </p>
          )}
          <h2 className="text-4xl font-normal tracking-tight text-balance sm:text-5xl">
            {heading}
          </h2>
          <dl className="mt-8 grid gap-6">
            {primary && (
              <div>
                <dt className="text-sm text-muted-foreground">
                  {primary.label}
                </dt>
                <dd className="mt-2 text-6xl font-normal tracking-tighter tabular-nums sm:text-7xl">
                  {primary.value}
                </dd>
              </div>
            )}
            {support.length > 0 && (
              <div className="flex flex-wrap gap-x-12 gap-y-4 border-t border-border pt-5">
                {support.map((metric) => (
                  <div key={metric.label}>
                    <dt className="text-sm text-muted-foreground">
                      {metric.label}
                    </dt>
                    <dd className="mt-1 text-2xl tabular-nums">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </div>
            )}
          </dl>
        </div>
        <Globe
          markers={markers}
          label=""
          className="mx-auto max-w-md text-chart-2"
        />
      </div>
    </section>
  );
}
