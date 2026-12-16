"use client";

import type { ComponentType, SVGProps } from "react";
import { Command, Database, Globe, Layers, Mail, Zap } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

import { buttonVariants } from "@/components/ui/button";
import { FigmaLogo } from "@/components/ui/svgs/figma";
import { GithubLogo } from "@/components/ui/svgs/github";
import { LinearLogo } from "@/components/ui/svgs/linear";
import { NavuiLogoMark } from "@/components/ui/svgs/navui";
import { SlackLogo } from "@/components/ui/svgs/slack";
import { VercelLogo } from "@/components/ui/svgs/vercel";

import HeroSectionOneHeader from "./hero-section-one-header";

type IntegrationIcon = ComponentType<SVGProps<SVGSVGElement>>;

type Integration = {
  icon: IntegrationIcon;
  x: number;
  y: number;
};

/* Animation configuration */
const EASE: [number, number, number, number] = [0.25, 0.7, 0.3, 1];
const TIMING = {
  heading: 0.1,
  description: 0.4,
  cta: 0.75,
  header: 0.75,

  centralLogo: 1.25,
  integrationStart: 1.65,
  integrationStagger: 0.08,

  headingDuration: 0.85,
  descriptionDuration: 0.85,
  ctaDuration: 0.75,
  headerDuration: 0.65,

  centralLogoDuration: 1.2,
  integrationDuration: 1.0,
} as const;
/* Integration positions */

const integrations = [
  { icon: Globe, x: -600, y: 0 },
  { icon: GithubLogo, x: -420, y: -180 },
  { icon: FigmaLogo, x: -420, y: 0 },
  { icon: Database, x: -420, y: 180 },

  { icon: SlackLogo, x: -260, y: -90 },
  { icon: LinearLogo, x: -260, y: 90 },

  { icon: VercelLogo, x: -90, y: -180 },
  { icon: Mail, x: -90, y: 180 },

  { icon: Database, x: 90, y: -180 },
  { icon: Zap, x: 90, y: 180 },

  { icon: Mail, x: 260, y: -90 },
  { icon: GithubLogo, x: 260, y: 90 },

  { icon: FigmaLogo, x: 420, y: -180 },
  { icon: Globe, x: 420, y: 0 },
  { icon: SlackLogo, x: 420, y: 180 },
  { icon: Command, x: 600, y: 0 },
] satisfies Integration[];

/* Sort by distance from the central logo */

const orderedIntegrations = [...integrations].sort(
  (a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y),
);

/* Illustration mask */

const illustrationMask = `
  radial-gradient(
    ellipse 50% 66% at center,
    black 0%,
    black 30%,
    rgb(0 0 0 / 0.92) 46%,
    rgb(0 0 0 / 0.60) 64%,
    rgb(0 0 0 / 0.24) 81%,
    rgb(0 0 0 / 0.06) 94%,
    transparent 100%
  )
`;

/* Shared responsive scaling */

const illustrationScale = cn(
  "absolute inset-0",
  "scale-[0.45]",
  "@min-[640px]:scale-[0.65]",
  "@min-[768px]:scale-[0.8]",
  "@min-[1200px]:scale-100",
);

/* Reduced-motion fallback, including before hydration */

const reducedMotionClasses = cn(
  "motion-reduce:opacity-100!",
  "motion-reduce:filter-none!",
  "motion-reduce:transform-none!",
);

/* Shared text animation */

function getTextReveal(
  delay: number,
  duration: number,
  reducedMotion: boolean,
) {
  return {
    initial: reducedMotion
      ? false
      : {
          opacity: 0,
          filter: "blur(10px)",
          y: 5,
        },

    animate: {
      opacity: 1,
      filter: "blur(0px)",
      y: 0,
    },

    transition: {
      duration: reducedMotion ? 0 : duration,
      delay: reducedMotion ? 0 : delay,
      ease: EASE,
    },
  };
}

/* Integration tile */

function IntegrationTile({
  icon: Icon,
  x,
  y,
  delay,
  reducedMotion,
}: Integration & {
  delay: number;
  reducedMotion: boolean;
}) {
  const angle = (Math.atan2(-x, y) * 180) / Math.PI;

  return (
    <div
      className="absolute top-1/2 left-1/2"
      style={{
        marginLeft: x,
        marginTop: y,
      }}
    >
      {/* Positioning is independent of animation */}
      <div className="size-24 -translate-x-1/2 -translate-y-1/2">
        <motion.div
          initial={
            reducedMotion
              ? false
              : {
                  opacity: 0,
                  scale: 1.2,
                  filter: "blur(10px)",
                }
          }
          animate={{
            opacity: 1,
            scale: 1,
            filter: "blur(0px)",
          }}
          transition={{
            duration: reducedMotion ? 0 : TIMING.integrationDuration,

            delay: reducedMotion ? 0 : delay,
            ease: EASE,
          }}
          className={cn(
            "relative grid size-full",
            "place-items-center rounded-[26px]",
            "border border-transparent bg-background",
            reducedMotionClasses,
          )}
          style={{
            backgroundImage: `
              linear-gradient(
                var(--background),
                var(--background)
              ),
              linear-gradient(
                ${angle}deg,
                color-mix(
                  in oklab,
                  var(--foreground) 3%,
                  transparent
                ) 0%,
                color-mix(
                  in oklab,
                  var(--foreground) 8%,
                  transparent
                ) 45%,
                color-mix(
                  in oklab,
                  var(--foreground) 28%,
                  transparent
                ) 100%
              )
            `,
            backgroundOrigin: "border-box",
            backgroundClip: "padding-box, border-box",
          }}
        >
          <Icon
            className={cn("size-7 text-foreground", "opacity-30 grayscale")}
          />
        </motion.div>
      </div>
    </div>
  );
}

/* Central product logo */

function CentralLogo({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div
      className={cn(
        "absolute top-1/2 left-1/2 z-10",
        "size-30",
        "-translate-x-1/2 -translate-y-1/2",
      )}
    >
      <motion.div
        initial={
          reducedMotion
            ? false
            : {
                opacity: 0,
                scale: 1.4,
                filter: "blur(18px)",
              }
        }
        animate={{
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
        }}
        transition={{
          duration: reducedMotion ? 0 : TIMING.centralLogoDuration,

          delay: reducedMotion ? 0 : TIMING.centralLogo,

          ease: EASE,
        }}
        className={cn(
          "relative grid size-full",
          "place-items-center overflow-hidden",
          "rounded-4xl border border-foreground/10",
          "bg-background",
          reducedMotionClasses,
        )}
      >
        {/* Subtle surface gradient */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0",
            "bg-linear-to-b from-foreground/6",
            "to-foreground/2",
          )}
        />

        {/* Product logo */}
        <NavuiLogoMark
          aria-hidden="true"
          className="relative size-16 text-foreground"
        />
      </motion.div>
    </div>
  );
}

/* Hero illustration */

export function HeroIllustration({ className }: { className?: string }) {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <div
      aria-hidden="true"
      className={cn("@container relative w-full", className)}
    >
      <div
        className={cn(
          "relative isolate w-full overflow-hidden",
          "h-[280px]",
          "@min-[640px]:h-[380px]",
          "@min-[1200px]:h-[480px]",
        )}
      >
        {/* Masked integration tiles */}
        <div
          className="absolute inset-0"
          style={{
            maskImage: illustrationMask,
            WebkitMaskImage: illustrationMask,
          }}
        >
          <div className={illustrationScale}>
            {orderedIntegrations.map((integration, index) => (
              <IntegrationTile
                key={`${integration.x}-${integration.y}`}
                {...integration}
                delay={
                  TIMING.integrationStart + index * TIMING.integrationStagger
                }
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        </div>

        {/* Unmasked central logo */}
        <div className={cn(illustrationScale, "pointer-events-none")}>
          <CentralLogo reducedMotion={reducedMotion} />
        </div>
      </div>
    </div>
  );
}

/* Main hero section */

export default function HeroSectionOne() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section
      className={cn(
        "dark relative isolate overflow-hidden",
        "bg-background text-foreground",
        "[color-scheme:dark]",
      )}
      data-theme="dark"
    >
      {/* Header entrance */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: reducedMotion ? 0 : TIMING.headerDuration,

          delay: reducedMotion ? 0 : TIMING.header,

          ease: EASE,
        }}
        className={cn(
          "relative z-20",
          "focus-within:opacity-100!",
          reducedMotionClasses,
        )}
      >
        <HeroSectionOneHeader />
      </motion.div>

      {/* Illustration entrance */}
      <HeroIllustration />

      {/* Hero content */}
      <div
        className={cn(
          "relative mx-auto flex max-w-4xl",
          "flex-col items-center",
          "px-6 pt-2 pb-20 text-center",
          "sm:pb-28",
        )}
      >
        {/* Heading */}
        <motion.h1
          {...getTextReveal(
            TIMING.heading,
            TIMING.headingDuration,
            reducedMotion,
          )}
          className={cn(
            "max-w-3xl text-balance",
            "text-4xl font-medium",
            "leading-[1.08] tracking-[-0.045em]",
            "sm:text-5xl lg:text-[64px]",
            reducedMotionClasses,
          )}
        >
          Everything connected
          <br className="hidden sm:block" /> Everything in sync
        </motion.h1>

        {/* Description */}
        <motion.p
          {...getTextReveal(
            TIMING.description,
            TIMING.descriptionDuration,
            reducedMotion,
          )}
          className={cn(
            "mt-6 max-w-lg text-pretty",
            "text-base leading-relaxed",
            "text-muted-foreground",
            reducedMotionClasses,
          )}
        >
          Bring your favorite tools, workflows, and data together in one
          seamless experience. Less switching, more building.
        </motion.p>

        {/* Call to action */}
        <motion.a
          {...getTextReveal(TIMING.cta, TIMING.ctaDuration, reducedMotion)}
          href="#get-started"
          className={cn(
            buttonVariants({ size: "lg" }),
            "mt-8 rounded-full px-6",
            "focus-visible:opacity-100!",
            "focus-visible:filter-none!",
            reducedMotionClasses,
          )}
        >
          Get started
        </motion.a>
      </div>
    </section>
  );
}
