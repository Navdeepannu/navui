"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "cn";
import {
  ArrowUpRight,
  FileText,
  House,
  LayoutGrid,
  List,
  Pause,
  Play,
  SlidersHorizontal,
} from "lucide-react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";

import {
  CursorLogo,
  FigmaLogo,
  GithubLogo,
  LinearLogo,
  OpenAILogo,
  SalesforceLogo,
  ShopifyLogo,
  SlackLogo,
  VercelLogo,
} from "@/components/ui/svgs";

const integrations = [
  { name: "Linear", logo: LinearLogo },
  { name: "Figma", logo: FigmaLogo },
  { name: "OpenAI", logo: OpenAILogo },
  { name: "GitHub", logo: GithubLogo },
  { name: "Salesforce", logo: SalesforceLogo },
  { name: "Cursor", logo: CursorLogo },
  { name: "Vercel", logo: VercelLogo },
  { name: "Shopify", logo: ShopifyLogo },
  { name: "Slack", logo: SlackLogo },
];

const projects = [
  { name: "Design system", status: "In progress" },
  { name: "Website redesign", status: "Completed" },
  { name: "Product launch", status: "In progress" },
  { name: "Documentation", status: "Planned" },
  { name: "Customer portal", status: "Planned" },
  { name: "Developer experience", status: "Completed" },
];

const features = [
  {
    title: "Bring your tools together",
    description:
      "Connect your favorite applications and bring your entire workflow into one shared workspace.",
  },
  {
    title: "Keep everything in sync",
    description:
      "Share context across your tools without constantly switching between applications.",
  },
  {
    title: "Work without boundaries",
    description:
      "Build a connected ecosystem that adapts to the way your team works.",
  },
];

function OrbitingLogo({
  integration,
  index,
  progress,
}: {
  integration: (typeof integrations)[number];
  index: number;
  progress: MotionValue<number>;
}) {
  const Logo = integration.logo;

  const angle = useTransform(
    progress,
    (value) => value + (index / integrations.length) * Math.PI * 2,
  );

  const left = useTransform(angle, (value) => `${50 + Math.cos(value) * 45}%`);

  const top = useTransform(angle, (value) => `${50 + Math.sin(value) * 45}%`);

  const rotate = useTransform(angle, (value) => Math.sin(value) * 8);

  const scale = useTransform(angle, (value) => 0.96 + Math.sin(value) * 0.04);

  // Upper arc stays behind the workspace.
  // Lower arc moves in front of the workspace.
  const zIndex = useTransform(angle, (value) =>
    Math.sin(value) > 0.2 ? 30 : 0,
  );

  return (
    <motion.div
      style={{
        left,
        top,
        rotate,
        scale,
        zIndex,
        x: "-50%",
        y: "-50%",
      }}
      className="absolute flex size-12 items-center justify-center rounded-2xl border border-border bg-background shadow-[0_2px_4px_rgb(0_0_0/0.04),0_6px_16px_rgb(0_0_0/0.04)] sm:size-15 dark:shadow-none"
    >
      <Logo className="size-6 sm:size-8" />
    </motion.div>
  );
}

function WorkspacePreview() {
  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-border/70 bg-background shadow-[0_4px_24px_rgb(0_0_0/0.04)] sm:rounded-2xl dark:shadow-none">
      {/* Product cover */}
      <div className="relative h-20 overflow-hidden border-b border-border/60 bg-muted sm:h-32">
        <Image
          src="/assets/card-image.png"
          alt=""
          fill
          sizes="(max-width: 640px) 64vw, 400px"
          className="object-cover"
        />
      </div>

      {/* Workspace content */}
      <div className="px-4 pt-6 pb-8 sm:px-6 sm:pt-8">
        <div className="flex items-center gap-2.5">
          <House className="size-5 shrink-0 text-muted-foreground sm:size-6" />

          <span className="truncate text-lg font-semibold tracking-tight sm:text-2xl">
            Acme Workspace
          </span>
        </div>

        {/* View controls */}
        <div className="mt-5 flex items-center gap-1.5 text-xs text-muted-foreground sm:mt-6 sm:gap-2">
          <div className="flex items-center gap-1.5 rounded-md bg-muted px-2 py-1.5 font-medium text-foreground">
            <List className="size-3.5" />
            Projects
          </div>

          <div className="hidden items-center gap-1.5 px-2 py-1.5 sm:flex">
            <LayoutGrid className="size-3.5" />
            Board
          </div>

          <SlidersHorizontal className="ml-auto size-3.5" />
        </div>

        {/* Table header */}
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border/60 pb-2 text-[10px] text-muted-foreground sm:text-xs">
          <span>Project</span>

          <span className="min-w-16 sm:min-w-22">Status</span>
        </div>

        {/* Project rows */}
        <div>
          {projects.map((project) => (
            <div
              key={project.name}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border/50 py-2.5 last:border-b-0"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="size-3.5 shrink-0 text-muted-foreground" />

                <span className="truncate text-xs sm:text-sm">
                  {project.name}
                </span>
              </div>

              <div className="min-w-16 sm:min-w-22">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[9px] whitespace-nowrap sm:text-[10px]",
                    project.status === "Completed"
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : project.status === "In progress"
                        ? "bg-blue-500/10 text-blue-700 dark:text-blue-400"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  <span className="size-1.5 rounded-full bg-current" />
                  {project.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center gap-1 text-xs text-muted-foreground">
          View all projects
          <ArrowUpRight className="size-3" />
        </div>
      </div>
    </div>
  );
}

export function IntegrationEcosystem({ className }: { className?: string }) {
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);

  const progress = useMotionValue(Math.PI / 4);

  useAnimationFrame((_, delta) => {
    if (paused || reducedMotion) return;

    const duration = 42000;

    const step = (Math.min(delta, 64) / duration) * Math.PI * 2;

    progress.set((progress.get() + step) % (Math.PI * 2));
  });

  return (
    <div className={cn("relative mx-auto w-full max-w-3xl", className)}>
      {/* Shared illustration with bottom fade */}
      <div
        aria-hidden="true"
        className="relative isolate h-88 overflow-hidden mask-[linear-gradient(to_bottom,black_0%,black_40%,transparent_98%)] sm:h-112"
      >
        {/* Orbiting integration logos */}
        <div className="pointer-events-none absolute inset-x-5 top-4 bottom-0 sm:inset-x-10 sm:top-6">
          {integrations.map((integration, index) => (
            <OrbitingLogo
              key={integration.name}
              integration={integration}
              index={index}
              progress={progress}
            />
          ))}
        </div>

        {/* Central workspace */}
        <div className="relative z-10 mx-auto h-full w-[64%] max-w-100">
          <div className="relative h-full overflow-hidden pt-2 sm:pt-4">
            <WorkspacePreview />
          </div>
        </div>
      </div>

      {/* Animation control — outside the fade mask */}
      {!reducedMotion && (
        <button
          type="button"
          aria-label={
            paused
              ? "Play integration animation"
              : "Pause integration animation"
          }
          onClick={() => setPaused((value) => !value)}
          className="absolute right-0 bottom-0 z-20 flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {paused ? (
            <Play className="size-3.5" fill="currentColor" />
          ) : (
            <Pause className="size-3.5" fill="currentColor" />
          )}
        </button>
      )}
    </div>
  );
}

export default function IntegrationThree() {
  return (
    <section className="overflow-hidden bg-background py-16 text-foreground sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        {/* Heading */}
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-4xl md:text-5xl">
            Your tools. One connected workspace.
          </h2>
        </div>

        {/* Illustration */}
        <IntegrationEcosystem className="mt-8 sm:mt-12" />

        {/* Supporting features */}
        <div className="mt-12 grid gap-8 sm:mt-16 sm:grid-cols-3 sm:gap-10">
          {features.map((feature) => (
            <div key={feature.title}>
              <h3 className="text-base font-medium tracking-tight">
                {feature.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
