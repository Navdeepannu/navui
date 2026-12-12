"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import { Menu, X } from "lucide-react";

import { LogoMark } from "@/components/blocks/logo";

import { Button } from "../../sdk/button";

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

export default function HeaderOneUISDK({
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
          <Button variant="ghost" render={<a href={signIn.href} />}>
            {signIn.label}
          </Button>

          <Button render={<a href={signUp.href} />}>{signUp.label}</Button>
        </div>

        {/* Mobile navigation */}
        <Dialog open={open} onOpenChange={setOpen} closeOnOutsidePress>
          <DialogTrigger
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
          </DialogTrigger>

          <DialogBackdrop className="fixed inset-0 z-50 bg-black/10 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-xs motion-safe:transition-opacity motion-safe:duration-150" />
          <DialogContent
            data-header-sheet
            className="fixed inset-y-0 right-0 left-auto z-50 m-0 flex h-full max-h-none w-3/4 max-w-none flex-col gap-4 overflow-y-auto border-l border-border bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg data-ending-style:translate-x-10 data-ending-style:opacity-0 data-starting-style:translate-x-10 data-starting-style:opacity-0 motion-safe:transition motion-safe:duration-200 motion-safe:ease-in-out sm:max-w-sm"
          >
            <div className="flex flex-col gap-1.5 p-4">
              <DialogTitle className="font-heading font-medium text-foreground">
                Navigation
              </DialogTitle>
              <DialogDescription className="sr-only">
                Browse the website and access your account.
              </DialogDescription>
            </div>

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

            <div className="mt-auto flex flex-col gap-2 border-t border-border p-4">
              <Button
                size="lg"
                className="min-h-11 w-full wrap-anywhere whitespace-normal"
                render={<a href={signUp.href} onClick={() => setOpen(false)} />}
              >
                {signUp.label}
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="min-h-11 w-full wrap-anywhere whitespace-normal"
                render={<a href={signIn.href} onClick={() => setOpen(false)} />}
              >
                {signIn.label}
              </Button>
            </div>

            <DialogClose
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="absolute top-4 right-4"
                />
              }
            >
              <X aria-hidden="true" />
              <span className="sr-only">Close</span>
            </DialogClose>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
