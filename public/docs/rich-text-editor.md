# Rich Text Editor

A single editable surface with selection-aware formatting, safe links, and undo and redo.

Documentation: https://navui.dev/components/rich-text-editor

Registry: https://navui.dev/r/rich-text-editor.json

Preview: https://navui.dev/preview/components/rich-text-editor

Implementation: independent; collection: custom; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/rich-text-editor

```

## Usage

"use client";

import { useId } from "react";
import { RichTextEditor } from "@/components/navui/rich-text-editor";

export default function Example() {
  const labelId = useId();
  return (
    <div className="w-full max-w-lg space-y-2">
      <p className="text-sm font-medium" id={labelId}>Issue description</p>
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
        Select text to format it. With the keyboard, select text and press Alt+F10.
      </p>
    </div>
  );
}

## Dependencies

lucide-react, react-dom, @navui/toolbar, @navui/toggle, @navui/tooltip, @navui/input, @navui/button

## API

- defaultValue (string | readonly TextRun[]; default ""): Initial plain text or runs with optional marks and links.

- onValueChange ((value: RichTextValue) => void; default —): Receives plain text, normalized runs, and sanitized HTML.

- readOnly / disabled (boolean; default false): Read-only keeps the text focusable. Disabled removes it from the tab order.

- placeholder (string; default "Write something…"): Hint shown when the editor is empty.

- id / className (string; default —): Identify the text field or style its wrapper.

- aria-label / aria-labelledby (string; default "Rich text editor"): Provide an accessible name or reference a visible label.

Select text with a pointer or press Alt+F10 after selecting with the keyboard. Escape returns to the editor.

Use Cmd/Ctrl+B, I, U or Shift+X on selected text. Cmd/Ctrl+Z undoes and Cmd/Ctrl+Shift+Z redoes. Cmd/Ctrl+K stays available to the host app.

Paste inserts plain text. The link control accepts absolute HTTP and HTTPS URLs and can edit or remove a selected link.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
