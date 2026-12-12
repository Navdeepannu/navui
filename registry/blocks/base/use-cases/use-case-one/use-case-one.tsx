import { Button } from "@/components/ui/button";

type UseCase = {
  id: string;
  role: string;
  title: string;
  detail: string;
  href?: string;
};
const defaultCases: readonly UseCase[] = [
  {
    id: "platform",
    role: "Platform teams",
    title: "Standardize release gates",
    detail:
      "Use the same approval policy across projects and keep exceptions discoverable.",
  },
  {
    id: "product",
    role: "Product teams",
    title: "Review the exact change",
    detail:
      "Open a preview tied to a revision before it moves into production.",
  },
  {
    id: "support",
    role: "Support teams",
    title: "Connect changes to incidents",
    detail:
      "Look up what shipped in an environment before starting an investigation.",
  },
];
export default function ReleaseUseCases({
  title = "A release process for the way your team works.",
  cases = defaultCases,
}: {
  title?: string;
  cases?: readonly UseCase[];
} = {}) {
  return (
    <section className="bg-background px-5 py-16 wrap-anywhere text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-[19ch] text-4xl tracking-tight text-balance sm:text-6xl">
          {title}
        </h2>
        {cases.length > 0 && (
          <div className="mt-10 grid gap-px border-y border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {cases.map((item) => (
              <article
                key={item.id}
                className="flex min-w-0 flex-col bg-background px-4 py-6 [overflow-wrap:anywhere] sm:p-6"
              >
                <div className="mb-6 flex items-center gap-3 text-sm font-medium text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className="h-2 w-5 shrink-0 border-y border-current"
                  />
                  {item.role}
                </div>
                <h3 className="text-2xl font-medium tracking-tight">
                  {item.title}
                </h3>
                <p className="mt-2 flex-1 leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
                {item.href && (
                  <Button
                    variant="link"
                    className="mt-4 h-auto min-h-9 self-start whitespace-normal"
                    render={<a href={item.href} />}
                  >
                    Explore {item.role} <span aria-hidden="true">↗</span>
                  </Button>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
