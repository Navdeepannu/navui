"use client";

import { useId, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Status = "idle" | "pending" | "success" | "error" | "example";

export default function ReleaseDispatch({
  title = "The release dispatch.",
  description = "A short digest of API changes, migration notes and release practices.",
  onSubscribe,
}: {
  title?: string;
  description?: string;
  onSubscribe?: (email: string) => Promise<void>;
} = {}) {
  const emailId = useId();
  const [status, setStatus] = useState<Status>("idle");
  const inFlight = useRef(false);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    if (!onSubscribe) {
      setStatus("example");
      return;
    }
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") ?? "").trim();
    if (!email) return;
    inFlight.current = true;
    setStatus("pending");
    try {
      await onSubscribe(email);
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <section className="bg-background px-5 py-16 wrap-anywhere text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative isolate flex min-w-0 flex-col justify-end gap-3 bg-primary p-6 [overflow-wrap:anywhere] text-primary-foreground sm:p-9">
          <svg
            aria-hidden="true"
            viewBox="0 0 260 130"
            fill="none"
            stroke="currentColor"
            className="pointer-events-none absolute inset-e-0 top-0 -z-10 w-3/4 opacity-25"
          >
            <path d="M100 0v35l65 40 95-60M75 0v49l90 55 95-59M50 0v62l115 70 95-59M206 0l-41 25-43-25" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="mb-5 size-7"
          >
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
          <h2 className="max-w-[14ch] text-3xl tracking-tight text-balance sm:text-5xl">
            {title}
          </h2>
          <p className="max-w-[37ch] text-sm leading-relaxed">{description}</p>
        </div>
        <form
          onSubmit={subscribe}
          className="grid min-w-0 content-center gap-3 bg-card p-6 sm:p-9"
          aria-busy={status === "pending"}
        >
          <Label htmlFor={emailId}>Email address</Label>
          <Input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            readOnly={status === "pending"}
            placeholder="you@example.com"
            className="min-h-11"
          />
          <Button
            className="min-h-11 justify-self-start"
            type="submit"
            disabled={status === "pending"}
          >
            {status === "pending" ? "Subscribing…" : "Subscribe"}
          </Button>
          <p
            role="status"
            className="min-h-5 text-sm leading-relaxed text-muted-foreground"
          >
            {status === "success"
              ? "You’re subscribed."
              : status === "error"
                ? "Couldn’t subscribe. Please try again."
                : status === "example"
                  ? "This preview doesn’t send your email."
                  : ""}
          </p>
        </form>
      </div>
    </section>
  );
}
