"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "cn";
import {
  ArrowRight,
  BarChart3,
  Building2,
  ChevronDown,
  LayoutDashboard,
  Menu,
  PlugZap,
  ShieldCheck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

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

type HeaderLink = { label: string; href: string };

export type HeaderThreeNavigationItem = {
  name: string;
  href: string;
  children?: readonly {
    name: string;
    description: string;
    href: string;
    icon?: LucideIcon;
  }[];
};

export type HeaderThreeProps = {
  brand?: HeaderLink;
  links?: readonly HeaderThreeNavigationItem[];
  action?: HeaderLink;
  logo?: ReactNode;
};

const defaultLinks: readonly HeaderThreeNavigationItem[] = [
  {
    name: "Features",
    href: "#features",
    children: [
      {
        name: "Dashboard",
        description: "Track payments and revenue",
        href: "#dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Integrations",
        description: "Connect your payment stack",
        href: "#integrations",
        icon: PlugZap,
      },
      {
        name: "Security",
        description: "Built-in fraud protection",
        href: "#security",
        icon: ShieldCheck,
      },
    ],
  },
  {
    name: "Solutions",
    href: "#solutions",
    children: [
      {
        name: "Startups",
        description: "Launch payments faster",
        href: "#startups",
        icon: Building2,
      },
      {
        name: "Teams",
        description: "Manage payment operations",
        href: "#teams",
        icon: Users,
      },
      {
        name: "Analytics",
        description: "Understand your growth",
        href: "#analytics",
        icon: BarChart3,
      },
    ],
  },
  { name: "Pricing", href: "#pricing" },
  { name: "Docs", href: "#docs" },
];

export default function HeaderThree({
  brand = { label: "NavUI", href: "/" },
  links = defaultLinks,
  action = { label: "Get Started", href: "#get-started" },
  logo = <LogoMark aria-hidden="true" className="h-auto w-6 shrink-0" />,
}: HeaderThreeProps = {}) {
  const [menuState, setMenuState] = useState(false);
  const mobileMenuId = useId();
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileDropdown, setMobileDropdown] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!menuState) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMenuState(false);
        setMobileDropdown(null);
      }
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [menuState]);

  function closeMobileMenu() {
    setMenuState(false);
    setMobileDropdown(null);
    menuTrigger.current?.focus();
  }

  return (
    <header
      onKeyDown={(event) => {
        if (event.defaultPrevented || event.key !== "Escape" || !menuState)
          return;
        event.preventDefault();
        closeMobileMenu();
      }}
    >
      <div
        data-header-sticky-shell
        data-state={menuState && "active"}
        className="fixed inset-x-0 top-0 z-50 w-full px-2 sm:px-4 lg:px-6"
      >
        <div
          className={cn(
            "mx-auto mt-3 w-full max-w-6xl rounded-xl border border-transparent px-5 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none sm:px-8",
            isScrolled &&
              "border-border/60 bg-background/95 shadow-xs backdrop-blur-sm",
          )}
        >
          <div
            className={cn(
              "grid min-h-16 items-center gap-x-4 transition-[min-height] duration-250 motion-reduce:transition-none lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]",
              isScrolled && "lg:min-h-14",
            )}
          >
            <div className="flex min-h-16 min-w-0 items-center justify-between gap-3 lg:min-h-0">
              <a
                href={brand.href}
                className="flex min-w-0 items-center gap-2 rounded-sm font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {logo}
                <span className="truncate">{brand.label}</span>
              </a>

              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                ref={menuTrigger}
                onClick={() =>
                  menuState ? closeMobileMenu() : setMenuState(true)
                }
                aria-label={menuState ? "Close navigation" : "Open navigation"}
                aria-expanded={menuState}
                aria-controls={mobileMenuId}
                className="relative size-11 lg:hidden"
              >
                <Menu
                  aria-hidden="true"
                  className="m-auto size-6 transition-[transform,opacity] duration-200 in-data-[state=active]:scale-0 in-data-[state=active]:rotate-180 in-data-[state=active]:opacity-0 motion-reduce:transition-none"
                />
                <X
                  aria-hidden="true"
                  className="absolute inset-0 m-auto size-6 scale-0 -rotate-180 opacity-0 transition-[transform,opacity] duration-200 in-data-[state=active]:scale-100 in-data-[state=active]:rotate-0 in-data-[state=active]:opacity-100 motion-reduce:transition-none"
                />
              </Button>
            </div>

            <NavigationMenu
              aria-label="Primary navigation"
              className="hidden min-w-0 justify-self-center lg:flex"
            >
              <NavigationMenuList className="flex-wrap gap-1">
                {links.map((item) => (
                  <NavigationMenuItem key={item.name} value={item.name}>
                    {item.children ? (
                      <>
                        <NavigationMenuTrigger className="max-w-44 px-3 text-left whitespace-normal text-muted-foreground hover:text-foreground motion-reduce:transition-none data-open:text-foreground">
                          {item.name}
                        </NavigationMenuTrigger>

                        <NavigationMenuContent className="grid max-h-56 w-76 gap-1 overflow-y-auto p-2 motion-reduce:animate-none motion-reduce:transition-none">
                          {item.children.map((child) => {
                            const Icon = child.icon;

                            return (
                              <NavigationMenuLink
                                key={child.name}
                                href={child.href}
                                closeOnClick
                                className="flex items-start gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-muted focus:bg-muted focus-visible:bg-muted"
                              >
                                {Icon && (
                                  <span className="mt-0.5 shrink-0 rounded-md border border-border bg-background p-1.5">
                                    <Icon
                                      aria-hidden="true"
                                      className="size-4"
                                    />
                                  </span>
                                )}

                                <span className="grid min-w-0 gap-0.5 wrap-break-word">
                                  <span className="block text-sm font-medium">
                                    {child.name}
                                  </span>
                                  <span className="block text-xs leading-5 text-muted-foreground">
                                    {child.description}
                                  </span>
                                </span>
                              </NavigationMenuLink>
                            );
                          })}
                        </NavigationMenuContent>
                      </>
                    ) : (
                      <NavigationMenuLink
                        href={item.href}
                        className="block max-w-44 rounded-md px-3 py-2 font-medium wrap-anywhere text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
                      >
                        {item.name}
                      </NavigationMenuLink>
                    )}
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>

            <Button
              render={<a href={action.href} />}
              nativeButton={false}
              className="hidden max-w-full justify-self-end rounded-full wrap-anywhere whitespace-normal lg:inline-flex"
            >
              {action.label}
              <ArrowRight aria-hidden="true" data-icon="inline-end" />
            </Button>

            <nav
              id={mobileMenuId}
              aria-label="Mobile navigation"
              hidden={!menuState}
              className="mx-auto mb-4 max-h-[calc(100dvh-4rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-background p-4 shadow-xs lg:hidden"
            >
              <ul className="flex flex-col gap-1">
                {links.map((item, index) => (
                  <li key={item.name}>
                    {item.children ? (
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setMobileDropdown((current) =>
                              current === item.name ? null : item.name,
                            )
                          }
                          aria-expanded={mobileDropdown === item.name}
                          aria-controls={`${mobileMenuId}-${index}`}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
                        >
                          <span>{item.name}</span>

                          <ChevronDown
                            aria-hidden="true"
                            className={cn(
                              "size-4 transition-transform duration-200 motion-reduce:transition-none",
                              mobileDropdown === item.name && "rotate-180",
                            )}
                          />
                        </button>

                        <div
                          id={`${mobileMenuId}-${index}`}
                          inert={mobileDropdown !== item.name}
                          className={cn(
                            "grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none",
                            mobileDropdown === item.name
                              ? "grid-rows-[1fr] opacity-100"
                              : "grid-rows-[0fr] opacity-0",
                          )}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <div className="flex flex-col gap-1 px-3 pt-1 pb-2">
                              {item.children.map((child) => {
                                const Icon = child.icon;

                                return (
                                  <a
                                    key={child.name}
                                    href={child.href}
                                    onClick={closeMobileMenu}
                                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
                                  >
                                    {Icon && (
                                      <Icon
                                        aria-hidden="true"
                                        className="size-4 shrink-0"
                                      />
                                    )}
                                    <span className="min-w-0 wrap-break-word">
                                      {child.name}
                                    </span>
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <a
                        href={item.href}
                        onClick={closeMobileMenu}
                        className="block rounded-xl px-3 py-3 font-medium wrap-anywhere text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
                      >
                        {item.name}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
              <Button
                render={<a href={action.href} onClick={closeMobileMenu} />}
                nativeButton={false}
                className="mt-3 w-full rounded-full wrap-anywhere whitespace-normal"
              >
                {action.label}
                <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Button>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
