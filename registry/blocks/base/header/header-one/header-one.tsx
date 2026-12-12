"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LogoMark } from "@/components/blocks/logo";

type HeaderLink = {
  label: string;
  href: string;
};

export type HeaderOneProps = {
  brand?: HeaderLink;
  links?: readonly HeaderLink[];
  signIn?: HeaderLink;
  signUp?: HeaderLink;
  logo?: ReactNode;
};

const defaultLinks: readonly HeaderLink[] = [
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "Blog", href: "#blog" },
  { label: "Contact", href: "#contact" },
];

export default function HeaderOne({
  brand = { label: "NavUI", href: "/" },
  links = defaultLinks,
  signIn = { label: "Login", href: "#login" },
  signUp = { label: "Sign up", href: "#sign-up" },
  logo = <LogoMark aria-hidden="true" className="h-auto w-6 shrink-0" />,
}: HeaderOneProps = {}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const desktop = window.matchMedia("(min-width: 64rem)");

    function handleResize(event: MediaQueryListEvent) {
      if (event.matches) {
        setOpen(false);
      }
    }

    desktop.addEventListener("change", handleResize);

    return () => {
      desktop.removeEventListener("change", handleResize);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 text-foreground backdrop-blur-sm">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-5 py-2 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
        {/* Brand */}
        <a
          href={brand.href}
          className="flex min-w-0 items-center gap-2 rounded-sm text-base font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {logo}
          <span className="truncate">{brand.label}</span>
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:block">
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5">
            {links.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  className="rounded-sm text-sm font-medium wrap-anywhere text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Desktop actions */}
        <div className="hidden min-w-0 flex-wrap items-center justify-end gap-2 justify-self-end lg:flex">
          <Button
            variant="ghost"
            nativeButton={false}
            render={<a href={signIn.href} />}
          >
            {signIn.label}
          </Button>

          <Button nativeButton={false} render={<a href={signUp.href} />}>
            {signUp.label}
          </Button>
        </div>

        {/* Mobile navigation */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            aria-label="Open navigation"
            render={
              <Button
                variant="ghost"
                size="icon-lg"
                className="size-11 lg:hidden"
              />
            }
          >
            <Menu className="size-5" aria-hidden="true" />
          </SheetTrigger>

          <SheetContent
            side="right"
            data-header-sheet
            className="overflow-y-auto motion-reduce:transition-none"
          >
            <SheetHeader>
              <SheetTitle>Navigation</SheetTitle>

              <SheetDescription className="sr-only">
                Browse the website and access your account.
              </SheetDescription>
            </SheetHeader>

            <nav aria-label="Mobile navigation" className="px-4">
              <ul className="grid gap-1">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-11 items-center rounded-md px-3 py-1.5 text-base wrap-anywhere text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <SheetFooter className="border-t border-border">
              <Button
                size="lg"
                className="min-h-11 w-full wrap-anywhere whitespace-normal"
                nativeButton={false}
                render={<a href={signUp.href} onClick={() => setOpen(false)} />}
              >
                {signUp.label}
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="min-h-11 w-full wrap-anywhere whitespace-normal"
                nativeButton={false}
                render={<a href={signIn.href} onClick={() => setOpen(false)} />}
              >
                {signIn.label}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
