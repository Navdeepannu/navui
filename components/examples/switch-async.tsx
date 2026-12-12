"use client";

import { useRef, useState } from "react";

import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/registry/components/field";
import { Switch } from "@/registry/components/switch";

export default function SaveBackupPreference() {
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState("idle");
  const pending = useRef(false);
  const firstAttempt = useRef(true);

  async function savePreference(next: boolean) {
    pending.current = true;
    setStatus("saving");
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      if (firstAttempt.current) {
        firstAttempt.current = false;
        throw new Error("Connection lost");
      }
      setEnabled(next);
      setStatus("saved");
    } catch {
      setStatus("failed");
    } finally {
      pending.current = false;
    }
  }

  return (
    <div className="grid w-full max-w-sm gap-2">
      <Field className="flex-row items-center justify-between gap-4">
        <div className="grid gap-0.5">
          <FieldLabel>Automatic backups</FieldLabel>
          <FieldDescription>
            Back up project settings once a day.
          </FieldDescription>
        </div>
        <Switch
          checked={enabled}
          aria-busy={status === "saving"}
          onCheckedChange={(next, details) => {
            details.cancel();
            if (!pending.current) void savePreference(next);
          }}
        />
      </Field>
      <p role="status" className="min-h-5 text-[13px] text-muted-foreground">
        {status === "saving" && "Saving preference…"}
        {status === "saved" && "Backup preference saved."}
        {status === "failed" && "Connection lost. Toggle again to retry."}
      </p>
    </div>
  );
}
