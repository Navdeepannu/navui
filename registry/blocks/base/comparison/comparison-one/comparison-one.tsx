import { Check, Minus, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ComparisonState = "included" | "missing" | "partial";

type ComparisonValue = {
  state: ComparisonState;
  detail: string;
};

type Row = {
  id: string;
  label: string;
  manual: ComparisonValue;
  managed: ComparisonValue;
};

type ReleaseMethodsTableProps = {
  title?: string;
  description?: string;
  columns?: readonly [string, string];
  highlight?: string;
  rows?: readonly Row[];
};

const defaultRows: readonly Row[] = [
  {
    id: "trigger",
    label: "Release trigger",
    manual: {
      state: "partial",
      detail: "Manual execution",
    },
    managed: {
      state: "included",
      detail: "Automated triggers",
    },
  },
  {
    id: "approval",
    label: "Review gates",
    manual: {
      state: "missing",
      detail: "External approvals",
    },
    managed: {
      state: "included",
      detail: "Built-in approvals",
    },
  },
  {
    id: "audit",
    label: "Audit trail",
    manual: {
      state: "missing",
      detail: "Fragmented logs",
    },
    managed: {
      state: "included",
      detail: "Complete audit trail",
    },
  },
  {
    id: "recovery",
    label: "Rollback",
    manual: {
      state: "partial",
      detail: "Manual recovery",
    },
    managed: {
      state: "included",
      detail: "Instant redeployment",
    },
  },
  {
    id: "permissions",
    label: "Access control",
    manual: {
      state: "partial",
      detail: "Tool-dependent",
    },
    managed: {
      state: "included",
      detail: "Granular permissions",
    },
  },
  {
    id: "history",
    label: "Release history",
    manual: {
      state: "included",
      detail: "Basic history",
    },
    managed: {
      state: "included",
      detail: "Complete history",
    },
  },
];

const indicators = {
  included: Check,
  missing: X,
  partial: Minus,
} as const;

const stateLabels = {
  included: "Included",
  missing: "Not included",
  partial: "Partially supported",
} as const;

function ComparisonIndicator({ state }: { state: ComparisonState }) {
  const Icon = indicators[state];

  return (
    <span
      className={
        state === "included"
          ? "inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-background"
          : "inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
      }
    >
      <Icon aria-hidden="true" className="size-3 stroke-[2.5]" />

      <span className="sr-only">{stateLabels[state]}</span>
    </span>
  );
}

function ComparisonCell({ value }: { value: ComparisonValue }) {
  return (
    <div className="flex items-center gap-3">
      <ComparisonIndicator state={value.state} />

      <span className="leading-relaxed whitespace-normal">{value.detail}</span>
    </div>
  );
}

export default function ReleaseMethodsTable({
  title = "Choose how your team ships.",
  description = "Compare release workflows and find the right approach for your team.",
  columns = ["Manual release", "Managed release"],
  highlight = "Recommended",
  rows = defaultRows,
}: ReleaseMethodsTableProps = {}) {
  return (
    <section className="bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        {/* Section header */}
        {(title || description) && (
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
            {title && (
              <h2 className="max-w-[18ch] text-3xl tracking-tight text-balance sm:text-4xl lg:text-5xl">
                {title}
              </h2>
            )}

            {description && (
              <p className="max-w-lg text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">
                {description}
              </p>
            )}
          </div>
        )}

        {/* Scrollable comparison */}
        <div
          role="region"
          aria-label="Release methods comparison"
          tabIndex={0}
          className="mt-8 overflow-x-auto rounded-xl p-3 outline-none focus-visible:ring-1 focus-visible:ring-ring lg:mt-10"
        >
          <div className="relative isolate min-w-[40rem]">
            {/* Elevated recommended column */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-[38%] rounded-xl bg-card shadow-md ring-1 ring-border dark:shadow-black/30"
            />

            <Table className="w-full table-fixed text-left">
              <TableCaption className="sr-only">
                Comparison of {columns[0]} and {columns[1]}
              </TableCaption>

              <colgroup>
                <col className="w-[24%]" />
                <col className="w-[38%]" />
                <col className="w-[38%]" />
              </colgroup>

              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead
                    scope="col"
                    className="h-auto px-4 py-6 align-middle whitespace-normal text-muted-foreground sm:px-6"
                  >
                    Capabilities
                  </TableHead>

                  <TableHead
                    scope="col"
                    className="h-auto px-4 py-6 align-middle whitespace-normal text-foreground sm:px-6"
                  >
                    {columns[0]}
                  </TableHead>

                  <TableHead
                    scope="col"
                    className="h-auto px-4 py-6 align-middle whitespace-normal text-foreground sm:px-6"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{columns[1]}</span>

                      {highlight && (
                        <Badge variant="secondary" className="font-normal">
                          {highlight}
                        </Badge>
                      )}
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className="border-border/50 hover:bg-transparent"
                  >
                    <TableHead
                      scope="row"
                      className="h-auto px-4 py-5 font-medium whitespace-normal text-foreground sm:px-6"
                    >
                      {row.label}
                    </TableHead>

                    <TableCell className="px-4 py-5 whitespace-normal text-muted-foreground sm:px-6">
                      <ComparisonCell value={row.manual} />
                    </TableCell>

                    <TableCell className="px-4 py-5 whitespace-normal sm:px-6">
                      <ComparisonCell value={row.managed} />
                    </TableCell>
                  </TableRow>
                ))}

                {!rows.length && (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={3}
                      className="py-8 text-center text-muted-foreground"
                    >
                      No comparison details available.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </section>
  );
}
