"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

import { usePreviewLifecycle } from "@/components/library/use-preview-lifecycle";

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
  theme,
  nearby,
  height,
  onHeight,
}: {
  path: string;
  title: string;
  scale: number;
  theme: string;
  nearby: boolean;
  height?: number;
  onHeight?: (height: number) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [source] = useState(() => `${path}/${theme}`);
  const [measured, setMeasured] = useState(false);
  useEffect(() => {
    if (!frame.current || !onHeight) return;
    return observeNaturalThumbnail(frame.current, (next) => {
      onHeight(next);
      setMeasured(true);
    });
  }, [onHeight]);
  useEffect(() => {
    syncDocument(frame.current, theme, nearby);
  }, [theme, nearby]);
  return (
    <iframe
      ref={frame}
      src={source}
      onLoad={() => syncDocument(frame.current, theme, nearby)}
      title={`${title} thumbnail`}
      aria-hidden="true"
      tabIndex={-1}
      sandbox="allow-same-origin"
      loading="eager"
      className="absolute top-0 left-0 origin-top-left border-0 bg-background"
      style={{
        width: 1200,
        height: height ?? `${100 / scale}%`,
        visibility: onHeight && !measured ? "hidden" : undefined,
        transform: `scale(${scale})`,
      }}
    />
  );
}

export function BlockThumbnail({
  path,
  title,
  estimatedHeight,
}: {
  path: string;
  title: string;
  estimatedHeight?: number;
}) {
  const { ref: host, mounted, nearby } = usePreviewLifecycle();
  const [scale, setScale] = useState(0.3);
  const [height, setHeight] = useState(estimatedHeight);
  const { resolvedTheme, forcedTheme } = useTheme();
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setScale(entry.contentRect.width / 1200);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [host]);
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
          ? { aspectRatio: `1200 / ${height ?? estimatedHeight}` }
          : undefined
      }
    >
      {mounted && (
        <ThumbnailFrame
          key={path}
          path={path}
          title={title}
          scale={scale}
          theme={(forcedTheme ?? resolvedTheme) === "dark" ? "dark" : "light"}
          nearby={nearby}
          height={height}
          onHeight={estimatedHeight !== undefined ? setHeight : undefined}
        />
      )}
    </div>
  );
}
