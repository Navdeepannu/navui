import { Button } from "@/components/ui/button";

export default function ReleaseNotice({
  title = "A clearer way to review releases",
  detail = "Group changes by environment before inviting reviewers.",
  link,
}: {
  title?: string;
  detail?: string;
  link?: { href: string; label: string };
} = {}) {
  return (
    <aside
      aria-label="Product announcement"
      className="border-y border-border bg-muted/55 text-foreground"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4 sm:px-8">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-background shadow-xs"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="size-4"
          >
            <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z" />
          </svg>
        </span>
        <p className="min-w-0 flex-1 basis-56 text-sm leading-relaxed [overflow-wrap:anywhere]">
          <strong className="font-semibold">{title}</strong>{" "}
          <span className="text-muted-foreground">{detail}</span>
        </p>
        {link && (
          <Button
            variant="outline"
            className="h-auto min-h-10 max-w-full text-left whitespace-normal"
            render={<a href={link.href} />}
          >
            {link.label}
            <span aria-hidden="true">↗</span>
          </Button>
        )}
      </div>
    </aside>
  );
}
