"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { PanelRight, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/blocks/logo";

type HeaderLink = { label: string; href: string };

export type HeaderTwoProps = {
  brand?: HeaderLink;
  links?: readonly HeaderLink[];
  signIn?: HeaderLink;
  signUp?: HeaderLink;
  logo?: ReactNode;
};

const defaultLinks = [
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "Blog", href: "#blog" },
  { label: "Contact Us", href: "#contact" },
];

export default function HeaderTwo({
  brand = { label: "NavUI", href: "/" },
  links = defaultLinks,
  signIn = { label: "Login", href: "#login" },
  signUp = { label: "Sign Up", href: "#sign-up" },
  logo = <LogoMark aria-hidden="true" className="h-auto w-6 shrink-0" />,
}: HeaderTwoProps = {}) {
  const [open, setOpen] = useState(false);
  const mobileMenuId = useId();
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [open]);

  function closeNavigation() {
    setOpen(false);
    menuTrigger.current?.focus();
  }

  return (
    <header
      className="relative w-full border-b border-border bg-background text-foreground"
      onKeyDown={(event) => {
        if (event.defaultPrevented || event.key !== "Escape" || !open) return;
        event.preventDefault();
        closeNavigation();
      }}
    >
      <div className="mx-auto flex min-h-16 max-w-6xl items-center gap-5 px-5 py-2 sm:px-8">
        <a
          href={brand.href}
          className="flex min-w-0 items-center gap-2 rounded-sm font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {logo}
          <span className="truncate">{brand.label}</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="mr-auto hidden min-w-0 rounded-full border border-border bg-muted/50 px-2 lg:block"
        >
          <ul className="flex flex-wrap items-center gap-x-1 gap-y-1 py-1">
            {links.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  className="block rounded-full px-3 py-1.5 text-sm font-medium wrap-anywhere text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden max-w-xs flex-wrap items-center justify-end gap-2 lg:flex">
          <Button
            className="max-w-full wrap-anywhere whitespace-normal"
            variant="outline"
            render={<a href={signIn.href} />}
            nativeButton={false}
          >
            {signIn.label}
          </Button>
          <Button
            className="max-w-full wrap-anywhere whitespace-normal"
            render={<a href={signUp.href} />}
            nativeButton={false}
          >
            {signUp.label}
          </Button>
        </div>

        <Button
          ref={menuTrigger}
          type="button"
          variant="ghost"
          size="icon-lg"
          className="ml-auto size-11 lg:hidden"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls={mobileMenuId}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <PanelRight aria-hidden="true" className="size-5" />
          )}
        </Button>
      </div>

      <div id={mobileMenuId} inert={!open} className="lg:hidden">
        <AnimatePresence>
          {open && (
            <motion.nav
              aria-label="Mobile navigation"
              initial={reduceMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: reduceMotion ? 0 : 0.18 }}
              className="mx-auto max-h-[calc(100dvh-4rem)] max-w-6xl overflow-y-auto border-t border-border px-5 py-4 sm:px-8"
            >
              <ul className="flex flex-col gap-1">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <a
                      href={href}
                      onClick={closeNavigation}
                      className="block rounded-md px-3 py-2.5 text-lg font-medium wrap-break-word text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                <Button
                  className="max-w-full wrap-anywhere whitespace-normal"
                  variant="outline"
                  render={<a href={signIn.href} onClick={closeNavigation} />}
                  nativeButton={false}
                >
                  {signIn.label}
                </Button>
                <Button
                  className="max-w-full wrap-anywhere whitespace-normal"
                  render={<a href={signUp.href} onClick={closeNavigation} />}
                  nativeButton={false}
                >
                  {signUp.label}
                </Button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
