import { ConnectedNodes } from "@/registry/illustrations/connected-nodes";
import { Globe } from "@/registry/illustrations/globe";
import { GrowthSparkline } from "@/registry/illustrations/growth-sparkline";
import { UptimeTracker } from "@/registry/illustrations/uptime-tracker";

type Evidence = { id: string; label: string; status: string };

export default function ReleaseControlsGrid({
  title = "Built to go further.",
  evidence,
  approval = "Connect the tools you already use.",
  recovery = "Keep the experience available as demand changes.",
}: {
  title?: string;
  evidence?: readonly Evidence[];
  approval?: string;
  recovery?: string;
} = {}) {
  return (
    <section className="bg-background px-5 py-16 wrap-anywhere text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-[18ch] text-4xl font-normal tracking-tight text-balance sm:text-5xl">
          {title}
        </h2>
        <div className="mt-9 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
          <article className="relative flex min-h-92 flex-col justify-between overflow-hidden bg-muted p-6 sm:p-8 md:col-span-2">
            <div className="relative z-10 max-w-56">
              <h3 className="text-2xl font-normal tracking-tight">
                Global by design
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Stay close to the people who use your product.
              </p>
            </div>
            <Globe
              label=""
              animate={false}
              className="relative mx-auto mt-3 max-w-76 text-chart-2 sm:mt-0 md:-mb-24 md:ml-auto md:max-w-104"
            />
          </article>
          <article className="flex min-w-0 flex-col justify-between gap-8 bg-background p-6 sm:p-8">
            <div>
              <h3 className="text-xl font-normal tracking-tight">
                Steady availability
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{recovery}</p>
            </div>
            <UptimeTracker label="" className="mb-3" />
          </article>
          <article className="flex min-w-0 flex-col justify-between gap-6 bg-background p-6 sm:p-8 md:col-span-2">
            <div>
              <h3 className="text-xl font-normal tracking-tight">
                Connected workflows
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{approval}</p>
            </div>
            <ConnectedNodes className="mx-auto w-full max-w-xs" />
            {evidence && evidence.length > 0 && (
              <dl className="grid gap-2 text-sm">
                {evidence.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap justify-between gap-x-2"
                  >
                    <dt>{item.label}</dt>
                    <dd className="text-muted-foreground">{item.status}</dd>
                  </div>
                ))}
              </dl>
            )}
          </article>
          <article className="flex min-w-0 flex-col justify-between gap-6 bg-muted p-6 sm:p-8">
            <div>
              <h3 className="text-xl font-normal tracking-tight">
                Room to grow
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Support progress from the first release onward.
              </p>
            </div>
            <GrowthSparkline
              label=""
              className="mx-auto w-full max-w-60 text-chart-2"
            />
          </article>
        </div>
      </div>
    </section>
  );
}
