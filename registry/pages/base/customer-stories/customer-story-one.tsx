import { ChevronRight } from "lucide-react";

import { OpenAILogo } from "@/components/ui/svgs/openai";
import { BrandConnection } from "@/registry/illustrations/brand-connection";

const companyDetails = [
  {
    label: "Industry",
    value: "Artificial intelligence",
  },
  {
    label: "Product",
    value: "Linear",
  },
  {
    label: "Switched",
    value: "November 2023",
  },
];

const chapters = [
  {
    id: "challenge",
    title: "The challenge",
    detail:
      "As OpenAI grew, teams needed a better way to coordinate projects, manage dependencies and maintain visibility across different engineering workflows.",
  },
  {
    id: "solution",
    title: "A simpler way to scale",
    detail:
      "What began as a small trial of Linear gradually expanded across the organization. Teams adopted a shared workflow for managing issues, planning work and coordinating projects.",
  },
  {
    id: "outcome",
    title: "Moving faster, together",
    detail:
      "Adoption expanded to more than 3,000 users, supporting coordination across teams while keeping everyday project management straightforward.",
  },
];

export default function CustomerStoryOne() {
  return (
    <main className="bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <article className="mx-auto max-w-4xl">
        <header>
          <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
            <span>Customer stories</span>

            <ChevronRight aria-hidden="true" className="size-3.5" />

            <span className="text-foreground">OpenAI</span>
          </div>

          <h1 className="max-w-[28ch] text-3xl leading-[1.08] font-medium tracking-tight text-balance sm:text-4xl lg:text-5xl">
            How OpenAI scaled collaboration to 3,000 users with Linear
          </h1>
        </header>
        <figure className="relative mt-8 overflow-hidden rounded-xl border border-border bg-muted/15 sm:mt-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--color-foreground),transparent_70%)] opacity-[0.025] dark:opacity-[0.04]"
          />

          <BrandConnection className="h-52 sm:h-72" />
        </figure>
        <div className="mt-10 grid gap-10 border-t border-border pt-8 lg:mt-12 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12">
          <aside aria-label="Customer information" className="min-w-0">
            <div className="space-y-8 lg:sticky lg:top-24">
              <div>
                <OpenAILogo
                  aria-hidden="true"
                  className="h-6 w-auto max-w-full"
                />

                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  AI research and technology.
                </p>
              </div>

              <nav aria-label="In this story" className="grid gap-3 text-sm">
                {chapters.map(({ id, title }) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    className="rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {title}
                  </a>
                ))}
              </nav>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-1">
                {companyDetails.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="text-xs text-muted-foreground">{label}</dt>

                    <dd className="mt-1.5 text-sm font-medium tracking-tight">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
          <div className="min-w-0">
            <div className="border-b border-border pb-8">
              <p className="text-5xl font-medium tracking-[-0.05em] tabular-nums sm:text-6xl">
                3,000+
              </p>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Users across the organization.
              </p>
            </div>
            <div className="mt-8 space-y-10 sm:space-y-12">
              {chapters.map(({ id, title, detail }) => (
                <section key={id} id={id} className="scroll-mt-28">
                  <h2 className="text-xl font-medium tracking-tight sm:text-2xl">
                    {title}
                  </h2>

                  <p className="mt-4 text-base leading-[1.8] text-pretty text-foreground/75">
                    {detail}
                  </p>
                </section>
              ))}
            </div>
          </div>
        </div>
        <footer className="mt-12 border-t pt-6 text-sm text-muted-foreground">
          Adapted from Linear’s customer story about OpenAI.{" "}
          <a
            href="https://linear.app/customers/openai"
            className="rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          >
            Read the original case study
          </a>
          .
        </footer>
      </article>
    </main>
  );
}
