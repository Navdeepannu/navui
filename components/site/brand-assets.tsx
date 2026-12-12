"use client";

import { useCallback, useState } from "react";
import { cn } from "cn";
import { ChevronRight, Download } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { CopyButton } from "@/components/blocks/copy-button";
import { Logo, LogoMark, LogoWordmark } from "@/components/site/logo";

import { brandAssets } from "./brand-asset-data";

const assets = {
  logo: {
    component: Logo,
    className: "h-auto w-44 sm:w-56",
  },
  mark: {
    component: LogoMark,
    className: "h-auto w-16 sm:w-20",
  },
  wordmark: {
    component: LogoWordmark,
    className: "h-auto w-32 sm:w-40",
  },
} as const;

type BrandAssetProps = {
  variant: keyof typeof assets;
  title: string;
  stacked?: boolean;
  className?: string;
};

export function BrandAsset({
  variant,
  title,
  stacked = false,
  className,
}: BrandAssetProps) {
  const [source, setSource] = useState("");

  const asset = assets[variant];
  const Asset = asset.component;

  const captureSource = useCallback((element: SVGSVGElement | null) => {
    if (!element) return;

    const svg = element.cloneNode(true) as SVGSVGElement;

    // Remove presentation-specific classes.
    svg.removeAttribute("class");
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");

    const markup = new XMLSerializer().serializeToString(svg);

    setSource(markup);
  }, []);

  const downloadUrl = source
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`
    : undefined;

  return (
    <section
      id={brandAssets[variant].id}
      className={cn("min-w-0 space-y-4", className)}
    >
      <h2 className="text-sm font-medium">{title}</h2>

      <div className="overflow-hidden rounded-2xl bg-card p-1 shadow-sm ring-1 ring-ring/20">
        {/* Brand previews */}
        <div
          className={cn("grid gap-1", stacked ? "grid-cols-1" : "grid-cols-2")}
        >
          <div
            className={cn(
              "flex items-center justify-center rounded-xl bg-white p-8 text-black",
              stacked ? "min-h-56" : "min-h-40 sm:min-h-56",
            )}
          >
            <Asset
              ref={captureSource}
              className={cn("max-w-full", asset.className)}
            />
          </div>

          <div
            className={cn(
              "flex items-center justify-center rounded-xl bg-black p-8 text-white",
              stacked ? "min-h-56" : "min-h-40 sm:min-h-56",
            )}
          >
            <Asset className={cn("max-w-full", asset.className)} />
          </div>
        </div>

        {/* Source controls */}
        <div className="relative mt-1 rounded-xl bg-background">
          <details className="group/source">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl py-2 ps-3 pe-24 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground [&::-webkit-details-marker]:hidden">
              <ChevronRight
                aria-hidden="true"
                className="size-3.5 group-open/source:rotate-90 motion-safe:transition-transform motion-safe:duration-150"
              />

              <span className="group-open/source:hidden">Show SVG</span>

              <span className="hidden group-open/source:inline">Hide SVG</span>
            </summary>

            <div className="border-t">
              <pre
                tabIndex={0}
                aria-label={`${title} SVG source`}
                className="max-h-80 overflow-auto p-4 font-mono text-xs leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <code>{source}</code>
              </pre>
            </div>
          </details>

          {/* Asset actions */}
          {source && (
            <div className="absolute end-1.5 top-1.5 flex items-center gap-0.5">
              <a
                href={downloadUrl}
                download={`${brandAssets[variant].filename}.svg`}
                aria-label={`Download ${title} SVG`}
                className={buttonVariants({
                  variant: "ghost",
                  size: "icon-sm",
                })}
              >
                <Download className="size-3.5" aria-hidden="true" />
              </a>

              <CopyButton
                value={source}
                label={`Copy ${title} SVG`}
                showLabel={false}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
