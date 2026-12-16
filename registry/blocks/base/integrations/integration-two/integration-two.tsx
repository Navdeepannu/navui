import type { ReactNode } from "react";
import { cn } from "cn";

import { LinearLogo, SlackLogo, VercelLogo } from "@/components/ui/svgs";
import { GithubLogo } from "@/components/ui/svgs/github";
import NotionLogo from "@/components/ui/svgs/notion";

type Integration = {
  id: string;
  name: string;
  logo: ReactNode;
};

const defaultIntegrations: readonly Integration[] = [
  {
    id: "slack",
    name: "Slack",
    logo: <SlackLogo />,
  },
  {
    id: "github",
    name: "GitHub",
    logo: <GithubLogo />,
  },
  {
    id: "linear",
    name: "Linear",
    logo: <LinearLogo />,
  },
  {
    id: "notion",
    name: "Notion",
    logo: <NotionLogo />,
  },
  {
    id: "vercel",
    name: "Vercel",
    logo: <VercelLogo />,
  },
];

type IntegrationTwoProps = {
  title?: string;
  description?: string;
  eyebrow?: string;
  integrations?: readonly Integration[];
  className?: string;
};

export default function IntegrationTwo({
  title = "Works with the tools you love.",
  description = "Connect your favorite tools and bring everything together in one place.",
  eyebrow = "Integrations",
  integrations = defaultIntegrations,
  className,
}: IntegrationTwoProps = {}) {
  return (
    <section
      className={cn(
        "overflow-hidden bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24",
        className,
      )}
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Marketing content */}
        <div>
          <p className="mb-4 text-sm text-muted-foreground">{eyebrow}</p>

          <h2 className="max-w-[16ch] text-4xl font-normal tracking-tight text-balance sm:text-5xl">
            {title}
          </h2>

          <p className="mt-5 max-w-sm leading-relaxed text-pretty text-muted-foreground">
            {description}
          </p>
        </div>

        {/* Integration illustration */}
        {integrations.length > 0 && (
          <div className="relative isolate flex min-h-64 min-w-0 items-center justify-center sm:min-h-80">
            {/* Subtle background grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] mask-[radial-gradient(ellipse_at_center,black_10%,transparent_75%)] bg-size-[72px_72px] bg-center opacity-40"
            />

            {/* Overlapping brand icons */}
            <ul
              aria-label="Supported integrations"
              className="flex max-w-full flex-wrap items-center justify-center gap-y-3 px-2 py-8"
            >
              {integrations.map((integration, index) => (
                <li
                  key={integration.id}
                  className={cn(
                    "relative flex size-16 shrink-0 items-center justify-center rounded-2xl border border-border bg-card shadow-xs sm:size-20 dark:shadow-none",
                    "[&_svg]:size-7 sm:[&_svg]:size-8",
                    index > 0 && "-ml-2 sm:-ml-3",
                  )}
                >
                  <span aria-hidden="true">{integration.logo}</span>

                  <span className="sr-only">{integration.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
