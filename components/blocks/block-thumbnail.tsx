"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

import { usePreviewLifecycle } from "@/components/library/use-preview-lifecycle";

import { PreviewLoadingSurface } from "./block-preview-frame";
import {
  getBlockPreviewEstimateAtWidth,
  type BlockPreviewEstimate,
} from "./block-preview-height";
import { observeNaturalThumbnail } from "./block-thumbnail-size";

function syncDocument(
  frame: HTMLIFrameElement | null,
  theme: string,
  nearby: boolean,
) {
  const document = frame?.contentDocument;
  if (
    !document?.documentElement ||
    !document.head ||
    document.URL === "about:blank"
  )
    return;
  for (const element of [
    document.documentElement,
    document.querySelector("[data-block-thumbnail]"),
  ]) {
    if (!element) continue;
    element.classList.toggle("dark", theme === "dark");
    element.classList.toggle("light", theme !== "dark");
  }
  document.documentElement.style.colorScheme = theme;
  document.documentElement.toggleAttribute(
    "data-navui-preview-paused",
    !nearby,
  );
  if (!document.querySelector("style[data-navui-thumbnail-lifecycle]")) {
    const style = document.createElement("style");
    style.dataset.navuiThumbnailLifecycle = "";
    style.textContent =
      "html[data-navui-preview-paused] *,html[data-navui-preview-paused] *::before,html[data-navui-preview-paused] *::after{animation-play-state:paused!important}";
    document.head.append(style);
  }
}

function ThumbnailFrame({
  path,
  title,
  scale,
  viewportWidth,
  theme,
  nearby,
  height,
  onHeight,
}: {
  path: string;
  title: string;
  scale: number;
  viewportWidth: number;
  theme: string;
  nearby: boolean;
  height?: number;
  onHeight?: (height: number) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [source] = useState(() => `${path}/${theme}`);
  const [measured, setMeasured] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!frame.current) return;
    return observeNaturalThumbnail(frame.current, (next) => {
      onHeight?.(next);
      setMeasured(true);
    });
  }, [onHeight]);
  useEffect(() => {
    syncDocument(frame.current, theme, nearby);
  }, [theme, nearby]);
  return (
    <>
      <iframe
        ref={frame}
        src={source}
        onLoad={() => {
          syncDocument(frame.current, theme, nearby);
          const doc = frame.current?.contentDocument;
          if (
            doc &&
            doc.URL !== "about:blank" &&
            !doc.querySelector("[data-block-thumbnail]")
          )
            setFailed(true);
        }}
        onError={() => setFailed(true)}
        title={`${title} thumbnail`}
        aria-hidden="true"
        tabIndex={-1}
        sandbox="allow-same-origin"
        loading="eager"
        className="absolute top-0 left-0 origin-top-left border-0 bg-background"
        style={{
          width: viewportWidth,
          height: height ?? `${100 / scale}%`,
          visibility: !measured ? "hidden" : undefined,
          transform: `scale(${scale})`,
        }}
      />
      <PreviewLoadingSurface
        key={!measured && nearby && !failed ? "loading" : "idle"}
        loading={!measured && nearby && !failed}
      />
      {failed && (
        <div className="absolute inset-0 grid place-items-center bg-background p-4 text-xs text-muted-foreground">
          Preview unavailable
        </div>
      )}
    </>
  );
}

export function BlockThumbnail({
  path,
  title,
  estimatedHeight,
  responsive = false,
}: {
  path: string;
  title: string;
  estimatedHeight?: number | BlockPreviewEstimate;
  responsive?: boolean;
}) {
  const { ref: host, mounted, nearby } = usePreviewLifecycle();
  const [viewport, setViewport] = useState({
    scale: responsive ? 1 : 0.3,
    width: responsive ? 360 : 1200,
  });
  const [height, setHeight] = useState<number>();
  const estimate =
    typeof estimatedHeight === "number"
      ? estimatedHeight
      : estimatedHeight &&
        getBlockPreviewEstimateAtWidth(estimatedHeight, viewport.width);
  const { resolvedTheme, forcedTheme } = useTheme();
  useLayoutEffect(() => {
    const element = host.current;
    if (!element) return;
    function update(width: number) {
      if (width <= 0) return;
      const viewportWidth = responsive
        ? Math.max(360, Math.round(width))
        : 1200;
      setViewport((previous) =>
        previous.width === viewportWidth &&
        previous.scale === width / viewportWidth
          ? previous
          : { width: viewportWidth, scale: width / viewportWidth },
      );
    }
    update(element.getBoundingClientRect().width);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) update(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [host, responsive]);
  return (
    <div
      ref={host}
      data-natural-thumbnail={estimatedHeight !== undefined ? "" : undefined}
      className={
        estimatedHeight !== undefined
          ? "pointer-events-none relative w-full"
          : "pointer-events-none absolute inset-0"
      }
      style={
        estimatedHeight !== undefined
          ? responsive
            ? { height: (height ?? estimate ?? 0) * viewport.scale }
            : { aspectRatio: `${viewport.width} / ${height ?? estimate}` }
          : undefined
      }
    >
      {mounted && (
        <ThumbnailFrame
          key={path}
          path={path}
          title={title}
          scale={viewport.scale}
          viewportWidth={viewport.width}
          theme={(forcedTheme ?? resolvedTheme) === "dark" ? "dark" : "light"}
          nearby={nearby}
          height={height ?? estimate}
          onHeight={estimatedHeight !== undefined ? setHeight : undefined}
        />
      )}
    </div>
  );
}
