"use client";

import { useRef, useState } from "react";
import { FileTextIcon, LoaderCircleIcon } from "lucide-react";

import { Button } from "@/registry/components/button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/components/dialog";

export default function GenerateReportDialog() {
  const firstAttempt = useRef(true);
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);

  async function generate() {
    setError("");
    await new Promise((resolve) => setTimeout(resolve, 1400));
    if (firstAttempt.current) {
      firstAttempt.current = false;
      const message = "Connection lost. Try generating the report again.";
      setError(message);
      throw new Error(message);
    }
    setComplete(true);
  }

  return (
    <div className="grid justify-items-center gap-2">
      <Dialog
        pendingAnnouncement="Generating report"
        onOpenChange={(open) => {
          if (open) {
            setComplete(false);
            setError("");
          }
        }}
      >
        <DialogTrigger render={<Button />}>Generate report</DialogTrigger>
        <DialogBackdrop />
        <DialogContent className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Generate activity report</DialogTitle>
            <DialogDescription>
              Include workspace activity from the past 30 days.
            </DialogDescription>
          </DialogHeader>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <DialogClose action={generate} render={<Button />}>
              {({ pending }) => (
                <>
                  {pending ? (
                    <LoaderCircleIcon
                      className="motion-safe:animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <FileTextIcon aria-hidden="true" />
                  )}
                  Generate report
                </>
              )}
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {complete && "Activity report generated in this preview."}
      </p>
    </div>
  );
}
