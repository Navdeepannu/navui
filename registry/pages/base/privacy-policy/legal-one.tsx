import type { ReactNode } from "react";

export type LegalSection = { id: string; title: string; content: ReactNode };
export type LegalOneProps = {
  title?: string;
  updatedAt?: string;
  updatedLabel?: string;
  introduction?: ReactNode;
  sections?: readonly LegalSection[];
};

const exampleSections: readonly LegalSection[] = [
  {
    id: "information",
    title: "Information we collect",
    content:
      "Describe the information your organization collects, the sources it comes from and the purposes for which it is used.",
  },
  {
    id: "use",
    title: "How information is used",
    content:
      "Explain each purpose for processing information and the choices available to people using your service.",
  },
  {
    id: "sharing",
    title: "Sharing and service providers",
    content:
      "Identify the categories of recipients and service providers involved in delivering your service, including any relevant international transfers.",
  },
  {
    id: "retention",
    title: "Retention and deletion",
    content:
      "Describe your actual retention periods and explain how a person can ask for their information to be deleted.",
  },
  {
    id: "rights",
    title: "Your choices and rights",
    content:
      "Explain the rights that apply to your audience and provide a working process for exercising them.",
  },
  {
    id: "contact",
    title: "Questions and contact",
    content:
      "Provide your organization’s verified contact details and explain how policy updates will be communicated.",
  },
];

export default function LegalOne({
  title = "Privacy policy",
  updatedAt = "2026-12-11",
  updatedLabel,
  introduction = "Illustrative legal layout and sample content. This is not a legally validated policy. Adapt it to your practices and obtain appropriate review before publishing.",
  sections = exampleSections,
}: LegalOneProps = {}) {
  return (
    <main className="bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <article className="mx-auto max-w-6xl">
        <header className="grid max-w-2xl gap-5">
          <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">
            Last updated{" "}
            <time dateTime={updatedAt}>{updatedLabel ?? updatedAt}</time>
          </p>
          <div className="leading-relaxed text-muted-foreground">
            {introduction}
          </div>
        </header>
        <div className="mt-12 grid gap-10 border-t pt-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-20">
          <aside>
            <nav
              aria-label="On this page"
              className="grid gap-3 lg:sticky lg:top-8"
            >
              <h2 className="mb-1 text-sm font-medium">On this page</h2>
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="w-fit rounded-sm py-1 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </aside>
          <div className="grid max-w-prose min-w-0 gap-12">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-8">
                <h2 className="text-xl font-medium tracking-tight sm:text-2xl">
                  {section.title}
                </h2>
                <div className="mt-4 leading-8 break-words text-muted-foreground [&_a]:underline [&_h3]:mt-6 [&_h3]:font-medium [&_h3]:text-foreground [&_p+p]:mt-4">
                  {section.content}
                </div>
              </section>
            ))}
          </div>
        </div>
      </article>
    </main>
  );
}
