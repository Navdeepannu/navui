"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  DialogBackdrop,
  DialogContent as MobileDialogContent,
} from "@ui-sdk/react/dialog";
import {
  createResizableController,
  Resizable,
  ResizablePanel,
} from "@ui-sdk/react/resizable";
import { cn } from "cn";
import { AlertCircle, BookOpen, Check, Code2, Terminal } from "lucide-react";

import { trackInteraction } from "@/lib/analytics";

import { Dialog, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ResizableHandle } from "@/registry/components/resizable";
import type { IllustrationSlug } from "@/registry/illustration-catalog";
import type { BlockInstallCommands } from "@/registry/install";
import { usePackageManagerPreference } from "@/components/documentation/package-manager-preference";

import { TooltipContent } from "../ui/tooltip";
import { IllustrationGalleryPreview } from "./illustration-gallery-preview";
import type { IllustrationSource } from "./illustration-source";
import {
  IllustrationSourcePanel,
  type IllustrationSourceState,
} from "./illustration-source-panel";

export type IllustrationGalleryItem = {
  slug: IllustrationSlug;
  title: string;
  description: string;
  usage: string;
  commands: BlockInstallCommands;
};

function IllustrationCard({
  item,
  selected,
  panelId,
  onOpen,
}: {
  item: IllustrationGalleryItem;
  selected: boolean;
  panelId: string;
  onOpen: (trigger: HTMLButtonElement) => void;
}) {
  const [manager] = usePackageManagerPreference();

  const [feedback, setFeedback] = useState<{
    success: boolean;
  } | null>(null);

  useEffect(() => {
    if (!feedback) return;

    const timer = setTimeout(() => {
      setFeedback(null);
    }, 2000);

    return () => clearTimeout(timer);
  }, [feedback]);

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(item.commands[manager]);

      trackInteraction("install_command_copied");

      setFeedback({ success: true });
    } catch {
      setFeedback({ success: false });
    }
  }

  const actionClassName = cn(
    "inline-flex size-8 shrink-0 items-center justify-center",
    "rounded-full text-muted-foreground",
    "transition-colors duration-150",
    "hover:bg-muted hover:text-foreground",
    "focus-visible:outline-2",
    "focus-visible:outline-offset-2",
    "focus-visible:outline-ring",
    "pointer-coarse:size-11",
  );

  return (
    <article
      aria-label={item.title}
      data-illustration-card={item.slug}
      data-selected={selected || undefined}
      className={cn(
        "group/illustration relative flex min-w-0 flex-col",
        "rounded-2xl bg-muted/60 p-1.5",
        "ring-1 ring-foreground/10",
        "transition-colors duration-200",
        "hover:ring-foreground/20",
        "focus-within:ring-ring/60",
        "dark:bg-accent",

        [
          "connection-knot",
          "growth-sparkline",
          "dotted-world-map",
          "designed-for-focus",
        ].includes(item.slug)
          ? "@min-[70rem]/illustration-grid:col-span-4"
          : "@min-[70rem]/illustration-grid:col-span-2",

        [
          "layer-stack",
          "contour-stack",
          "floating-logos",
          "connected-nodes",
          "latency-visualization",
          "revision-cycles",
          "release-workflow",
          "spend-workflow",
        ].includes(item.slug) && "@min-[70rem]/illustration-grid:col-span-3",

        item.slug.startsWith("ai-") &&
          "@min-[70rem]/illustration-grid:col-span-3",

        item.slug === "flexible-at-scale" &&
          "@min-[70rem]/illustration-grid:col-span-6",

        selected && "ring-2 ring-ring/50",
      )}
    >
      {/* Illustration preview */}
      <div
        className={cn(
          "relative flex min-w-0 flex-1 items-center justify-center",
          "overflow-hidden rounded-xl bg-background p-3 sm:p-5",
          item.slug.startsWith("ai-") ? "min-h-60" : "min-h-72",
        )}
      >
        <IllustrationGalleryPreview slug={item.slug} />

        {/* Collapsed indicator */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-3 left-1/2",
            "hidden h-1 w-6 -translate-x-1/2",
            "rounded-full bg-foreground/15",
            "motion-safe:transition-[opacity,scale]",
            "motion-safe:duration-200",
            "[@media(hover:hover)_and_(pointer:fine)]:block",
            "group-hover/illustration:scale-75",
            "group-hover/illustration:opacity-0",
            "group-focus-within/illustration:opacity-0",
            selected && "opacity-0",
          )}
        />

        {/* Floating action bar */}
        <div
          role="group"
          aria-label={`${item.title} actions`}
          className={cn(
            "absolute bottom-3 left-1/2 z-20",
            "flex -translate-x-1/2 items-center gap-0.5",
            "origin-bottom",
            "rounded-full border border-border bg-background/95 p-1",
            "shadow-sm backdrop-blur-md dark:shadow-none",

            "motion-safe:transition-[opacity,scale,translate]",
            "motion-safe:duration-300",
            "motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]",

            "[@media(hover:hover)_and_(pointer:fine)]:pointer-events-none",
            "[@media(hover:hover)_and_(pointer:fine)]:scale-75",
            "[@media(hover:hover)_and_(pointer:fine)]:opacity-0",

            "group-hover/illustration:pointer-events-auto",
            "group-hover/illustration:scale-100",
            "group-hover/illustration:opacity-100",

            "group-focus-within/illustration:pointer-events-auto",
            "group-focus-within/illustration:scale-100",
            "group-focus-within/illustration:opacity-100",

            "motion-reduce:scale-100",

            selected &&
              "[@media(hover:hover)_and_(pointer:fine)]:pointer-events-auto [@media(hover:hover)_and_(pointer:fine)]:scale-100 [@media(hover:hover)_and_(pointer:fine)]:opacity-100",
          )}
        >
          <TooltipProvider delay={300}>
            {/* View source code */}
            <Tooltip>
              <TooltipTrigger
                type="button"
                aria-label={`View code: ${item.title}`}
                aria-expanded={selected}
                aria-controls={selected ? panelId : undefined}
                onClick={(event) => onOpen(event.currentTarget)}
                className={cn(
                  actionClassName,
                  selected && "bg-muted text-foreground",
                )}
              >
                <Code2 aria-hidden="true" className="size-4" />
              </TooltipTrigger>

              <TooltipContent sideOffset={8}>View code</TooltipContent>
            </Tooltip>

            {/* Copy installation command */}
            <Tooltip>
              <TooltipTrigger
                type="button"
                aria-label={`Copy install command: ${item.title}`}
                onClick={() => void copyCommand()}
                className={actionClassName}
              >
                {feedback?.success === true ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : feedback?.success === false ? (
                  <AlertCircle
                    aria-hidden="true"
                    className="size-4 text-destructive"
                  />
                ) : (
                  <Terminal aria-hidden="true" className="size-4" />
                )}
              </TooltipTrigger>

              <TooltipContent sideOffset={8}>
                {feedback?.success === false
                  ? "Couldn't copy. Try again."
                  : `Copy ${manager} command`}
              </TooltipContent>
            </Tooltip>

            {/* View documentation */}
            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    href={`/illustrations/${item.slug}`}
                    aria-label={`View documentation: ${item.title}`}
                  />
                }
                className={actionClassName}
              >
                <BookOpen aria-hidden="true" className="size-4" />
              </TooltipTrigger>

              <TooltipContent sideOffset={8}>View documentation</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Accessible feedback without visible text */}
        <span role="status" className="sr-only">
          {feedback?.success === true
            ? "Install command copied."
            : feedback?.success === false
              ? "Couldn't copy installation command. Try again."
              : ""}
        </span>
      </div>
    </article>
  );
}

const desktopQuery = "(min-width: 1024px)";
function subscribeDesktop(callback: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
const emptyState: IllustrationSourceState = {};

export function IllustrationGallery({
  items,
  children,
}: {
  items: IllustrationGalleryItem[];
  children?: ReactNode;
}) {
  const desktop = useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(desktopQuery).matches,
    () => false,
  );
  const panelId = useId();
  const workspace = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [height, setHeight] = useState<number>();
  const [selected, setSelected] = useState<string>();
  const [open, setOpen] = useState(false);
  const share = useRef(38);
  const [controller] = useState(() => createResizableController());
  const [targets, setTargets] = useState<Record<string, string>>({});
  const [states, setStates] = useState<Record<string, IllustrationSourceState>>(
    {},
  );
  const cache = useRef(new Map<string, IllustrationSource>());
  const requests = useRef(
    new Map<
      string,
      {
        controller: AbortController;
        promise: Promise<IllustrationSource | null>;
      }
    >(),
  );
  const active = items.find((item) => item.slug === selected);
  const showing = Boolean(open && active);
  const split = showing && desktop;

  useEffect(() => {
    controller.setLayout(
      split ? [100 - share.current, share.current] : [100, 0],
    );
  }, [controller, split]);

  useEffect(() => {
    const pending = requests.current;
    return () => {
      for (const request of pending.values()) request.controller.abort();
    };
  }, []);

  useEffect(() => {
    const element = workspace.current;
    const scroller = element?.closest<HTMLElement>("[data-application-scroll]");
    if (!element || !scroller) return;
    function measure() {
      if (!element || !scroller) return;
      const offset =
        element.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop;
      setHeight(Math.max(0, scroller.clientHeight - offset - 32));
    }
    measure();
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(measure);
    observer?.observe(scroller);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  function close() {
    const focused = document.activeElement;
    const restore =
      panel.current?.contains(focused) ||
      (focused instanceof Element &&
        focused.hasAttribute("data-illustration-resize"));
    setOpen(false);
    if (restore) trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!split) return;
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      const focused = document.activeElement;
      const restore =
        panel.current?.contains(focused) ||
        (focused instanceof Element &&
          focused.hasAttribute("data-illustration-resize"));
      setOpen(false);
      if (restore) trigger.current?.focus({ preventScroll: true });
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [split]);

  function loadSource(
    item: IllustrationGalleryItem,
  ): Promise<IllustrationSource | null> {
    const saved = cache.current.get(item.slug);
    if (saved) return Promise.resolve(saved);
    const pending = requests.current.get(item.slug);
    if (pending) return pending.promise;
    const controller = new AbortController();
    setStates((previous) => ({ ...previous, [item.slug]: { loading: true } }));
    const promise = (async () => {
      try {
        const response = await fetch(
          `/illustrations/${item.slug}/source?format=json`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error("Source unavailable");
        const data: IllustrationSource = await response.json();
        if (data.slug !== item.slug || !data.files?.length)
          throw new Error("Source unavailable");
        if (controller.signal.aborted) return null;
        cache.current.set(item.slug, data);
        setStates((previous) => ({
          ...previous,
          [item.slug]: { source: data },
        }));
        return data;
      } catch {
        if (!controller.signal.aborted)
          setStates((previous) => ({
            ...previous,
            [item.slug]: { error: "Source couldn't load. Try again." },
          }));
        return null;
      } finally {
        requests.current.delete(item.slug);
      }
    })();
    requests.current.set(item.slug, { controller, promise });
    return promise;
  }

  const source = active ? (
    <IllustrationSourcePanel
      slug={active.slug}
      title={active.title}
      state={states[active.slug] ?? emptyState}
      onClose={close}
      onRetry={() => void loadSource(active)}
      selectedTarget={targets[active.slug]}
      onSelectFile={(target) =>
        setTargets((previous) => ({ ...previous, [active.slug]: target }))
      }
    />
  ) : null;
  return (
    <div
      ref={workspace}
      data-illustration-workspace=""
      className="h-[calc(100dvh-8rem)] min-h-0 min-w-0"
      style={{ height }}
    >
      <Resizable
        controller={controller}
        disabled={!split}
        onLayoutCommit={(layout) => {
          if (!split) return;
          if (layout[1] === 0) close();
          else share.current = layout[1];
        }}
        className="group/illustration-workspace flex h-full min-h-0 w-full min-w-0"
      >
        <ResizablePanel
          defaultSize={100}
          minSize={desktop ? "280px" : 0}
          className="group-data-dragging/illustration-workspace:transition-none motion-safe:transition-[flex-basis,flex-grow] motion-safe:duration-225"
        >
          <div
            data-illustration-gallery-scroll=""
            className="h-full overflow-y-auto overscroll-contain pr-1"
          >
            {children}
            <div className="@container/illustration-grid">
              <div
                aria-label="Illustration gallery"
                className="grid grid-cols-1 items-stretch gap-2 @min-[36rem]/illustration-grid:grid-cols-2 @min-[70rem]/illustration-grid:grid-cols-6"
              >
                {items.map((item) => (
                  <IllustrationCard
                    key={item.slug}
                    item={item}
                    selected={showing && selected === item.slug}
                    panelId={panelId}
                    onOpen={(button) => {
                      trigger.current = button;
                      setSelected(item.slug);
                      setOpen(true);
                      void loadSource(item);
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </ResizablePanel>
        <ResizableHandle
          data-illustration-resize=""
          aria-label="Resize illustration source panel"
          disabled={!split}
          className={split ? "w-2" : "hidden"}
        />
        <ResizablePanel
          defaultSize={0}
          minSize={desktop ? "280px" : 0}
          maxSize={55}
          collapsible
          collapsedSize={0}
          className="group-data-dragging/illustration-workspace:transition-none motion-safe:transition-[flex-basis,flex-grow] motion-safe:duration-225"
        >
          <section
            ref={panel}
            id={desktop ? panelId : undefined}
            aria-label={
              active
                ? `${active.title} source panel`
                : "Illustration source panel"
            }
            className="h-full min-w-0 overflow-hidden rounded-lg border"
            hidden={!split}
          >
            {desktop && source}
          </section>
        </ResizablePanel>
      </Resizable>
      {!desktop && (
        <Dialog
          open={showing}
          onOpenChange={(next) => {
            if (!next) setOpen(false);
          }}
        >
          <DialogBackdrop />
          <MobileDialogContent
            id={panelId}
            finalFocus={() => trigger.current}
            className="fixed inset-0 m-0 flex h-dvh max-h-dvh w-full max-w-none flex-col overflow-hidden bg-background text-foreground outline-none motion-safe:transition-opacity motion-safe:duration-225 motion-safe:data-ending-style:opacity-0 motion-safe:data-starting-style:opacity-0"
          >
            <DialogTitle className="sr-only">
              {active?.title ?? "Illustration source"}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Installation and source code. Close to return to the gallery.
            </DialogDescription>
            {source}
          </MobileDialogContent>
        </Dialog>
      )}
    </div>
  );
}
