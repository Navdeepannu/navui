import { Badge } from "@/components/ui/badge";

type Field = { id: string; term: string; description: string };
const defaultFields: readonly Field[] = [
  {
    id: "source",
    term: "Source of truth",
    description:
      "The commit SHA identifies the revision, even when the branch moves.",
  },
  {
    id: "artifact",
    term: "Delivery artifact",
    description: "A versioned build referenced by digest.",
  },
  {
    id: "approver",
    term: "Approval owner",
    description: "A reviewer assigned to the target environment.",
  },
  {
    id: "rollback",
    term: "Rollback target",
    description: "The previous approved artifact for the same environment.",
  },
];
export default function ReleaseSpecification({
  title = "The release contract, in one place.",
  policyVersion = "Policy v2",
  fields = defaultFields,
}: {
  title?: string;
  policyVersion?: string;
  fields?: readonly Field[];
} = {}) {
  return (
    <section className="bg-background px-5 py-16 wrap-anywhere text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-9 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <Badge
            variant="outline"
            className="mb-4 h-auto max-w-full [overflow-wrap:anywhere] whitespace-normal"
          >
            {policyVersion}
          </Badge>
          <h2 className="max-w-[14ch] text-4xl tracking-tight text-balance sm:text-6xl">
            {title}
          </h2>
        </div>
        {fields.length > 0 && (
          <dl className="grid min-w-0 gap-x-6 border-t border-border sm:grid-cols-2">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="min-w-0 border-b border-border py-5 [overflow-wrap:anywhere]"
              >
                <dt className="flex items-baseline gap-2.5 font-medium">
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs text-muted-foreground"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {field.term}
                </dt>
                <dd className="mt-2 max-w-[36ch] text-sm leading-relaxed text-muted-foreground">
                  {field.description}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
