"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BLOCK_PREVIEW_CHROME_PX,
  BLOCK_PREVIEW_MEASUREMENT_TIMEOUT,
  BLOCK_PREVIEW_MIN_HEIGHT_PX,
  cacheBlockPreviewHeight,
  clampBlockPreviewHeight,
  getBlockPreviewEstimateAtWidth,
  getCachedBlockPreviewHeight,
  isBlockPreviewHeightPayload,
  readBlockPreviewMeasurement,
  type BlockPreviewEstimate,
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
  previewEstimate?: BlockPreviewEstimate;
  active?: boolean;
};

export function BlockPreviewFrame(props: BlockPreviewFrameProps) {
  if (props.blockId.startsWith("pages/"))
    return <PagePreviewFrame {...props} />;
  return props.blockId.startsWith("components/") ? (
    <ComponentPreviewFrame {...props} />
  ) : (
    <MarketingPreviewFrame {...props} />
  );
}

function PagePreviewFrame({
  blockId,
  previewPath,
  reloadKey,
  title,
  width,
  frameRef,
}: BlockPreviewFrameProps) {
  return (
    <div
      className="mx-auto h-[min(75dvh,56rem)] min-h-96 max-w-full overflow-hidden rounded-xl border bg-background"
      style={{ width: width === "full" ? "100%" : `min(100%, ${width}px)` }}
    >
      <iframe
        ref={frameRef}
        key={`${blockId}-${reloadKey}`}
        src={previewPath}
        title={`${title} preview`}
        loading="lazy"
        className="block size-full border-0 bg-background"
      />
    </div>
  );
}

function ComponentPreviewFrame({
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
  const hostRef = useRef<HTMLDivElement>(null);
  const chrome = BLOCK_PREVIEW_CHROME_PX;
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

  const frameWidth =
    width === "full"
      ? "100%"
      : `min(100%, ${width + (embedded ? 0 : chrome)}px)`;
  const responsiveMinimum = previewSize
    ? getPreviewMinimumHeight(previewSize, isNarrow ? 390 : 768)
    : minimumHeight;
  const effectiveHeight = clampBlockPreviewHeight(
    contentHeight,
    responsiveMinimum,
    chrome,
  );
  const iframeHeight = Math.max(effectiveHeight - chrome, 1);

  return (
    <div
      ref={hostRef}
      className={
        embedded
          ? "mx-auto max-w-full overflow-hidden"
          : "mx-auto max-w-full overflow-hidden rounded-xl bg-showcase-frame p-1.5 shadow-inner transition-[width,height] duration-200 ease-out motion-reduce:transition-none"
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

const defaultBlockEstimate = { mobile: 600, tablet: 600, desktop: 560 };
const previewRootMargin = "320px";

function MarketingPreviewFrame({
  blockId,
  previewPath,
  reloadKey,
  title,
  width,
  previewEstimate = defaultBlockEstimate,
  active = true,
  embedded = false,
  frameRef,
}: BlockPreviewFrameProps) {
  const host = useRef<HTMLDivElement>(null);
  const [eligible, setEligible] = useState(false);
  const [retry, setRetry] = useState(0);
  const chrome = embedded ? 0 : 2;

  useEffect(() => {
    if (!active || eligible || !host.current) return;
    if (typeof IntersectionObserver === "undefined") {
      const job = requestAnimationFrame(() => setEligible(true));
      return () => cancelAnimationFrame(job);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setEligible(true);
        observer.disconnect();
      },
      {
        root: host.current.closest("[data-application-scroll]"),
        rootMargin: previewRootMargin,
      },
    );
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [active, eligible]);

  return (
    <div
      ref={host}
      className="[container-type:inline-size] mx-auto max-w-full"
      style={{
        width: width === "full" ? "100%" : `min(100%, ${width + chrome}px)`,
      }}
    >
      <MarketingPreviewInstance
        key={`${blockId}:${previewPath}:${reloadKey}:${retry}`}
        blockId={blockId}
        previewPath={previewPath}
        title={title}
        width={width}
        estimate={previewEstimate}
        eligible={eligible}
        embedded={embedded}
        frameRef={frameRef}
        onRetry={() => setRetry((count) => count + 1)}
      />
    </div>
  );
}

function MarketingPreviewInstance({
  blockId,
  previewPath,
  title,
  width,
  estimate,
  eligible,
  embedded,
  frameRef,
  onRetry,
}: Pick<
  BlockPreviewFrameProps,
  "blockId" | "previewPath" | "title" | "width" | "frameRef" | "embedded"
> & {
  estimate: BlockPreviewEstimate;
  eligible: boolean;
  onRetry: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const localRef = useRef<HTMLIFrameElement>(null);
  const frame = frameRef ?? localRef;
  const instance = `navui-preview-${useId()}`;
  const [viewport, setViewport] = useState({
    width: 0,
    cachedHeight: undefined as number | undefined,
  });
  const [measurement, setMeasurement] = useState<{
    width: number;
    height: number;
  }>();
  const [failed, setFailed] = useState(false);
  const chrome = embedded ? 0 : 2;
  // The route identifies the system and the block ID distinguishes provider variants.
  const cacheKey = `${previewPath}:${blockId}`;
  const state = failed
    ? "failed"
    : measurement
      ? "ready"
      : eligible
        ? "loading"
        : "unmounted";

  useLayoutEffect(() => {
    const element = host.current;
    if (!eligible || !element) return;
    function update(outerWidth: number) {
      const actual = Math.round(outerWidth - chrome);
      if (actual <= 0) return;
      setViewport((previous) =>
        previous.width === actual
          ? previous
          : {
              width: actual,
              cachedHeight: getCachedBlockPreviewHeight(cacheKey, actual),
            },
      );
    }
    update(element.getBoundingClientRect().width);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) update(entry.contentRect.width + chrome);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [cacheKey, chrome, eligible, width]);

  useLayoutEffect(() => {
    if (!eligible) return;
    function acceptMessage(event: MessageEvent) {
      const iframe = frame.current;
      if (
        !iframe ||
        event.origin !== window.location.origin ||
        event.source !== iframe.contentWindow
      )
        return;
      if (!isBlockPreviewHeightPayload(event.data)) return;
      const {
        blockId: sourceId,
        instance: sourceInstance,
        width: actual,
        height,
        failed: didFail,
      } = event.data;
      if (
        sourceId !== blockId ||
        sourceInstance !== instance ||
        actual === undefined ||
        (iframe.clientWidth > 0 && actual !== iframe.clientWidth)
      )
        return;
      if (didFail) {
        setFailed(true);
        return;
      }
      cacheBlockPreviewHeight(cacheKey, actual, height);
      setFailed(false);
      setMeasurement((previous) =>
        previous?.height === height && previous.width === actual
          ? previous
          : { height, width: actual },
      );
    }
    window.addEventListener("message", acceptMessage);
    return () => window.removeEventListener("message", acceptMessage);
  }, [blockId, cacheKey, eligible, frame, instance]);

  useEffect(() => {
    if (state !== "loading") return;
    const timeout = window.setTimeout(() => {
      const iframe = frame.current;
      const content = iframe?.contentDocument?.querySelector<HTMLElement>(
        "[data-block-preview-content]",
      );
      if (!iframe || !content?.closest("[data-block-preview-embedded]")) {
        setFailed(true);
        return;
      }
      const fallback = readBlockPreviewMeasurement(content, iframe.clientWidth);
      if (fallback.failed || fallback.height < 1 || fallback.width < 1) {
        setFailed(true);
        return;
      }
      cacheBlockPreviewHeight(cacheKey, fallback.width, fallback.height);
      setMeasurement(fallback);
    }, BLOCK_PREVIEW_MEASUREMENT_TIMEOUT);
    return () => window.clearTimeout(timeout);
  }, [cacheKey, frame, state]);

  const settledHeight =
    measurement?.width === viewport.width
      ? measurement?.height
      : (viewport.cachedHeight ?? measurement?.height);
  const height =
    settledHeight !== undefined
      ? settledHeight + chrome
      : viewport.width > 0
        ? getBlockPreviewEstimateAtWidth(estimate, viewport.width + chrome)
        : "var(--preview-estimated-height)";

  return (
    <div
      ref={host}
      data-preview-state={state}
      data-marketing-preview=""
      aria-busy={state === "loading" || undefined}
      className={cn(
        "relative overflow-hidden bg-background [--preview-estimated-height:var(--preview-mobile-height)] @min-[40rem]:[--preview-estimated-height:var(--preview-tablet-height)] @min-[64rem]:[--preview-estimated-height:var(--preview-desktop-height)] [&_[data-slot=skeleton]]:animate-none [&_[data-slot=skeleton]]:opacity-60",
        !embedded && "rounded-lg border border-border",
      )}
      style={
        {
          height,
          "--preview-mobile-height": `${estimate.mobile}px`,
          "--preview-tablet-height": `${estimate.tablet}px`,
          "--preview-desktop-height": `${estimate.desktop}px`,
        } as CSSProperties
      }
    >
      {eligible && (
        <iframe
          ref={frame}
          name={instance}
          src={previewPath}
          title={`${title} preview`}
          className={cn(
            "block size-full border-0 bg-background motion-safe:transition-opacity motion-safe:duration-150 motion-safe:ease-out",
            state !== "ready" && "pointer-events-none opacity-0",
          )}
          inert={state !== "ready"}
          aria-hidden={state !== "ready" || undefined}
          tabIndex={state === "ready" ? undefined : -1}
          onLoad={() => {
            const document = frame.current?.contentDocument;
            if (
              state === "loading" &&
              document &&
              document.URL !== "about:blank" &&
              !document.querySelector("[data-block-preview-content]")
            )
              setFailed(true);
          }}
          onError={() => setFailed(true)}
        />
      )}
      {state === "unmounted" || state === "loading" ? (
        <Skeleton
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        />
      ) : null}
      {state === "failed" && (
        <div className="absolute inset-0 flex flex-wrap content-center items-center justify-center gap-x-4 gap-y-1 overflow-auto bg-background p-2 text-sm">
          <p role="status" className="text-muted-foreground">
            Preview couldn’t load.
          </p>
          <Button size="sm" variant="outline" onClick={onRetry}>
            Retry
          </Button>
        </div>
      )}
    </div>
  );
}
