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
import { flushSync } from "react-dom";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BLOCK_PREVIEW_ACTIVATE_MESSAGE,
  BLOCK_PREVIEW_CHROME_PX,
  BLOCK_PREVIEW_MEASUREMENT_TIMEOUT,
  BLOCK_PREVIEW_MIN_HEIGHT_PX,
  BLOCK_PREVIEW_PREPARED_MESSAGE,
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
    <MeasuredPreviewFrame {...props} />
  );
}

function PagePreviewFrame({
  blockId,
  previewPath,
  reloadKey,
  title,
  width,
  frameRef,
  embedded = false,
}: BlockPreviewFrameProps) {
  return (
    <div
      className={cn(
        "mx-auto h-[min(75dvh,56rem)] min-h-96 max-w-full overflow-hidden bg-background",
        !embedded && "rounded-xl border",
      )}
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

function ComponentPreviewFrame(props: BlockPreviewFrameProps) {
  const minimum = props.minimumHeight ?? BLOCK_PREVIEW_MIN_HEIGHT_PX;
  const estimate = props.previewSize
    ? {
        mobile: getPreviewMinimumHeight(props.previewSize, 390),
        tablet: getPreviewMinimumHeight(props.previewSize, 768),
        desktop: getPreviewMinimumHeight(props.previewSize, 1024),
      }
    : { mobile: minimum, tablet: minimum, desktop: minimum };
  return <MeasuredPreviewFrame {...props} previewEstimate={estimate} />;
}

export function PreviewLoadingSurface({ loading }: { loading: boolean }) {
  const [indicator, setIndicator] = useState<"none" | "skeleton" | "spinner">(
    "none",
  );

  useEffect(() => {
    if (!loading) return;
    const skeleton = window.setTimeout(() => setIndicator("skeleton"), 180);
    const spinner = window.setTimeout(() => setIndicator("spinner"), 500);
    return () => {
      window.clearTimeout(skeleton);
      window.clearTimeout(spinner);
    };
  }, [loading]);

  if (!loading || indicator === "none") return null;

  return (
    <Skeleton
      aria-hidden="true"
      data-preview-loading=""
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <style>{`
        [data-preview-loading] { animation: none; border-radius: inherit; background: var(--background); }
        [data-preview-loading]::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(100deg, transparent 20%, color-mix(in oklab, var(--foreground) 3%, transparent) 50%, transparent 80%);
          transform: translateX(-100%);
          animation: navui-preview-shimmer 2.4s ease-in-out infinite;
        }
        [data-preview-spinner] { animation: navui-preview-spinner 1.1s steps(12) infinite; }
        @keyframes navui-preview-shimmer { to { transform: translateX(100%); } }
        @keyframes navui-preview-spinner { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          [data-preview-loading]::before { animation: none; transform: none; }
          [data-preview-spinner] { animation: none; }
        }
      `}</style>
      {indicator === "spinner" && (
        <div className="absolute inset-0 grid place-items-center">
          <svg
            data-preview-spinner=""
            className="size-5 text-muted-foreground"
            viewBox="0 0 24 24"
            fill="none"
          >
            {Array.from({ length: 12 }, (_, index) => (
              <rect
                key={index}
                x="11"
                y="1"
                width="2"
                height="6"
                rx="1"
                fill="currentColor"
                opacity={(index + 1) / 12}
                transform={`rotate(${index * 30} 12 12)`}
              />
            ))}
          </svg>
        </div>
      )}
    </Skeleton>
  );
}

const defaultBlockEstimate = { mobile: 600, tablet: 600, desktop: 560 };
const previewRootMargin = "320px";

function activatePreview(
  frame: HTMLIFrameElement | null,
  blockId: string,
  instance: string,
  active: boolean,
) {
  frame?.contentWindow?.postMessage(
    {
      type: BLOCK_PREVIEW_ACTIVATE_MESSAGE,
      blockId,
      instance,
      active,
    },
    window.location.origin,
  );
}

function MeasuredPreviewFrame({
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
  const isComponent = blockId.startsWith("components/");
  const host = useRef<HTMLDivElement>(null);
  const [eligible, setEligible] = useState(isComponent);
  const [visible, setVisible] = useState(false);
  const [retry, setRetry] = useState(0);
  const chrome = embedded ? 0 : isComponent ? BLOCK_PREVIEW_CHROME_PX : 2;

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

  useEffect(() => {
    if (!active || !host.current) return;
    if (typeof IntersectionObserver === "undefined") {
      const job = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(job);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setVisible(entries.some((entry) => entry.isIntersecting));
      },
      { root: host.current.closest("[data-application-scroll]") },
    );
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [active]);

  return (
    <div
      ref={host}
      className="@container mx-auto max-w-full"
      style={{
        width: width === "full" ? "100%" : `min(100%, ${width + chrome}px)`,
      }}
    >
      <MeasuredPreviewInstance
        key={`${blockId}:${previewPath}:${reloadKey}:${retry}`}
        blockId={blockId}
        previewPath={previewPath}
        title={title}
        width={width}
        estimate={previewEstimate}
        eligible={eligible}
        visible={visible && active}
        embedded={embedded}
        frameRef={frameRef}
        onRetry={() => setRetry((count) => count + 1)}
      />
    </div>
  );
}

function MeasuredPreviewInstance({
  blockId,
  previewPath,
  title,
  width,
  estimate,
  eligible,
  visible,
  embedded,
  frameRef,
  onRetry,
}: Pick<
  BlockPreviewFrameProps,
  "blockId" | "previewPath" | "title" | "width" | "frameRef" | "embedded"
> & {
  estimate: BlockPreviewEstimate;
  eligible: boolean;
  visible: boolean;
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
  const isComponent = blockId.startsWith("components/");
  const chrome = isComponent ? BLOCK_PREVIEW_CHROME_PX : embedded ? 0 : 2;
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
    const element = isComponent ? frame.current : host.current;
    if (!element) return;
    function update(outerWidth: number) {
      const actual = Math.round(outerWidth - (isComponent ? 0 : chrome));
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
      if (entry) update(entry.contentRect.width + (isComponent ? 0 : chrome));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [cacheKey, chrome, eligible, frame, isComponent, width]);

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
      if (
        event.data?.type === BLOCK_PREVIEW_PREPARED_MESSAGE &&
        event.data.blockId === blockId &&
        event.data.instance === instance
      ) {
        activatePreview(iframe, blockId, instance, visible);
        return;
      }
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
      // The initial report arrives after child layout effects, before its first paint.
      // Commit the measured height and visibility together so entrance motion is visible.
      const update = () => {
        setFailed(false);
        setMeasurement((previous) =>
          previous?.height === height && previous.width === actual
            ? previous
            : { height, width: actual },
        );
      };
      if (event.data.initial) flushSync(update);
      else update();
    }
    activatePreview(frame.current, blockId, instance, visible);
    window.addEventListener("message", acceptMessage);
    return () => window.removeEventListener("message", acceptMessage);
  }, [blockId, cacheKey, eligible, frame, instance, visible]);

  useEffect(() => {
    if (state !== "loading" || !visible) return;
    const timeout = window.setTimeout(() => {
      const iframe = frame.current;
      const content = iframe?.contentDocument?.querySelector<HTMLElement>(
        isComponent
          ? "[data-block-preview-root]"
          : "[data-block-preview-content]",
      );
      if (!iframe || !content?.closest("[data-block-preview-embedded]")) {
        setFailed(true);
        return;
      }
      if (!content.closest("[data-block-preview-mounted]")) {
        setFailed(true);
        return;
      }
      const fallback = isComponent
        ? {
            height: Math.ceil(content.scrollHeight),
            width: iframe.clientWidth,
            failed: Boolean(
              content.querySelector("[data-block-preview-error]"),
            ),
          }
        : readBlockPreviewMeasurement(content, iframe.clientWidth);
      if (fallback.failed || fallback.height < 1 || fallback.width < 1) {
        setFailed(true);
        return;
      }
      cacheBlockPreviewHeight(cacheKey, fallback.width, fallback.height);
      setMeasurement(fallback);
    }, BLOCK_PREVIEW_MEASUREMENT_TIMEOUT);
    return () => window.clearTimeout(timeout);
  }, [cacheKey, frame, isComponent, state, visible]);

  const settledHeight =
    measurement?.width === viewport.width
      ? measurement?.height
      : (viewport.cachedHeight ?? measurement?.height);
  const height =
    settledHeight !== undefined
      ? isComponent
        ? clampBlockPreviewHeight(
            settledHeight,
            getBlockPreviewEstimateAtWidth(
              estimate,
              viewport.width || (width === "full" ? 1024 : width),
            ),
            chrome,
          )
        : settledHeight + chrome
      : viewport.width > 0
        ? getBlockPreviewEstimateAtWidth(
            estimate,
            viewport.width + (isComponent ? 0 : chrome),
          )
        : isComponent
          ? getBlockPreviewEstimateAtWidth(
              estimate,
              width === "full" ? 1024 : width,
            )
          : "var(--preview-estimated-height)";

  return (
    <div
      ref={host}
      data-preview-state={state}
      data-marketing-preview={!isComponent ? "" : undefined}
      data-component-preview={isComponent ? "" : undefined}
      aria-busy={state === "loading" || undefined}
      className={cn(
        "relative overflow-hidden bg-background [--preview-estimated-height:var(--preview-mobile-height)] @min-[40rem]:[--preview-estimated-height:var(--preview-tablet-height)] @min-[64rem]:[--preview-estimated-height:var(--preview-desktop-height)]",
        !embedded &&
          (isComponent
            ? "rounded-xl bg-showcase-frame p-1.5 shadow-inner"
            : "rounded-lg border border-border"),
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
            "block w-full border-0 bg-background",
            isComponent && "rounded-lg",
            state !== "ready" && "pointer-events-none opacity-0",
          )}
          style={{
            height:
              typeof height === "number"
                ? Math.max(height - chrome, 1)
                : "100%",
          }}
          loading={isComponent ? "lazy" : undefined}
          inert={state !== "ready"}
          aria-hidden={state !== "ready" || undefined}
          tabIndex={state === "ready" ? undefined : -1}
          onLoad={() => {
            activatePreview(frame.current, blockId, instance, visible);
            const document = frame.current?.contentDocument;
            if (
              state === "loading" &&
              document &&
              document.URL !== "about:blank" &&
              !document.querySelector("[data-block-preview-root]")
            )
              setFailed(true);
          }}
          onError={() => setFailed(true)}
        />
      )}
      <PreviewLoadingSurface
        key={state === "loading" && visible ? "loading" : "idle"}
        loading={state === "loading" && visible}
      />
      {state === "loading" && visible && (
        <span role="status" className="sr-only">
          Loading {title} preview
        </span>
      )}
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
