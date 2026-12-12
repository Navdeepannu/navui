import { useId, type ReactNode } from "react";

export type HeroAction = {
  label: string;
  href: string;
};

export type HeroSectionOneProps = {
  eyebrow?: string | null;
  heading?: string;
  description?: string;
  primaryAction?: HeroAction | null;
  secondaryAction?: HeroAction;
  /** Pass a product image or illustration, or null for a text-only hero. */
  preview?: ReactNode;
  className?: string;
};

const actionClass =
  "inline-flex min-h-11 max-w-full items-center justify-center rounded-md px-5 py-2.5 text-center text-sm font-medium outline-none [overflow-wrap:anywhere] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:transition-colors";

export default function HeroSectionOne({
  eyebrow = "Team workspace",
  heading = "Find the context. Move the work forward.",
  description = "Keep project notes, decisions, and handoffs together so your team can pick up where work left off.",
  primaryAction,
  secondaryAction,
  preview = <WorkspacePreview />,
  className,
}: HeroSectionOneProps = {}) {
  const headingId = useId();
  const previewId = useId();
  const action =
    primaryAction === undefined && preview
      ? { label: "See the workspace", href: `#${previewId}` }
      : primaryAction;

  return (
    <section
      aria-labelledby={headingId}
      className={`bg-background text-foreground ${className ?? ""}`}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-9 px-5 py-14 sm:gap-12 sm:px-8 md:py-20">
        <div className="flex w-full max-w-2xl min-w-0 flex-col items-center text-center">
          {eyebrow && (
            <p className="mb-3 text-sm font-medium text-muted-foreground">
              {eyebrow}
            </p>
          )}
          <h1
            id={headingId}
            className="max-w-[17ch] text-4xl leading-[1.08] font-semibold tracking-tight text-balance break-words sm:text-5xl lg:text-6xl"
          >
            {heading}
          </h1>
          <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-pretty break-words text-muted-foreground sm:text-lg">
            {description}
          </p>
          {(action || secondaryAction) && (
            <div className="mt-6 flex w-full flex-wrap justify-center gap-2.5">
              {action && (
                <a
                  href={action.href}
                  className={`${actionClass} bg-primary text-primary-foreground hover:bg-primary/90`}
                >
                  {action.label}
                </a>
              )}
              {secondaryAction && (
                <a
                  href={secondaryAction.href}
                  className={`${actionClass} border border-border hover:bg-muted`}
                >
                  {secondaryAction.label}
                </a>
              )}
            </div>
          )}
        </div>

        {preview && (
          <div
            id={previewId}
            tabIndex={-1}
            className="w-full max-w-4xl min-w-0 scroll-mt-20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            {preview}
          </div>
        )}
      </div>
    </section>
  );
}

function WorkspacePreview() {
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm">
      <figcaption className="flex items-center gap-2.5 border-b border-border px-4 py-3 text-sm font-medium sm:px-5">
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center rounded-md bg-muted text-xs"
        >
          W
        </span>
        Studio workspace
      </figcaption>
      <div className="grid sm:grid-cols-[11rem_minmax(0,1fr)]">
        <div className="hidden border-e border-border bg-muted/35 px-4 py-5 sm:block">
          <p className="px-2 text-xs font-medium text-muted-foreground">
            Projects
          </p>
          <ul className="mt-3 flex flex-col gap-1.5 text-sm">
            <li className="rounded-md bg-muted px-2 py-1.5 font-medium">
              Website launch
            </li>
            <li className="px-2 py-1.5 text-muted-foreground">Design system</li>
            <li className="px-2 py-1.5 text-muted-foreground">Team handbook</li>
          </ul>
        </div>
        <div className="min-w-0 px-4 py-5 sm:px-6 sm:py-6">
          <p className="text-xs font-medium text-muted-foreground">
            Website launch / Notes
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight">
            Launch brief
          </h2>
          <p className="mt-2 max-w-[48ch] text-sm leading-6 text-muted-foreground">
            The next review covers the homepage and the sign-up flow.
          </p>
          <dl className="mt-4 grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Decision</dt>
              <dd className="mt-1 font-medium">Keep one primary action</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Next step</dt>
              <dd className="mt-1 font-medium">Review the mobile layout</dd>
            </div>
          </dl>
        </div>
      </div>
    </figure>
  );
}
