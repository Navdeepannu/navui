import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";

type Post = {
  id: string;
  topic: string;
  title: string;
  description: string;
  href?: string;
  media?: ReactNode;
};
const defaultPosts: readonly Post[] = [
  {
    id: "record",
    topic: "Release engineering",
    title: "What belongs in a release record?",
    description:
      "The smallest useful record captures the revision, the review and the environment that changed.",
  },
  {
    id: "artifact",
    topic: "Infrastructure",
    title: "Promote artifacts by digest",
    description: "Make staging and production point to the same build.",
  },
  {
    id: "incident",
    topic: "Operations",
    title: "Write a rollback note someone can use",
    description: "Leave a clear trail to the last approved revision.",
  },
];
export default function EngineeringFieldNotes({
  title = "Engineering field notes",
  posts = defaultPosts,
}: {
  title?: string;
  posts?: readonly Post[];
} = {}) {
  const [lead, ...otherPosts] = posts;

  function renderPost(post: Post, featured: boolean) {
    return (
      <div className="p-5 [overflow-wrap:anywhere]">
        <Badge
          variant="outline"
          className="h-auto max-w-full whitespace-normal"
        >
          {post.topic}
        </Badge>
        <h3
          className={
            featured
              ? "mt-3 text-2xl font-medium tracking-tight sm:text-3xl"
              : "mt-3 text-xl font-medium tracking-tight"
          }
        >
          {post.href ? (
            <a
              href={post.href}
              className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              {post.title} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            post.title
          )}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {post.description}
        </p>
      </div>
    );
  }

  return (
    <section className="bg-background px-5 py-16 wrap-anywhere text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="border-b border-border pb-5 text-4xl tracking-tight sm:text-6xl">
          {title}
        </h2>
        {lead && (
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
            <article className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
              <div className="overflow-hidden border-b border-border bg-muted/60 [&_img]:block [&_img]:w-full">
                {lead.media ?? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 480 170"
                    fill="none"
                    className="block w-full"
                  >
                    <path
                      d="M0 42h480M0 85h480M0 128h480M60 0v170M120 0v170M180 0v170M240 0v170M300 0v170M360 0v170M420 0v170"
                      stroke="var(--border)"
                    />
                    <path
                      d="M-5 128h102l45-43h48l47-43h247M142 85l45 43h117l46-43h134"
                      stroke="var(--chart-2)"
                      strokeWidth="2"
                    />
                    <circle cx="142" cy="85" r="6" fill="var(--chart-2)" />
                    <circle cx="237" cy="42" r="6" fill="var(--chart-2)" />
                    <circle cx="304" cy="128" r="6" fill="var(--chart-2)" />
                  </svg>
                )}
              </div>
              {renderPost(lead, true)}
            </article>
            {otherPosts.length > 0 && (
              <ul className="min-w-0 divide-y divide-border border-y border-border">
                {otherPosts.map((post) => (
                  <li
                    key={post.id}
                    className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                  >
                    {renderPost(post, false)}
                    {post.media && (
                      <div className="mx-5 mb-4 max-w-20 overflow-hidden rounded-md sm:mx-0 sm:me-4 sm:mb-0 [&_img]:block [&_img]:w-full">
                        {post.media}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
