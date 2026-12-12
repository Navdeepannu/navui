import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AccelLogo } from "@/components/ui/svgs/accel";
import { SalesforceLogo } from "@/components/ui/svgs/salesforce";
import { YCombinatorMark } from "@/components/ui/svgs/y-combinator-mark";

type Investor = {
  id: string;
  name: string;
  relationship: string;
  logo?: ReactNode;
  href?: string;
};

type InvestorIndexProps = {
  title?: string;
  description?: string;
  investors?: readonly Investor[];
  pressHref?: string;
};

const defaultInvestors: readonly Investor[] = [
  {
    id: "accel",
    name: "Accel",
    relationship: "Venture capital",
    logo: <AccelLogo className="h-8 w-auto" />,
    href: "https://www.accel.com",
  },
  {
    id: "salesforce",
    name: "Salesforce Ventures",
    relationship: "Corporate venture capital",
    logo: <SalesforceLogo className="h-12 w-auto text-[#00a1e0]" />,
    href: "https://salesforceventures.com",
  },
  {
    id: "y-combinator",
    name: "Y Combinator",
    relationship: "Startup accelerator",
    logo: <YCombinatorMark className="size-10" />,
    href: "https://www.ycombinator.com",
  },
];

export default function InvestorIndex({
  title = "Our investors",
  description = "Backed by partners who believe in what we're building.",
  investors = defaultInvestors,
  pressHref,
}: InvestorIndexProps = {}) {
  return (
    <section className="bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-5xl">
        {/* Section header */}
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 className="text-3xl tracking-tight text-balance sm:text-4xl lg:text-5xl">
              {title}
            </h2>

            {description && (
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">
                {description}
              </p>
            )}
          </div>

          {pressHref && (
            <Button
              variant="outline"
              size="sm"
              className="group gap-2"
              render={
                <a href={pressHref} target="_blank" rel="noopener noreferrer" />
              }
            >
              View press kit
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
              />
            </Button>
          )}
        </div>

        {/* Investor grid */}
        {investors.length > 0 && (
          <ul className="mt-8 grid border-t border-border md:grid-cols-3">
            {investors.map(({ id, name, relationship, logo, href }) => {
              const content = (
                <>
                  {/* Investor logo */}
                  <div
                    aria-hidden="true"
                    className="flex h-14 w-24 shrink-0 items-center opacity-60 brightness-75 grayscale group-hover/investor:opacity-100 group-hover/investor:brightness-50 group-focus-visible/investor:opacity-100 group-focus-visible/investor:brightness-50 motion-safe:transition-[filter,opacity] motion-safe:duration-200 dark:brightness-125 dark:group-hover/investor:brightness-150 dark:group-focus-visible/investor:brightness-150 [&_svg]:max-w-full"
                  >
                    {logo}
                  </div>

                  {/* Investor information */}
                  <div className="min-w-0">
                    <h3 className="text-base font-medium tracking-tight wrap-anywhere sm:text-lg">
                      {name}
                    </h3>

                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {relationship}
                    </p>
                  </div>
                </>
              );

              const cellClassName =
                "flex h-full min-w-0 items-center gap-4 py-6 md:flex-col md:items-start md:gap-5 md:px-6 md:py-7";

              return (
                <li
                  key={id}
                  className="min-w-0 border-b border-border md:border-r md:last:border-r-0 md:[&:nth-child(3n)]:border-r-0"
                >
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${cellClassName} group/investor cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset`}
                    >
                      {content}
                    </a>
                  ) : (
                    <div className={cellClassName}>{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
