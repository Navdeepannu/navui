import { Button } from "@/components/ui/button";

const defaultParagraphs = [
  "A deployment timeline tells you when something shipped. A good release record also tells you what went out, who approved it and which evidence they considered.",
  "Keep that context with the revision from the first review. During an incident, a teammate should be able to find the previous healthy artifact and understand the decision that put the current one in production.",
];
export default function ReleasePracticeEssay({
  title = "A release is a record of decisions.",
  paragraphs = defaultParagraphs,
  takeaway = "Record the decision next to the artifact and keep it readable after the rollout.",
  guideHref,
}: {
  title?: string;
  paragraphs?: readonly string[];
  takeaway?: string;
  guideHref?: string;
} = {}) {
  return (
    <section className="bg-background px-5 py-16 wrap-anywhere text-foreground sm:px-8 sm:py-24">
      <article className="mx-auto max-w-5xl">
        <header className="border-b border-border pb-6">
          <h2 className="max-w-[17ch] text-4xl font-normal tracking-tight text-balance sm:text-6xl">
            {title}
          </h2>
        </header>
        <div className="mt-7 grid gap-7 md:grid-cols-[1.4fr_0.6fr] md:gap-14">
          <div className="min-w-0 space-y-4 [overflow-wrap:anywhere]">
            {paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="max-w-[62ch] text-lg leading-relaxed text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
            {guideHref && (
              <Button
                variant="link"
                className="h-auto min-h-9 max-w-full whitespace-normal"
                render={<a href={guideHref} />}
              >
                Read the guide <span aria-hidden="true">↗</span>
              </Button>
            )}
          </div>
          {takeaway && (
            <aside
              aria-label="Takeaway"
              className="self-start border-s-2 border-chart-2 ps-5 font-serif text-xl leading-snug [overflow-wrap:anywhere] sm:text-2xl"
            >
              {takeaway}
            </aside>
          )}
        </div>
      </article>
    </section>
  );
}
