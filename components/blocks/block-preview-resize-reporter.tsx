"use client";

import { useLayoutEffect } from "react";

import {
  BLOCK_PREVIEW_HEIGHT_MESSAGE,
  readBlockPreviewMeasurement,
} from "@/components/blocks/block-preview-height";

export function BlockPreviewResizeReporter({ blockId }: { blockId: string }) {
  useLayoutEffect(() => {
    if (window.self === window.top) return;

    const root = document.querySelector<HTMLElement>(
      "[data-block-preview-root]",
    );
    const isComponent = blockId.startsWith("components/");
    const content = isComponent
      ? root
      : root?.querySelector<HTMLElement>("[data-block-preview-content]");
    if (!root || !content) return;
    if (!isComponent) root.dataset.blockPreviewEmbedded = "";
    const instance = window.name;
    let ready =
      isComponent || !document.fonts || document.fonts.status === "loaded";
    let disposed = false;
    let pending = 0;
    let previous: ReturnType<typeof readBlockPreviewMeasurement> | undefined;

    function reportHeight() {
      pending = 0;
      if (!ready || !content) return;
      const next = isComponent
        ? {
            height: Math.ceil(content.scrollHeight),
            width: window.innerWidth,
            failed: false,
          }
        : readBlockPreviewMeasurement(content, window.innerWidth);
      if (next.height <= 0 || next.width <= 0) {
        previous = undefined;
        return;
      }
      if (
        next.height === previous?.height &&
        next.width === previous.width &&
        next.failed === previous.failed
      )
        return;
      previous = next;
      window.parent.postMessage(
        { type: BLOCK_PREVIEW_HEIGHT_MESSAGE, blockId, instance, ...next },
        window.location.origin,
      );
    }

    function schedule() {
      if (!disposed && !pending)
        pending = window.requestAnimationFrame(reportHeight);
    }

    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(schedule);
    observer?.observe(content);
    const headerObserver =
      root.dataset.blockCategory === "header" &&
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(schedule)
        : undefined;
    headerObserver?.observe(content, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-expanded"],
    });
    reportHeight();
    if (!ready) {
      void document.fonts.ready.then(() => {
        ready = true;
        schedule();
      });
    }
    document.fonts?.addEventListener("loadingdone", schedule);
    window.addEventListener("load", schedule, true);
    window.addEventListener("resize", schedule);

    return () => {
      disposed = true;
      observer?.disconnect();
      headerObserver?.disconnect();
      window.cancelAnimationFrame(pending);
      document.fonts?.removeEventListener("loadingdone", schedule);
      window.removeEventListener("load", schedule, true);
      window.removeEventListener("resize", schedule);
      delete root.dataset.blockPreviewEmbedded;
    };
  }, [blockId]);

  return null;
}
