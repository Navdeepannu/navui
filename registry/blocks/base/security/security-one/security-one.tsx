import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Fingerprint,
  History,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";

type Control = {
  id: string;
  name: string;
  detail: string;
  icon?: ReactNode;
};

type SecurityOneProps = {
  title?: string;
  description?: string;
  controls?: readonly Control[];
  policyHref?: string;
};

const defaultControls: readonly Control[] = [
  {
    id: "encryption",
    name: "Data encryption",
    detail: "Protect sensitive information at rest and in transit.",
    icon: <LockKeyhole />,
  },
  {
    id: "access",
    name: "Access management",
    detail: "Control who can access your workspace with granular permissions.",
    icon: <Fingerprint />,
  },
  {
    id: "history",
    name: "Audit history",
    detail:
      "Maintain visibility into important account and workspace activities.",
    icon: <History />,
  },
  {
    id: "infrastructure",
    name: "Secure infrastructure",
    detail:
      "Safeguard your operations with monitoring and infrastructure controls.",
    icon: <ShieldCheck />,
  },
];

export default function SecurityOne({
  title = "Built to keep your data safe",
  description = "Security is built into every layer, giving your team the confidence to work without compromise.",
  controls = defaultControls,
  policyHref,
}: SecurityOneProps = {}) {
  return (
    <section className="bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        {/* Section header */}
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div>
            <div className="mb-5 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              Security & privacy
            </div>

            <h2 className="max-w-[18ch] text-3xl tracking-tight text-balance sm:text-4xl lg:text-5xl">
              {title}
            </h2>
          </div>

          <div>
            {description && (
              <p className="max-w-lg text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">
                {description}
              </p>
            )}

            {policyHref && (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                className="group mt-5 gap-2"
                render={
                  <a
                    href={policyHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                Explore our security
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
              </Button>
            )}
          </div>
        </div>

        {/* Security capabilities */}
        {controls.length > 0 && (
          <ul className="mt-10 grid border-t border-border sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
            {controls.map(({ id, name, detail, icon }) => (
              <li
                key={id}
                className="min-w-0 border-b border-border py-6 sm:border-r sm:px-6 sm:py-8 sm:last:border-r-0 lg:last:border-r-0 sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(4n)]:border-r-0"
              >
                {/* Security icon */}
                <div
                  aria-hidden="true"
                  className="mb-6 text-foreground [&_svg]:size-6 [&_svg]:stroke-[1.5]"
                >
                  {icon ?? <ShieldCheck />}
                </div>

                {/* Control information */}
                <h3 className="text-base font-medium tracking-tight">{name}</h3>

                <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">
                  {detail}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
