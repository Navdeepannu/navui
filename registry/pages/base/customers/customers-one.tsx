import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { GitHubLogo } from "@/components/ui/svgs/github";
import { LinearLogo } from "@/components/ui/svgs/linear";
import { OpenAILogo } from "@/components/ui/svgs/openai";
import { VercelLogo } from "@/components/ui/svgs/vercel";
import { BrandConnection } from "@/registry/illustrations/brand-connection";

export type CustomerStory = {
  id: string;
  title: string;
  description: string;
  href: string;
  illustration?: ReactNode;
};
export type CustomerDirectoryEntry = {
  name: string;
  description: string;
  logo: ReactNode;
  href?: string;
};
export type CustomersOneProps = {
  title?: string;
  description?: string;
  stories?: readonly CustomerStory[];
  customers?: readonly CustomerDirectoryEntry[];
  directoryNote?: string;
};

const defaultStories: readonly CustomerStory[] = [
  {
    id: "openai",
    title: "How OpenAI scaled collaboration with Linear",
    description:
      "An editorial look at adoption, shared workflows and coordination across teams.",
    href: "https://linear.app/customers/openai",
    illustration: <BrandConnection className="min-h-56" />,
  },
];
const defaultCustomers: readonly CustomerDirectoryEntry[] = [
  { name: "Linear", description: "Product development", logo: <LinearLogo /> },
  {
    name: "OpenAI",
    description: "Artificial intelligence",
    logo: <OpenAILogo />,
  },
  { name: "GitHub", description: "Developer platform", logo: <GitHubLogo /> },
  { name: "Vercel", description: "Web infrastructure", logo: <VercelLogo /> },
];

export default function CustomersOne({
  title = "Good work happens together.",
  description = "Explore the people, teams and ideas behind a customer community.",
  stories = defaultStories,
  customers = defaultCustomers,
  directoryNote = "Example directory using library logos. Inclusion does not imply a customer relationship or endorsement.",
}: CustomersOneProps = {}) {
  return (
    <main className="bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-16 sm:gap-24">
        <header className="grid gap-5 sm:grid-cols-2 sm:items-end sm:gap-12">
          <h1 className="max-w-[16ch] text-4xl font-medium tracking-tight text-balance sm:text-5xl">
            {title}
          </h1>
          <p className="max-w-md leading-relaxed text-muted-foreground">
            {description}
          </p>
        </header>
        <section aria-labelledby="stories-heading" className="grid gap-6">
          <h2
            id="stories-heading"
            className="text-2xl font-medium tracking-tight"
          >
            Customer stories
          </h2>
          {stories.length ? (
            <div className="grid gap-6 md:grid-cols-2">
              {stories.map((story) => (
                <article
                  key={story.id}
                  className="min-w-0 overflow-hidden rounded-xl border"
                >
                  <div className="grid min-h-56 place-items-center bg-muted/30">
                    {story.illustration ?? (
                      <p className="p-8 text-2xl font-medium">{story.title}</p>
                    )}
                  </div>
                  <div className="grid gap-3 p-6">
                    <Badge variant="secondary">Customer story</Badge>
                    <h3 className="text-xl font-medium tracking-tight">
                      <a
                        href={story.href}
                        className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {story.title}
                      </a>
                    </h3>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {story.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">
              Customer stories will appear here when published.
            </p>
          )}
        </section>
        <section aria-labelledby="directory-heading" className="grid gap-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <h2
              id="directory-heading"
              className="text-2xl font-medium tracking-tight"
            >
              The directory
            </h2>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              {directoryNote}
            </p>
          </div>
          {customers.length ? (
            <ul className="grid border-t sm:grid-cols-2">
              {customers.map((customer) => (
                <li
                  key={customer.name}
                  className="flex min-w-0 items-center gap-5 border-b py-7 sm:pe-6"
                >
                  <div
                    aria-hidden="true"
                    className="flex h-10 w-28 shrink-0 items-center [&_svg]:max-h-full [&_svg]:w-full"
                  >
                    {customer.logo}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium">
                      {customer.href ? (
                        <a
                          href={customer.href}
                          className="rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          {customer.name}
                        </a>
                      ) : (
                        customer.name
                      )}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {customer.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">No customers listed.</p>
          )}
        </section>
      </div>
    </main>
  );
}
