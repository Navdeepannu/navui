"use client";

import { useEffect, useState } from "react";
import { cn } from "cn";
import { motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";

import { LogoMark } from "@/components/site/logo";

import { ParticleOrb, type ParticleImageStatus } from "./particle-orb";

const palettes = {
  light: {
    color: "#737373",
    highlightColor: "#171717",
    blendMode: "normal",
  },
  dark: {
    color: "#626262",
    highlightColor: "#f5f5f5",
    blendMode: "additive",
  },
} as const;

type NotFoundOrbitProps = {
  className?: string;
  startDelay?: number;
};

export function NotFoundOrbit({
  className,
  startDelay = 1000,
}: NotFoundOrbitProps) {
  const reduceMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const palette = palettes[resolvedTheme === "dark" ? "dark" : "light"];

  const [started, setStarted] = useState(startDelay === 0);
  const [status, setStatus] = useState<ParticleImageStatus>({
    state: "idle",
  });

  useEffect(() => {
    if (started) return;
    const timer = window.setTimeout(() => setStarted(true), startDelay);
    return () => window.clearTimeout(timer);
  }, [startDelay, started]);

  const hasError = status.state === "error";
  const showOrb = started && reduceMotion === false && !hasError;
  const isReady = showOrb && status.state === "ready";

  return (
    <div
      className={cn(
        "relative isolate mx-auto aspect-square w-full max-w-[280px]",
        className,
      )}
    >
      {/* Keep the layout stable; only show the static mark as a fallback. */}
      {(reduceMotion !== false ||
        hasError ||
        (startDelay === 0 && !isReady)) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <LogoMark className="h-auto w-16" />
        </div>
      )}

      {showOrb && (
        <motion.div
          inert={!isReady}
          initial={{ opacity: 0, scale: 0.75 }}
          animate={{ opacity: isReady ? 1 : 0, scale: isReady ? 1 : 0.75 }}
          transition={{
            opacity: { duration: 0.8, ease: "easeOut" },
            scale: { duration: 1.2, ease: [0.16, 1, 0.3, 1] },
          }}
          className="absolute inset-0"
        >
          <ParticleOrb
            {...palette}
            imageSrc="/icon.svg"
            imageMode="logo"
            imageColor="brand"
            interactive
            autoRotate
            introDuration={2.2}
            rotationSpeed={0.18}
            burstStrength={1}
            touchAction="pan-y"
            height="100%"
            onImageStatus={setStatus}
            className="size-full rounded-full"
          />
        </motion.div>
      )}
    </div>
  );
}
