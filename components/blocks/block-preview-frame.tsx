"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import {
  BLOCK_PREVIEW_CHROME_PX,
  BLOCK_PREVIEW_MIN_HEIGHT_PX,
  clampBlockPreviewHeight,
  isBlockPreviewHeightPayload,
} from "@/components/blocks/block-preview-height";
import {
  getPreviewMinimumHeight,
  previewMobileBreakpoint,
  type ComponentPreviewSize,
} from "@/components/documentation/preview-size";

export type BlockPreviewWidth = "full" | 768 | 390;

type BlockPreviewFrameProps = {
  blockId: string;
  previewPath: string;
  reloadKey: number;
  title: string;
  width: BlockPreviewWidth;
  minimumHeight?: number;
  previewSize?: ComponentPreviewSize;
  frameRef?: RefObject<HTMLIFrameElement | null>;
  embedded?: boolean;
};

export function BlockPreviewFrame({
  blockId,
  previewPath,
  reloadKey,
  title,
  width,
  minimumHeight = BLOCK_PREVIEW_MIN_HEIGHT_PX,
  previewSize,
  frameRef,
  embedded = false,
}: BlockPreviewFrameProps) {
  const localRef = useRef<HTMLIFrameElement>(null);
  const iframeRef = frameRef ?? localRef;
  const [contentHeight, setContentHeight] = useState(0);
  const [isNarrow, setIsNarrow] = useState(width === 390);

  useEffect(() => {
    const frame = iframeRef.current;
    if (!previewSize || !frame) return;
    const measureWidth = (width: number) => {
      if (width > 0) setIsNarrow(width < previewMobileBreakpoint);
    };
    measureWidth(frame.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => {
      if (entry) measureWidth(entry.contentRect.width);
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [iframeRef, previewSize]);

  function measureLoadedPreview() {
    const previewRoot = iframeRef.current?.contentDocument?.querySelector(
      "[data-block-preview-root]",
    );
    const contentHeight =
      previewRoot?.scrollHeight ??
      iframeRef.current?.contentDocument?.documentElement.scrollHeight;

    if (contentHeight && contentHeight > 0) {
      setContentHeight(contentHeight);
    }
  }

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (!isBlockPreviewHeightPayload(event.data)) return;
      if (event.data.blockId !== blockId) return;

      setContentHeight(event.data.height);
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [blockId, iframeRef]);

  const frameWidth = width === "full" ? "100%" : `min(100%, ${width}px)`;
  const responsiveMinimum = previewSize
    ? getPreviewMinimumHeight(previewSize, isNarrow ? 390 : 768)
    : minimumHeight;
  const effectiveHeight = clampBlockPreviewHeight(
    contentHeight,
    responsiveMinimum,
  );
  const iframeHeight = Math.max(effectiveHeight - BLOCK_PREVIEW_CHROME_PX, 1);

  return (
    <div
      className={
        embedded
          ? "mx-auto max-w-full overflow-hidden"
          : "mx-auto max-w-full overflow-hidden rounded-xl ring-1 ring-border/70 transition-[width,height] duration-200 ease-out motion-reduce:transition-none"
      }
      style={{ width: frameWidth, height: effectiveHeight }}
    >
      <iframe
        ref={iframeRef}
        key={`${blockId}-${reloadKey}`}
        src={previewPath}
        title={`${title} preview`}
        loading="lazy"
        className="block w-full rounded-lg border-0 bg-background"
        style={{ height: iframeHeight }}
        onLoad={measureLoadedPreview}
      />
    </div>
  );
}
