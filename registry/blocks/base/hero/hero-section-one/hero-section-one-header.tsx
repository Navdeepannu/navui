"use client";

import { useId, useRef, useState } from "react";
import { Layers, Menu, X } from "lucide-react";

import { cn } from "@/lib/utils";

import { buttonVariants } from "@/components/ui/button";
import { NavuiLogo, NavuiLogoMark } from "@/components/ui/svgs/navui";

const navigation = [
  { label: "Product", href: "#product" },
  { label: "Integrations", href: "#integrations" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
];

const navigationLink = cn(
  "text-sm font-medium text-muted-foreground",
  "transition-colors hover:text-foreground",
  "rounded-sm focus-visible:outline-2",
  "focus-visible:outline-offset-4",
  "focus-visible:outline-ring",
);

export default function HeroSectionOneHeader() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <header
      className="@container relative z-20 w-full"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      <div className="mx-auto max-w-7xl px-6">
        <div
          className={cn(
            "grid h-18 grid-cols-[1fr_auto]",
            "items-center gap-6",
            "@min-[768px]:grid-cols-[1fr_auto_1fr]",
          )}
        >
          {/* Brand */}
          <NavuiLogo className="size-15" />

          {/* Desktop navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-7 @min-[768px]:flex"
          >
            {navigation.map((item) => (
              <a key={item.label} href={item.href} className={navigationLink}>
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop action */}
          <div className="hidden justify-end @min-[768px]:flex">
            <a
              href="#get-started"
              className={cn(
                buttonVariants({ size: "sm" }),
                "rounded-full px-4",
              )}
            >
              Get started
            </a>
          </div>

          {/* Mobile menu trigger */}
          <button
            ref={triggerRef}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
            className={cn(
              "grid size-11 place-items-center rounded-lg",
              "text-muted-foreground transition-colors",
              "hover:bg-muted hover:text-foreground",
              "focus-visible:outline-2",
              "focus-visible:outline-ring",
              "@min-[768px]:hidden",
            )}
          >
            {open ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>

        {/* Mobile navigation */}
        <nav
          id={menuId}
          aria-label="Mobile navigation"
          className={cn(
            "border-t border-border/60 pt-3 pb-6",
            "@min-[768px]:hidden",
            !open && "hidden",
          )}
        >
          <div className="flex flex-col">
            {navigation.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex min-h-11 items-center rounded-md",
                  "px-2 text-base font-medium",
                  "text-muted-foreground transition-colors",
                  "hover:bg-muted hover:text-foreground",
                  "focus-visible:outline-2",
                  "focus-visible:outline-ring",
                )}
              >
                {item.label}
              </a>
            ))}
          </div>

          <a
            href="#get-started"
            onClick={() => setOpen(false)}
            className={cn(
              buttonVariants({ size: "lg" }),
              "mt-4 min-h-11 w-full rounded-full",
            )}
          >
            Get started
          </a>
        </nav>
      </div>
    </header>
  );
}
