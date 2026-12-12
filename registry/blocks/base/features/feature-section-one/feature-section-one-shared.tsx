"use client";

import {
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "cn";
import { motion } from "motion/react";

export type IllustrationName = "one" | "two" | "three";

export type ExpandableFeature = {
  id: string;
  label: string;
  backgroundImage?: string;
  description?: string;
  illustration: IllustrationName;
};

export const expandableFeatures = [
  {
    id: "capture",
    label: "Capture",
    illustration: "one",
    description:
      "Turn messages, notes, and files into structured work in one inbox.",
    backgroundImage:
      "https://p1r7j2dwef.ufs.sh/f/nrPqHGLL1RTlBE1JQ6bM0rCoZtdKDAVO8yw7eSuvUb1LhYIJ",
  },
  {
    id: "coordinate",
    label: "Coordinate",
    illustration: "two",
    description:
      "Keep planning, building, and review moving through a shared workflow.",
    backgroundImage:
      "https://p1r7j2dwef.ufs.sh/f/nrPqHGLL1RTljn0lnIziS93GUAyT2Loud5qMEamYgj7C0BVN",
  },
  {
    id: "release",
    label: "Release",
    illustration: "three",
    description:
      "Bring checks and delivery together so your team can release with confidence.",
    backgroundImage:
      "https://p1r7j2dwef.ufs.sh/f/nrPqHGLL1RTlh4cfuGJ0RlaETPbLcZQjyfg2StNvuB13w8rI",
  },
] as const satisfies readonly ExpandableFeature[];

export type ExpandableFeaturesProps = Omit<
  ComponentPropsWithoutRef<"section">,
  "children"
> & {
  eyebrow?: string;
  heading?: string;
  description?: string;
  items?: readonly ExpandableFeature[];
  defaultActiveId?: string;
  autoPlay?: boolean;
  interval?: number;
};

export type FeatureIllustrationProps = {
  className?: string;
};

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(update: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
const getReducedMotion = () => window.matchMedia(reducedMotionQuery).matches;
const getServerReducedMotion = () => true;

export function useFeatureSection({
  eyebrow = "Connected workflow",
  heading = "Move work from idea to launch.",
  description = "Keep planning, collaboration, and delivery connected in one focused workspace.",
  items = expandableFeatures,
  defaultActiveId,
  autoPlay = false,
  interval = 8000,
  ...sectionProps
}: ExpandableFeaturesProps) {
  const headingId = useId();
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const [activeId, setActiveId] = useState(
    defaultActiveId ?? items[0]?.id ?? "",
  );
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">(
    "vertical",
  );
  const activeIndex = Math.max(
    items.findIndex((item) => item.id === activeId),
    0,
  );
  const activeItem = items[activeIndex];
  const duration = Number.isFinite(interval) ? Math.max(1000, interval) : 8000;
  const cycling =
    autoPlay &&
    reducedMotion === false &&
    !paused &&
    !hovered &&
    !focused &&
    visible &&
    items.length > 1;

  useEffect(() => {
    const media = window.matchMedia(
      "(min-width: 640px) and (max-width: 1023px)",
    );
    const update = () =>
      setOrientation(media.matches ? "horizontal" : "vertical");
    const visibility = () => setVisible(document.visibilityState !== "hidden");
    update();
    visibility();
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    if (!cycling || !activeItem) return;
    const timer = window.setTimeout(() => {
      setActiveId(items[(activeIndex + 1) % items.length].id);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [cycling, activeIndex, activeItem, items, duration]);

  function select(value: unknown) {
    if (typeof value !== "string" || !items.some((item) => item.id === value))
      return;
    setActiveId(value);
    setPaused(true);
  }

  return {
    eyebrow,
    heading,
    description,
    items,
    activeItem,
    headingId,
    orientation,
    autoPlay,
    setHovered,
    setFocused,
    cycling,
    duration,
    reducedMotion,
    sectionProps,
    select,
    playbackProps: {
      type: "button" as const,
      disabled: !!reducedMotion,
      onClick: () => setPaused(!paused),
      className:
        "min-h-11 rounded-md border bg-background px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:text-muted-foreground",
      children: reducedMotion
        ? "Automatic cycling off"
        : paused
          ? "Play features"
          : "Pause features",
    },
  };
}

type FeatureState = ReturnType<typeof useFeatureSection>;

export const featureListClass =
  "mt-8 grid min-w-0 gap-x-6 sm:grid-cols-3 lg:mt-auto lg:grid-cols-1 lg:gap-0";
export const featureTabClass =
  "group relative flex min-h-12 min-w-0 items-center gap-3 border-b border-border/60 py-4 text-left text-muted-foreground last:border-b-0 sm:border-b-0 lg:border-b lg:last:border-b-0 hover:text-foreground aria-selected:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
export const featurePanelClass =
  "relative min-w-0 overflow-hidden rounded-[1.4rem] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

export function FeatureLayout({
  state,
  list,
  panels,
  playbackButton,
}: {
  state: FeatureState;
  list: ReactNode;
  panels: ReactNode;
  playbackButton: ReactNode;
}) {
  const {
    eyebrow,
    heading,
    description,
    headingId,
    sectionProps,
    autoPlay,
    setHovered,
    setFocused,
    reducedMotion,
    items,
  } = state;
  const {
    className,
    onMouseEnter,
    onMouseLeave,
    onFocusCapture,
    onBlurCapture,
    ...props
  } = sectionProps;
  return (
    <section
      aria-labelledby={headingId}
      {...props}
      className={cn("py-12 text-foreground md:py-20", className)}
      onMouseEnter={(event) => {
        setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        setHovered(false);
        onMouseLeave?.(event);
      }}
      onFocusCapture={(event) => {
        setFocused(true);
        onFocusCapture?.(event);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
        onBlurCapture?.(event);
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-[2rem] border bg-muted/30 p-2 shadow-sm">
          <div className="grid min-w-0 rounded-[1.5rem] bg-background lg:grid-cols-[0.86fr_1.14fr]">
            <div className="flex min-w-0 flex-col gap-6 p-6 sm:p-8 lg:min-h-[36rem] lg:p-12">
              <div className="max-w-lg">
                <p className="text-sm font-medium text-muted-foreground">
                  {eyebrow}
                </p>
                <h2
                  id={headingId}
                  className="mt-4 text-3xl font-semibold tracking-tight text-balance break-words sm:text-4xl lg:text-5xl"
                >
                  {heading}
                </h2>
                <p className="mt-5 max-w-md leading-7 text-balance break-words text-muted-foreground">
                  {description}
                </p>
              </div>
              {list}
              {autoPlay && items.length > 1 && (
                <div className="flex flex-col items-start gap-2">
                  {playbackButton}
                  <p className="text-xs leading-5 text-muted-foreground">
                    {reducedMotion
                      ? "Respects your reduced-motion preference."
                      : "Pauses while hovered or focused. Choosing a feature stops cycling."}
                  </p>
                </div>
              )}
            </div>
            <div className="grid min-w-0">{panels}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeatureChoice({
  item,
  index,
  state,
}: {
  item: ExpandableFeature;
  index: number;
  state: FeatureState;
}) {
  const active = item.id === state.activeItem?.id;
  return (
    <>
      <span
        aria-hidden="true"
        className="text-xs font-medium text-muted-foreground tabular-nums"
      >
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="min-w-0 text-sm font-medium break-words">
        {item.label}
      </span>
      <span
        aria-hidden="true"
        className="ml-auto grid size-5 shrink-0 place-items-center"
      >
        {active &&
          (state.cycling ? (
            <svg viewBox="0 0 24 24" className="size-5">
              <circle
                cx="12"
                cy="12"
                r="8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-muted-foreground/30"
              />
              <motion.circle
                key={`${item.id}-${state.duration}`}
                cx="12"
                cy="12"
                r="8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 8}
                initial={{ strokeDashoffset: 2 * Math.PI * 8 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: state.duration / 1000, ease: "linear" }}
              />
            </svg>
          ) : (
            <span className="size-2 rounded-full bg-foreground" />
          ))}
      </span>
    </>
  );
}

export function FeatureArtwork({
  item,
  reducedMotion,
}: {
  item: ExpandableFeature;
  reducedMotion: boolean | null;
}) {
  const Illustration = illustrationMap[item.illustration];
  return (
    <figure className="relative flex min-h-[30rem] flex-col justify-center bg-muted lg:min-h-[36rem]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={
          item.backgroundImage
            ? { backgroundImage: `url("${item.backgroundImage}")` }
            : undefined
        }
      />
      {item.backgroundImage && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/20"
        />
      )}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.15 }}
        className="relative flex flex-1 items-center justify-center px-4 py-10 sm:px-8"
      >
        <Illustration />
      </motion.div>
      {item.description && (
        <figcaption className="relative m-4 mt-0 rounded-xl border bg-card px-4 py-3 text-sm leading-6 text-card-foreground sm:m-6 sm:mt-0">
          {item.description}
        </figcaption>
      )}
    </figure>
  );
}

const illustrationMap = {
  one: IllustrationOne,
  two: IllustrationTwo,
  three: IllustrationThree,
};

export function IllustrationOne({ className }: FeatureIllustrationProps) {
  const items = ["Message", "Note", "File"];

  return (
    <div aria-hidden="true" className={cn("w-[88%] max-w-md", className)}>
      <div className="rounded-2xl border bg-background/90 p-4 text-foreground shadow-2xl backdrop-blur-xl sm:p-5">
        <div className="flex items-center gap-2 border-b pb-4">
          <span className="size-2 rounded-full bg-foreground/20" />
          <span className="size-2 rounded-full bg-foreground/10" />
          <span className="ml-auto text-[10px] text-muted-foreground">
            Inbox
          </span>
        </div>

        <div className="mt-4 grid items-center gap-4 sm:grid-cols-[1fr_auto_1.15fr]">
          <div className="space-y-2">
            {items.map((item, index) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-lg border bg-muted/40 p-3"
              >
                <span className="grid size-7 place-items-center rounded-md bg-background text-[10px] font-medium shadow-sm">
                  {index + 1}
                </span>
                <span className="text-xs text-muted-foreground">{item}</span>
              </div>
            ))}
          </div>

          <span className="hidden text-muted-foreground sm:block">→</span>

          <div className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium">New item</span>
              <span className="rounded-full bg-primary/10 px-2 py-1 text-[9px] text-primary">
                Ready
              </span>
            </div>
            <div className="mt-4 h-2 w-3/4 rounded-full bg-muted" />
            <div className="mt-2 h-2 w-1/2 rounded-full bg-muted" />
            <div className="mt-5 flex gap-2">
              <span className="h-6 w-14 rounded-md bg-muted" />
              <span className="h-6 w-10 rounded-md bg-muted/60" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function IllustrationTwo({ className }: FeatureIllustrationProps) {
  const stages = [
    { label: "Plan", state: "Done", complete: true },
    { label: "Build", state: "In progress", active: true },
    { label: "Review", state: "Next" },
  ];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "w-[88%] max-w-md rounded-2xl border bg-background/90 p-4 text-foreground shadow-2xl backdrop-blur-xl sm:p-5",
        className,
      )}
    >
      <div className="flex items-center border-b pb-4">
        <span className="text-xs font-medium">Shared workflow</span>
        <div className="ml-auto flex -space-x-1.5">
          {["A", "B", "C"].map((initial) => (
            <span
              key={initial}
              className="grid size-6 place-items-center rounded-full border-2 border-background bg-muted text-[8px] text-muted-foreground"
            >
              {initial}
            </span>
          ))}
        </div>
      </div>

      <div className="relative mt-4">
        <div className="absolute top-5 bottom-5 left-[17px] w-px bg-border" />

        <div className="space-y-2">
          {stages.map((stage, index) => (
            <div
              key={stage.label}
              className={cn(
                "relative flex items-center gap-3 rounded-xl border p-3",
                stage.active ? "bg-primary/[0.06]" : "bg-card",
              )}
            >
              <span
                className={cn(
                  "relative z-10 grid size-9 place-items-center rounded-full border text-[10px] font-medium",
                  stage.complete
                    ? "bg-primary text-primary-foreground"
                    : stage.active
                      ? "border-primary bg-background text-primary"
                      : "bg-background text-muted-foreground",
                )}
              >
                {stage.complete ? "✓" : index + 1}
              </span>
              <span className="text-xs font-medium">{stage.label}</span>
              <span
                className={cn(
                  "ml-auto rounded-full px-2 py-1 text-[9px]",
                  stage.active
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {stage.state}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function IllustrationThree({ className }: FeatureIllustrationProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "w-[88%] max-w-md rounded-2xl border bg-background/90 p-5 text-foreground shadow-2xl backdrop-blur-xl",
        className,
      )}
    >
      <div className="flex items-center border-b pb-4">
        <span className="text-xs font-medium">Release</span>
        <span className="ml-auto flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] text-primary">
          <span className="size-1.5 rounded-full bg-primary" />
          Live
        </span>
      </div>

      <div className="grid place-items-center py-8 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-primary text-xl text-primary-foreground shadow-sm">
          ✓
        </span>
        <p className="mt-4 text-sm font-medium">Published successfully</p>
        <p className="mt-1 text-[10px] text-muted-foreground">
          Your latest changes are live.
        </p>
      </div>

      <div className="flex items-center gap-3 rounded-xl border bg-muted/30 p-3">
        <div className="min-w-0 flex-1">
          <div className="flex justify-between text-[9px] text-muted-foreground">
            <span>Progress</span>
            <span>100%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-full rounded-full bg-primary" />
          </div>
        </div>
      </div>
    </div>
  );
}
