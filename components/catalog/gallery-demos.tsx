"use client";

import { useId, useState } from "react";

import { KeyboardShortcut } from "@/registry/components/keyboard-shortcut";
import { MagneticButton } from "@/registry/components/magnetic-button";
import { RailNav } from "@/registry/components/rail-nav";

const shortcut = [
  { key: "Shift", label: "⇧" },
  { key: "p", label: "P" },
];

export function KeyboardShortcutGallery() {
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(false);
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-4">
      <button
        type="button"
        aria-pressed={active}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onClick={() => setActive((value) => !value)}
        className="flex min-h-11 w-full items-center justify-between gap-4 rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span>Quick preview</span>
        <KeyboardShortcut
          keys={shortcut}
          disabled={!focused}
          onTrigger={() => setActive((value) => !value)}
        />
      </button>
      <p
        aria-live="polite"
        className="text-center text-xs leading-5 text-muted-foreground"
      >
        {active
          ? "Preview is active."
          : "Focus the button, then press Shift + P."}
      </p>
    </div>
  );
}

export function MagneticButtonGallery() {
  const [presses, setPresses] = useState(0);
  return (
    <div className="flex flex-col items-center gap-5">
      <MagneticButton onClick={() => setPresses((value) => value + 1)}>
        Try the pull
      </MagneticButton>
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {presses
          ? `Pressed ${presses} ${presses === 1 ? "time" : "times"}`
          : "Move closer. Give it a press."}
      </p>
    </div>
  );
}

export function RailNavGallery() {
  const id = useId();
  const items = ["Introduction", "Installation", "Usage", "Examples"].map(
    (label) => ({ label, href: `#${id}-${label.toLowerCase()}` }),
  );
  const [value, setValue] = useState(items[0].href);
  return (
    <div className="flex w-full max-w-xs flex-col gap-8">
      <p className="text-xs leading-5 text-muted-foreground">
        Hover, focus, or tap the rail to explore.
      </p>
      <RailNav
        items={items}
        value={value}
        onValueChange={setValue}
        trackActive={false}
        preventNavigation
        touchToggle
        label="Gallery outline"
      />
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {items.find((item) => item.href === value)?.label}
      </p>
    </div>
  );
}
