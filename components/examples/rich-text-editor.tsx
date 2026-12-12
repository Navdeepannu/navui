"use client";

import { useId } from "react";

import { RichTextEditor } from "@/registry/components/rich-text-editor";

export default function Example() {
  const labelId = useId();
  return (
    <div className="w-full max-w-lg space-y-2">
      <p className="text-sm font-medium" id={labelId}>
        Issue description
      </p>
      <RichTextEditor
        aria-labelledby={labelId}
        defaultValue={[
          { text: "Improve the onboarding experience.\n" },
          { text: "Select any text", marks: ["bold"] },
          { text: " to format it, or add a link to the design reference." },
        ]}
        placeholder="Write a description…"
      />
      <p className="text-xs text-muted-foreground">
        Select text to format it. With the keyboard, select text and press
        Alt+F10.
      </p>
    </div>
  );
}
