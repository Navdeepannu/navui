"use client";

import { Component, Suspense, useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/registry/components/button";
import { galleryPreviews } from "@/registry/gallery-previews";
import type { PreviewSource } from "@/registry/component-previews";
import type { GalleryPresentation } from "@/registry/types";

type GalleryEntry = {
  slug: string;
  title: string;
  preview: PreviewSource;
  gallery?: GalleryPresentation;
};

class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <p role="status" className="text-center text-sm text-muted-foreground">Preview couldn’t load. Open its documentation to try again.</p>
      : this.props.children;
  }
}

function GalleryCard({ item }: { item: GalleryEntry }) {
  const host = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [ready, setReady] = useState(false);
  const [nearby, setNearby] = useState(false);
  const Preview = galleryPreviews[item.preview];
  const size = item.gallery?.size ?? "standard";

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setNearby(entry.isIntersecting);
      if (entry.isIntersecting) setReady(true);
    }, { rootMargin: "200px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <article aria-labelledby={titleId} className="group/gallery flex h-full min-w-0 flex-col rounded-2xl bg-muted/70 shadow-sm ring-1 ring-foreground/10 motion-safe:transition-[box-shadow,background-color] motion-safe:duration-150 hover:bg-muted hover:ring-foreground/20 focus-within:ring-ring/60">
      <div ref={host} data-gallery-preview={item.slug} data-offscreen={!nearby || undefined} className={cn(
        "relative flex min-w-0 flex-1 rounded-2xl p-5 text-foreground [&_nav]:max-w-full [&_dl]:max-w-full [&[data-offscreen]_*]:[animation-play-state:paused]",
        size === "tall" ? "min-h-112" : size === "standard" ? "min-h-52" : "min-h-44",
        item.gallery?.align === "start" ? "items-start justify-start" : "items-center justify-center",
        item.gallery?.background === "muted" ? "bg-muted/40" : "bg-background",
      )}>
        <PreviewBoundary>
          {!Preview ? (
            <p role="status" className="text-sm text-muted-foreground">Preview is available in the documentation.</p>
          ) : ready ? (
            <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Loading preview…</p>}><Preview /></Suspense>
          ) : (
            <Button variant="ghost" onClick={() => { setReady(true); setNearby(true); }}>Load {item.title} preview</Button>
          )}
        </PreviewBoundary>
      </div>
      <h2 id={titleId} className="text-sm font-medium tracking-tight">
        <Link data-gallery-documentation href={`/components/${item.slug}`} className="flex min-h-12 items-center justify-between gap-3 rounded-b-2xl px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
          {item.title}
          <ArrowUpRightIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground motion-safe:transition-transform motion-safe:duration-150 group-hover/gallery:translate-x-0.5 group-hover/gallery:-translate-y-0.5 group-focus-within/gallery:translate-x-0.5" />
        </Link>
      </h2>
    </article>
  );
}

export function ComponentGallery({ items, visibleSlugs }: { items: readonly GalleryEntry[]; visibleSlugs: readonly string[] }) {
  return (
    <ul aria-label="Interactive component gallery" className="grid grid-cols-1 gap-5 @2xl:grid-cols-2 @5xl:grid-cols-3 @5xl:auto-rows-[minmax(16rem,auto)]">
      {items.map(item => <li key={item.slug} hidden={!visibleSlugs.includes(item.slug)} className={cn(
        "min-w-0",
        (item.gallery?.columnSpan ?? (item.gallery?.size === "wide" ? 2 : 1)) === 2 && "@5xl:col-span-2",
        (item.gallery?.rowSpan ?? (item.gallery?.size === "tall" ? 2 : 1)) === 2 && "@5xl:row-span-2",
      )}><GalleryCard item={item} /></li>)}
    </ul>
  );
}
