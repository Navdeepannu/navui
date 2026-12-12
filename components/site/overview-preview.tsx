"use client";

import { lazy, Suspense } from "react";

import { usePreviewLifecycle } from "@/components/library/use-preview-lifecycle";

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
const Ascii = lazy(() =>
  import("@/components/ui/ascii-logo").then((module) => ({
    default: module.AsciiLogo,
  })),
);
const Orb = lazy(() =>
  import("./not-found-orbit").then((module) => ({
    default: module.NotFoundOrbit,
  })),
);

export type OverviewPreviewId =
  | "numbers"
  | "contributions"
  | "editor"
  | "magnetic"
  | "knot"
  | "connection"
  | "ascii"
  | "orb";

function PreviewContent({ id }: { id: OverviewPreviewId }) {
  switch (id) {
    case "numbers":
      return (
        <div className="grid gap-3 text-center">
          <p className="text-6xl font-medium tracking-tight tabular-nums">
            <Numbers value={2486} />
          </p>
          <p className="text-xs text-muted-foreground">
            An illustrative count. Real, accessible motion.
          </p>
        </div>
      );
    case "contributions":
      return <ContributionGraph />;
    case "editor":
      return <Editor />;
    case "magnetic":
      return <Magnetic />;
    case "knot":
      return <Knot className="w-full max-w-lg" />;
    case "connection":
      return <Connection className="w-full" />;
    case "ascii":
      return <Ascii src="/icon.svg" className="w-full border-0" />;
    case "orb":
      return <Orb />;
  }
}

export function OverviewPreview({ id }: { id: OverviewPreviewId }) {
  const { ref, mounted, nearby } = usePreviewLifecycle();
  return (
    <div
      ref={ref}
      data-offscreen={!nearby || undefined}
      className="flex min-h-64 w-full items-center justify-center p-5 sm:p-7 [&[data-offscreen]_*]:[animation-play-state:paused]"
    >
      {mounted && (
        <Suspense fallback={null}>
          <PreviewContent id={id} />
        </Suspense>
      )}
    </div>
  );
}
