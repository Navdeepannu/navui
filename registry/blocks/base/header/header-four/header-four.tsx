"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Menu, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { LogoMark } from "@/components/blocks/logo";

import { navigationItems, type NavigationItem } from "./header-four-content";

type HeaderLink = { label: string; href: string };

export type HeaderFourProps = {
  brand?: HeaderLink;
  links?: readonly NavigationItem[];
  signIn?: HeaderLink;
  signUp?: HeaderLink;
  logo?: ReactNode;
};

function preventPlaceholderNavigation(event: MouseEvent<HTMLAnchorElement>) {
  if (event.currentTarget.getAttribute("href") === "#") event.preventDefault();
}

export default function HeaderFour({
  brand = { label: "NavUI", href: "/" },
  links = navigationItems,
  signIn = { label: "Sign in", href: "#" },
  signUp = { label: "Get started", href: "#" },
  logo = <LogoMark aria-hidden="true" className="h-auto w-6 shrink-0" />,
}: HeaderFourProps = {}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuId = useId();
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileMenuOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [mobileMenuOpen]);

  function closeMobileMenu() {
    setMobileMenuOpen(false);
    menuTrigger.current?.focus();
  }

  function selectMobileLink(event: MouseEvent<HTMLAnchorElement>) {
    preventPlaceholderNavigation(event);
    closeMobileMenu();
  }

  return (
    <header
      className="sticky top-0 z-50 border-b border-border bg-background/95 text-foreground backdrop-blur-sm"
      onKeyDown={(event) => {
        if (event.defaultPrevented || event.key !== "Escape" || !mobileMenuOpen)
          return;
        event.preventDefault();
        closeMobileMenu();
      }}
    >
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-5 py-2 sm:px-8">
        <a
          href={brand.href}
          className="flex min-w-0 items-center gap-2 rounded-sm font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {logo}
          <span className="truncate">{brand.label}</span>
        </a>

        <NavigationMenu
          aria-label="Primary navigation"
          className="hidden min-w-0 lg:flex"
        >
          <NavigationMenuList
            className="flex-wrap gap-1"
            onMouseLeave={() => setHoveredItem(null)}
          >
            {links.map((item) => (
              <NavigationMenuItem
                key={item.name}
                className="relative"
                onMouseEnter={() => setHoveredItem(item.name)}
              >
                {hoveredItem === item.name && (
                  <motion.span
                    layoutId={`${mobileMenuId}-hover`}
                    className="pointer-events-none absolute inset-0 rounded-md bg-muted"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : {
                            type: "spring",
                            stiffness: 500,
                            damping: 35,
                          }
                    }
                  />
                )}

                {item.groups ? (
                  <>
                    <NavigationMenuTrigger className="relative z-10 min-h-9 max-w-40 px-3 text-left whitespace-normal text-muted-foreground hover:text-foreground motion-reduce:transition-none data-open:text-foreground">
                      {item.name}
                    </NavigationMenuTrigger>

                    <NavigationMenuContent className="motion-reduce:animate-none motion-reduce:transition-none">
                      <motion.div
                        initial={
                          shouldReduceMotion
                            ? false
                            : {
                                opacity: 0.75,
                                y: 2,
                              }
                        }
                        animate={{
                          opacity: 1,
                          y: 0,
                        }}
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.12,
                          ease: "easeOut",
                        }}
                        className="grid max-h-56 w-120 max-w-[calc(100vw-2rem)] grid-cols-2 gap-x-5 gap-y-4 overflow-y-auto p-3"
                      >
                        {item.groups.map((group) => (
                          <div key={group.title}>
                            <p className="mb-1 px-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                              {group.title}
                            </p>

                            <ul className="flex flex-col gap-0.5">
                              {group.items.map((child) => (
                                <li key={child.name}>
                                  <NavigationMenuLink
                                    href={child.href}
                                    closeOnClick
                                    onClick={preventPlaceholderNavigation}
                                    className="block rounded-md px-2 py-2 text-sm font-medium wrap-break-word transition-colors hover:bg-muted focus-visible:bg-muted"
                                  >
                                    {child.name}
                                  </NavigationMenuLink>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </motion.div>
                    </NavigationMenuContent>
                  </>
                ) : (
                  <NavigationMenuLink
                    href={item.href}
                    onClick={preventPlaceholderNavigation}
                    className="relative z-10 block max-w-40 rounded-md px-3 py-2 text-sm font-medium wrap-anywhere text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    {item.name}
                  </NavigationMenuLink>
                )}
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="hidden max-w-xs flex-wrap items-center justify-end gap-2 lg:flex">
          <Button
            render={
              <a href={signIn.href} onClick={preventPlaceholderNavigation} />
            }
            nativeButton={false}
            variant="ghost"
          >
            {signIn.label}
          </Button>

          <Button
            render={
              <a href={signUp.href} onClick={preventPlaceholderNavigation} />
            }
            nativeButton={false}
          >
            {signUp.label}
          </Button>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          className="size-11 lg:hidden"
          aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenuOpen}
          aria-controls={mobileMenuId}
          ref={menuTrigger}
          onClick={() =>
            mobileMenuOpen ? closeMobileMenu() : setMobileMenuOpen(true)
          }
        >
          {mobileMenuOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </Button>
      </div>

      <nav
        id={mobileMenuId}
        aria-label="Mobile navigation"
        hidden={!mobileMenuOpen}
        className="border-t border-border lg:hidden"
      >
        {mobileMenuOpen && (
          <div className="mx-auto max-h-[calc(100dvh-4rem)] max-w-6xl overflow-y-auto px-5 py-4 sm:px-8">
            <ul className="flex flex-col gap-1">
              {links.map((item) => (
                <li key={item.name}>
                  {item.groups ? (
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-3 py-3 text-base font-medium transition-colors hover:bg-muted [&::-webkit-details-marker]:hidden">
                        {item.name}

                        <span
                          aria-hidden="true"
                          className="text-muted-foreground transition-transform group-open:rotate-45 motion-reduce:transition-none"
                        >
                          +
                        </span>
                      </summary>

                      <div className="grid gap-4 px-3 pt-2 pb-3 sm:grid-cols-2">
                        {item.groups.map((group) => (
                          <div key={group.title}>
                            <p className="mb-1 px-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                              {group.title}
                            </p>

                            <ul className="flex flex-col gap-0.5">
                              {group.items.map((child) => (
                                <li key={child.name}>
                                  <a
                                    href={child.href}
                                    onClick={selectMobileLink}
                                    className="block rounded-md px-2 py-2 text-base font-medium transition-colors hover:bg-muted"
                                  >
                                    {child.name}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </details>
                  ) : (
                    <a
                      href={item.href}
                      onClick={selectMobileLink}
                      className="block rounded-lg px-3 py-3 text-base font-medium transition-colors hover:bg-muted"
                    >
                      {item.name}
                    </a>
                  )}
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
              <Button
                render={<a href={signIn.href} onClick={selectMobileLink} />}
                nativeButton={false}
                variant="outline"
              >
                {signIn.label}
              </Button>

              <Button
                render={<a href={signUp.href} onClick={selectMobileLink} />}
                nativeButton={false}
              >
                {signUp.label}
              </Button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
