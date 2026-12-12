"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

const defaultPayload = JSON.stringify(
  {
    id: "evt_release_014",
    type: "deployment.approved",
    data: {
      revision: "f9b32a1",
      environment: "staging",
      artifact: "web:2.8.0",
    },
  },
  null,
  2,
);
const jsonTokens =
  /("(?:[^"\\]|\\.)*"(?=\s*:))|("(?:[^"\\]|\\.)*")|(-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|(\b(?:true|false|null)\b)/gi;
const tokenClasses = [
  "text-sky-800 dark:text-sky-300",
  "text-emerald-800 dark:text-emerald-300",
  "text-violet-800 dark:text-violet-300",
  "text-amber-800 dark:text-amber-300",
];

function highlightJsonLine(line: string) {
  const parts = [];
  let offset = 0;
  for (const match of line.matchAll(jsonTokens)) {
    const index = match.index;
    parts.push(line.slice(offset, index));
    const kind = match.slice(1).findIndex((token) => token !== undefined);
    parts.push(
      <span key={index} className={tokenClasses[kind]}>
        {match[0]}
      </span>,
    );
    offset = index + match[0].length;
  }
  parts.push(line.slice(offset));
  return parts;
}

export default function WebhookPayload({
  title = "Know what each webhook delivers.",
  payload = defaultPayload,
  docsHref,
}: {
  title?: string;
  payload?: string;
  docsHref?: string;
} = {}) {
  const [copyResult, setCopyResult] = useState<{
    payload: string;
    status: "copied" | "error";
  }>();
  const copyStatus =
    copyResult?.payload === payload ? copyResult.status : undefined;

  async function copyPayload() {
    try {
      await navigator.clipboard.writeText(payload);
      setCopyResult({ payload, status: "copied" });
    } catch {
      setCopyResult({ payload, status: "error" });
    }
  }

  return (
    <section className="bg-background px-5 py-16 wrap-anywhere text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-9 lg:grid-cols-[0.7fr_1.3fr]">
        <div>
          <h2 className="max-w-[14ch] text-4xl tracking-tight text-balance sm:text-6xl">
            {title}
          </h2>
          <p className="mt-5 max-w-[34ch] leading-relaxed text-muted-foreground">
            Inspect the event envelope before wiring it into your workflow.
          </p>
          {docsHref && (
            <Button
              variant="outline"
              className="mt-5"
              render={<a href={docsHref} />}
            >
              Webhook documentation <span aria-hidden="true">↗</span>
            </Button>
          )}
        </div>
        <div className="min-w-0 rounded-2xl border border-border bg-card shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-[inherit] border-b border-border bg-muted/65 px-4 py-2 sm:px-5">
            <span className="flex items-center gap-2 font-mono text-xs font-medium">
              <span aria-hidden="true" className="text-chart-1">
                {"{}"}
              </span>{" "}
              event.json
            </span>
            <Button
              variant="outline"
              className="min-w-24"
              onClick={copyPayload}
            >
              {copyStatus === "copied" ? "Copied" : "Copy JSON"}
            </Button>
          </div>
          <pre
            aria-label="Webhook JSON example"
            className="max-h-96 min-w-0 overflow-auto rounded-b-[inherit] p-4 font-mono text-xs leading-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:p-5 sm:text-sm"
            tabIndex={0}
          >
            <code>
              {payload.split("\n").map((line, index) => (
                <span key={index} className="block min-h-6">
                  <span
                    aria-hidden="true"
                    className="me-4 inline-block min-w-[2ch] text-end text-muted-foreground select-none"
                  >
                    {index + 1}
                  </span>
                  {highlightJsonLine(line)}
                </span>
              ))}
            </code>
          </pre>
          <p
            role="status"
            className={
              copyStatus === "error"
                ? "px-4 pb-4 text-sm text-destructive"
                : "sr-only"
            }
          >
            {copyStatus === "error"
              ? "Could not copy automatically. Select the JSON and copy it manually."
              : copyStatus === "copied"
                ? "JSON copied to clipboard."
                : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
