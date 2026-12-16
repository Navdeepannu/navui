"use client";

import { lazy, Suspense } from "react";
import { cn } from "cn";

import type { IllustrationSlug } from "@/registry/illustration-catalog";
import { usePreviewLifecycle } from "@/components/library/use-preview-lifecycle";

const Preview = lazy(() =>
  import("./illustration-preview").then((module) => ({
    default: module.IllustrationPreview,
  })),
);

export function IllustrationGalleryPreview({
  slug,
}: {
  slug: IllustrationSlug;
}) {
  const { ref, mounted, nearby } = usePreviewLifecycle();
  return (
    <div
      ref={ref}
      data-illustration-preview={slug}
      data-offscreen={!nearby || undefined}
      className={cn(
        "flex w-full items-center justify-center [&[data-offscreen]_*]:[animation-play-state:paused]",
        {
          "min-h-64": !slug.startsWith("ai-"),
          "min-h-144": slug === "revision-cycles",
          "min-h-146 sm:min-h-156 lg:min-h-166": slug === "spend-workflow",
          "min-h-126": slug === "release-workflow",
          "min-h-88 sm:min-h-72": slug === "floating-logos",
          "md:min-h-76": [
            "designed-for-focus",
            "fast-by-default",
            "flexible-at-scale",
          ].includes(slug),
        },
      )}
    >
      {mounted && (
        <Suspense fallback={null}>
          <Preview slug={slug} compact />
        </Suspense>
      )}
    </div>
  );
}
