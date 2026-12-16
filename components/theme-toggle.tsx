"use client";

import { useId, useSyncExternalStore } from "react";
import { Radio, RadioGroup } from "@ui-sdk/react/radio";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";

const themeOptions = [
  { icon: MonitorIcon, value: "system" },
  { icon: SunIcon, value: "light" },
  { icon: MoonIcon, value: "dark" },
] as const;
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function ThemeToggle() {
  const { theme, forcedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  );
  const indicatorId = useId();
  const reducedMotion = useReducedMotion();
  const selected = forcedTheme ?? theme ?? "system";

  if (!mounted) {
    return (
      <div
        aria-hidden="true"
        className="h-8 w-24 shrink-0 pointer-coarse:h-11 pointer-coarse:w-33"
      />
    );
  }

  return (
    <RadioGroup
      value={selected}
      onValueChange={(value) => {
        if (value) setTheme(value);
      }}
      disabled={Boolean(forcedTheme)}
      aria-label="Color theme"
      aria-keyshortcuts="D"
      className="inline-flex shrink-0 items-center rounded-full bg-background ring-1 ring-border ring-inset"
    >
      {themeOptions.map(({ icon: Icon, value }) => (
        <Radio
          key={value}
          value={value}
          aria-label={`Switch to ${value} theme`}
          title={`${value[0].toUpperCase()}${value.slice(1)} theme`}
          className="relative flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none pointer-coarse:size-11 data-checked:text-foreground data-disabled:opacity-50"
        >
          <Icon aria-hidden="true" className="relative z-10 size-4" />
          {selected === value && (
            <motion.span
              aria-hidden="true"
              layoutId={`theme-option-${indicatorId}`}
              initial={false}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: "spring", bounce: 0.15, duration: 0.4 }
              }
              className="pointer-events-none absolute inset-0 rounded-full border border-border"
            />
          )}
        </Radio>
      ))}
    </RadioGroup>
  );
}
