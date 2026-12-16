"use client";

import { Component, lazy, Suspense, useState, type ReactNode } from "react";
import { cn } from "cn";
import { Minus, Plus } from "lucide-react";

import { Button } from "@/registry/components/button";
import { PreviewLoadingSurface } from "@/components/blocks/block-preview-frame";
import { usePreviewLifecycle } from "@/components/library/use-preview-lifecycle";

const Orb = lazy(() =>
  import("./not-found-orbit").then((module) => ({
    default: module.NotFoundOrbit,
  })),
);
const Numbers = lazy(() =>
  import("@/registry/components/animated-numbers").then((module) => ({
    default: module.AnimatedNumber,
  })),
);
const ContributionGraph = lazy(
  () => import("@/components/examples/contribution-graph"),
);
const Editor = lazy(() => import("@/components/examples/rich-text-editor"));
const Magnetic = lazy(() =>
  import("@/components/catalog/gallery-demos").then((module) => ({
    default: module.MagneticButtonGallery,
  })),
);
const Rail = lazy(() =>
  import("@/components/catalog/gallery-demos").then((module) => ({
    default: module.RailNavGallery,
  })),
);
const Knot = lazy(() =>
  import("@/registry/illustrations/connection-knot").then((module) => ({
    default: module.ConnectionKnot,
  })),
);
const Connection = lazy(() =>
  import("@/registry/illustrations/brand-connection").then((module) => ({
    default: module.BrandConnection,
  })),
);
const Globe = lazy(() =>
  import("@/registry/illustrations/globe").then((module) => ({
    default: module.Globe,
  })),
);

export type OverviewPreviewId =
  | "orb"
  | "numbers"
  | "contributions"
  | "editor"
  | "magnetic"
  | "rail"
  | "knot"
  | "globe"
  | "connection";

class PreviewBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p
        role="status"
        className="p-4 text-center text-sm leading-6 text-muted-foreground"
      >
        Preview unavailable. Open its documentation using the link below.
      </p>
    ) : (
      this.props.children
    );
  }
}

function NumberStudy() {
  const [value, setValue] = useState(2486);
  return (
    <div className="flex flex-col items-center gap-5">
      <output
        aria-live="polite"
        aria-label="Example count"
        className="text-5xl font-medium tracking-tight tabular-nums"
      >
        <Numbers value={value} duration={0.35} />
      </output>
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Decrease example count"
          disabled={value < 10}
          onClick={() => setValue((current) => current - 10)}
        >
          <Minus aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Increase example count"
          onClick={() => setValue((current) => current + 10)}
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
      <p className="sr-only">Illustrative values.</p>
    </div>
  );
}

function PreviewContent({ id }: { id: OverviewPreviewId }) {
  switch (id) {
    case "orb":
      return <Orb startDelay={0} />;
    case "numbers":
      return <NumberStudy />;
    case "contributions":
      return (
        <div className="w-full min-w-0">
          <ContributionGraph />
          <p className="sr-only">Illustrative activity data.</p>
        </div>
      );
    case "editor":
      return <Editor />;
    case "magnetic":
      return <Magnetic />;
    case "rail":
      return <Rail />;
    case "knot":
      return (
        <Knot
          title="Interwoven connection strands"
          className="w-full max-w-sm"
        />
      );
    case "globe":
      return <Globe className="w-full max-w-44" />;
    case "connection":
      return <Connection className="w-full" />;
  }
}

export function OverviewPreview({
  id,
  className,
}: {
  id: OverviewPreviewId;
  className?: string;
}) {
  const { ref, mounted, nearby } = usePreviewLifecycle();
  return (
    <div
      ref={ref}
      data-overview-preview={id}
      data-offscreen={!nearby || undefined}
      className={cn(
        "relative flex w-full min-w-0 items-center justify-center p-5 sm:p-6 [&[data-offscreen]_*]:[animation-play-state:paused]",
        className,
      )}
    >
      {mounted && (
        <PreviewBoundary key={id}>
          <Suspense fallback={<PreviewLoadingSurface loading />}>
            <PreviewContent id={id} />
          </Suspense>
        </PreviewBoundary>
      )}
    </div>
  );
}
