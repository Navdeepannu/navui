"use client";

import { useEffect } from "react";

import { BLOCK_PREVIEW_HEIGHT_MESSAGE } from "@/components/blocks/block-preview-height";

type BlockPreviewResizeReporterProps = {
  blockId: string;
};

export function BlockPreviewResizeReporter({
  blockId,
}: BlockPreviewResizeReporterProps) {
  useEffect(() => {
    if (window.self === window.top) return;

    const previewRoot = document.querySelector<HTMLElement>(
      "[data-block-preview-root]",
    );

    let lastHeight = 0;
    let pending = 0;
    const reportHeight = () => {
      pending = 0;
      const content = blockId.startsWith("components/")
        ? previewRoot
        : previewRoot?.firstElementChild;
      const navigation = previewRoot?.querySelector("header > nav");
      const height = Math.ceil(
        Math.max(
          content?.scrollHeight ?? document.documentElement.scrollHeight,
          navigation?.getBoundingClientRect().bottom ?? 0,
          previewRoot?.dataset.blockCategory === "header" ? 320 : 0,
        ),
      );

      if (height <= 0 || height === lastHeight) return;
      lastHeight = height;

      window.parent.postMessage(
        { type: BLOCK_PREVIEW_HEIGHT_MESSAGE, blockId, height },
        window.location.origin,
      );
    };

    reportHeight();

    const schedule = () => {
      if (!pending) pending = window.requestAnimationFrame(reportHeight);
    };
    const resizeObserver = new ResizeObserver(schedule);
    if (previewRoot) resizeObserver.observe(previewRoot);
    if (previewRoot?.firstElementChild)
      resizeObserver.observe(previewRoot.firstElementChild);
    const navigation = previewRoot?.querySelector("header > nav");
    if (navigation) resizeObserver.observe(navigation);

    window.addEventListener("load", schedule);
    window.addEventListener("resize", schedule);

    return () => {
      resizeObserver.disconnect();
      window.cancelAnimationFrame(pending);
      window.removeEventListener("load", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [blockId]);

  return null;
}
