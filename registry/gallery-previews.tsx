"use client";

import { lazy, type ComponentType } from "react";

import type { PreviewSource } from "./component-previews";

export const galleryPreviews: Partial<Record<PreviewSource, ComponentType>> = {
  "components/examples/animated-numbers.tsx": lazy(() =>
    import("@/components/examples/animated-numbers").then((module) => ({
      default: () => <module.default presentation="gallery" />,
    })),
  ),
  "components/examples/contribution-graph.tsx": lazy(
    () => import("@/components/examples/contribution-graph"),
  ),
  "components/examples/magnetic-button.tsx": lazy(() =>
    import("@/components/catalog/gallery-demos").then((module) => ({
      default: module.MagneticButtonGallery,
    })),
  ),
  "components/examples/proximity-nav.tsx": lazy(
    () => import("@/components/examples/proximity-nav"),
  ),
  "components/examples/rail-nav-compact.tsx": lazy(() =>
    import("@/components/catalog/gallery-demos").then((module) => ({
      default: module.RailNavGallery,
    })),
  ),
  "components/examples/rich-text-editor.tsx": lazy(
    () => import("@/components/examples/rich-text-editor"),
  ),
};
