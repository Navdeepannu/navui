"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";

import {
  BLOCK_PREVIEW_ACTIVATE_MESSAGE,
  BLOCK_PREVIEW_HEIGHT_MESSAGE,
  BLOCK_PREVIEW_PREPARED_MESSAGE,
  readBlockPreviewMeasurement,
} from "@/components/blocks/block-preview-height";

export function BlockPreviewResizeReporter({
  blockId,
  children,
}: {
  blockId: string;
  children?: ReactNode;
}) {
  return children === undefined ? (
    <HeightReporter blockId={blockId} />
  ) : (
    <PreviewMountGate blockId={blockId}>
      {children}
      <HeightReporter blockId={blockId} />
    </PreviewMountGate>
  );
}

function PreviewMountGate({
  blockId,
  children,
}: {
  blockId: string;
  children: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);

  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>(
      "[data-block-preview-root]",
    );
    const managed =
      window.self !== window.top && window.name.startsWith("navui-preview-");
    let disposed = false;
    if (!managed) {
      queueMicrotask(() => {
        if (!disposed) setMounted(true);
      });
      return () => {
        disposed = true;
      };
    }
    if (!root) return;
    root.dataset.blockPreviewEmbedded = "";
    let fontsReady = false;
    let activated = false;
    const parentRoot = window.parent.document.documentElement;
    const html = document.documentElement;

    function syncTheme() {
      const dark = parentRoot.classList.contains("dark");
      if (html.classList.contains("dark") !== dark)
        html.classList.toggle("dark", dark);
      if (html.classList.contains("light") === dark)
        html.classList.toggle("light", !dark);
      const scheme = dark ? "dark" : "light";
      if (html.style.colorScheme !== scheme) html.style.colorScheme = scheme;
    }
    function mountWhenReady() {
      if (!disposed && activated && fontsReady) {
        syncTheme();
        setMounted(true);
      }
    }
    function activate(event: MessageEvent) {
      if (
        event.origin !== window.location.origin ||
        event.source !== window.parent ||
        event.data?.type !== BLOCK_PREVIEW_ACTIVATE_MESSAGE ||
        event.data.blockId !== blockId ||
        event.data.instance !== window.name
      )
        return;
      activated = event.data.active === true;
      mountWhenReady();
    }
    async function prepare() {
      if (document.readyState === "loading") {
        await new Promise<void>((resolve) => {
          onDocumentReady = () => resolve();
          document.addEventListener("DOMContentLoaded", onDocumentReady, {
            once: true,
          });
        });
      }
      if (disposed) return;
      // Load the preview's font families before mounting animation-bearing content.
      if (document.fonts) {
        const styles = getComputedStyle(html);
        await Promise.all(
          ["--font-inter", "--font-geist", "--font-geist-mono"].map((token) => {
            const family = styles.getPropertyValue(token).trim();
            return family
              ? document.fonts.load(`16px ${family}`).catch(() => [])
              : undefined;
          }),
        );
        await document.fonts.ready;
      }
      fontsReady = true;
      mountWhenReady();
    }
    let onDocumentReady: (() => void) | undefined;
    syncTheme();
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(parentRoot, {
      attributes: true,
      attributeFilter: ["class"],
    });
    themeObserver.observe(html, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });
    window.addEventListener("message", activate);
    window.parent.postMessage(
      { type: BLOCK_PREVIEW_PREPARED_MESSAGE, blockId, instance: window.name },
      window.location.origin,
    );
    void prepare();

    return () => {
      disposed = true;
      themeObserver.disconnect();
      window.removeEventListener("message", activate);
      if (onDocumentReady)
        document.removeEventListener("DOMContentLoaded", onDocumentReady);
      delete root.dataset.blockPreviewEmbedded;
      delete root.dataset.blockPreviewMounted;
    };
  }, [blockId]);

  return mounted ? children : null;
}

function HeightReporter({ blockId }: { blockId: string }) {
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
    root.dataset.blockPreviewEmbedded = "";
    root.dataset.blockPreviewMounted = "";
    const instance = window.name;
    let ready = !document.fonts || document.fonts.status === "loaded";
    let disposed = false;
    let pending = 0;
    let first = true;
    let previous: ReturnType<typeof readBlockPreviewMeasurement> | undefined;

    function reportHeight() {
      pending = 0;
      if (!ready || !content) return;
      const next = isComponent
        ? {
            height: Math.ceil(content.scrollHeight),
            width: window.innerWidth,
            failed: Boolean(
              content.querySelector("[data-block-preview-error]"),
            ),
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
      const data = {
        type: BLOCK_PREVIEW_HEIGHT_MESSAGE,
        blockId,
        instance,
        ...next,
        initial: first,
      };
      if (first) {
        // A synchronous same-origin report commits the parent size before the first
        // animation frame. Later resize reports keep the existing message channel.
        try {
          window.parent.dispatchEvent(
            new window.MessageEvent("message", {
              data,
              origin: window.location.origin,
              source: window,
            }),
          );
        } catch {
          window.parent.postMessage(data, window.location.origin);
        }
        first = false;
      } else {
        window.parent.postMessage(data, window.location.origin);
      }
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
    queueMicrotask(() => {
      if (!disposed) reportHeight();
    });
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
      delete root.dataset.blockPreviewMounted;
    };
  }, [blockId]);

  return null;
}
