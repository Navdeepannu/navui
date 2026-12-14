"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, MenuIcon, SunMoon, X } from "lucide-react";
import { useTheme } from "next-themes";

import { primaryNavigation, siteConfig } from "@/config/site";

import { Button } from "@/registry/components/button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/registry/components/dialog";
import {
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/registry/components/menu";
import { GitHubIcon } from "@/components/icons/github-icon";
import { XIcon } from "@/components/icons/x-icon";
import { Logo, LogoMark } from "@/components/site/logo";

import type {
  ApplicationNavigation,
  SearchGroup,
} from "./application-navigation";
import { getContextNavigation } from "./application-section";
import { GlobalCommandMenu, GlobalSearchTrigger } from "./global-command-menu";
import {
  LibraryNavigation,
  type LibraryNavigationData,
} from "./library-navigation";
import { LibraryToolbar } from "./library-toolbar";
import { ScrollNavigation } from "./scroll-navigation";

function SidebarToggleIcon({ collapsed = false }: { collapsed?: boolean }) {
  const transition =
    "origin-[8px_12px] transition-transform duration-200 ease-out motion-reduce:transition-none";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="3" />

      <g transform={collapsed ? "translate(2.5 0)" : undefined}>
        <path
          d="M8 7L8 12"
          className={`${transition} ${
            collapsed
              ? "group-hover/sidebar-toggle:-rotate-30"
              : "group-hover/sidebar-toggle:rotate-30"
          }`}
        />

        <path
          d="M8 12L8 17"
          className={`${transition} ${
            collapsed
              ? "group-hover/sidebar-toggle:rotate-30"
              : "group-hover/sidebar-toggle:-rotate-30"
          }`}
        />
      </g>
    </svg>
  );
}

function SectionLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Main navigation" className="grid">
      {primaryNavigation.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className="flex min-h-7 items-center gap-2.5 rounded-[0.5rem] px-2 py-1 text-[13px] leading-5 wrap-anywhere text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:font-medium aria-[current=page]:text-sidebar-accent-foreground pointer-coarse:min-h-11 [&:hover]:text-sidebar-accent-foreground"
          >
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}

function ThemeSelection() {
  const { theme, setTheme } = useTheme();
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-foreground"
          />
        }
        aria-label="Choose color theme"
        title="Color theme"
      >
        <SunMoon aria-hidden="true" />
      </MenuTrigger>
      <MenuContent
        data-toolbar-menu
        className="[&_[role=menuitemradio]]:justify-start [&_[role=menuitemradio]]:text-start [&_[role=menuitemradio]]:text-muted-foreground [&_[role=menuitemradio]:is([data-checked],[data-highlighted])]:bg-accent [&_[role=menuitemradio]:is([data-checked],[data-highlighted])]:text-foreground [@media(hover:hover)_and_(pointer:fine)]:[&_[role=menuitemradio]:hover]:bg-accent [@media(hover:hover)_and_(pointer:fine)]:[&_[role=menuitemradio]:hover]:text-foreground"
        side="top"
        align="start"
        aria-label="Color theme"
      >
        <MenuRadioGroup value={theme ?? "system"} onValueChange={setTheme}>
          {["system", "light", "dark"].map((value) => (
            <MenuRadioItem
              key={value}
              value={value}
              closeOnSelect
              aria-label={`${value[0].toUpperCase()}${value.slice(1)} theme`}
            >
              <span className="flex-1 text-start capitalize">{value}</span>
              <MenuItemIndicator keepMounted>
                <Check aria-hidden="true" />
              </MenuItemIndicator>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}

function SidebarFooter() {
  return (
    <footer className="flex shrink-0 flex-col items-start gap-3 p-3">
      <div className="flex flex-col items-start gap-1">
        <nav
          aria-label="Social links"
          className="flex flex-col items-start gap-1"
        >
          <Link
            href={siteConfig.links.x}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="NavUI on X"
            title="NavUI on X"
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11"
          >
            <XIcon aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href={siteConfig.links.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="NavUI on GitHub"
            title="GitHub repository"
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11"
          >
            <GitHubIcon aria-hidden="true" className="size-4" />
          </Link>
        </nav>
        <ThemeSelection />
      </div>
      <Link
        href={siteConfig.links.x}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Built by Navdeep"
        className="inline-flex min-h-6 items-center rounded-md px-2 text-xs leading-5 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
      >
        Built by Navdeep
      </Link>
    </footer>
  );
}

function SidebarContent({
  pathname,
  context,
  onNavigate,
}: {
  pathname: string;
  context?: LibraryNavigationData;
  onNavigate?: () => void;
}) {
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = scroll.current?.querySelector<HTMLElement>(
      "[data-library-scroll]",
    );
    const active = container?.querySelector<HTMLElement>(
      '[aria-current="page"]',
    );
    if (!active || !container) return;
    const bounds = container.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.top < bounds.top || item.bottom > bounds.bottom)
      container.scrollTop += item.top - bounds.top - bounds.height / 2;
  }, [pathname]);
  return (
    <div ref={scroll} className="flex min-h-0 flex-1 flex-col px-3 pt-1">
      <div className="shrink-0">
        <SectionLinks pathname={pathname} onNavigate={onNavigate} />
      </div>
      {context && (
        <section
          data-context-navigation
          className="mt-4 flex min-h-0 flex-1 flex-col"
        >
          <div className="shrink-0">
            <h2 className="mb-2 px-2 text-[11px] font-medium text-muted-foreground">
              Categories
            </h2>
          </div>
          <ScrollNavigation className="flex-1 px-0 py-0">
            <LibraryNavigation
              navigation={context}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          </ScrollNavigation>
        </section>
      )}
    </div>
  );
}

export function ApplicationShell({
  children,
  navigation,
  searchGroups,
}: {
  children: ReactNode;
  navigation: ApplicationNavigation;
  searchGroups: SearchGroup[];
}) {
  const pathname = usePathname();
  const [sidebar, setSidebar] = useState({ collapsed: false, animate: false });
  const { collapsed } = sidebar;
  const collapseToggle = useRef<HTMLButtonElement>(null);
  const expandToggle = useRef<HTMLButtonElement>(null);
  const focusToggle = useRef(false);

  function toggleSidebar(event?: Event) {
    focusToggle.current = true;
    const animate =
      event?.type.startsWith("pointer") ||
      (event instanceof MouseEvent && event.detail > 0);
    setSidebar((current) => ({
      collapsed: !current.collapsed,
      animate: !!animate,
    }));
  }

  useEffect(() => {
    if (!focusToggle.current) return;
    focusToggle.current = false;
    (collapsed ? expandToggle : collapseToggle).current?.focus({
      preventScroll: true,
    });
  }, [collapsed]);
  const [drawer, setDrawer] = useState({ pathname, open: false });
  const drawerOpen = drawer.pathname === pathname && drawer.open;
  const contentId = useId();
  const context = getContextNavigation(pathname, navigation);
  const closeDrawer = () =>
    setDrawer((current) => ({ ...current, open: false }));

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const resize = () => {
      if (desktop.matches)
        setDrawer((current) => ({ ...current, open: false }));
    };
    desktop.addEventListener("change", resize);
    return () => {
      desktop.removeEventListener("change", resize);
    };
  }, []);

  return (
    <GlobalCommandMenu
      groups={searchGroups}
      collapsed={collapsed}
      onToggleSidebar={(event) => {
        if (window.matchMedia("(min-width: 1024px)").matches)
          toggleSidebar(event);
        else setDrawer({ pathname, open: true });
      }}
      onBeforeOpen={closeDrawer}
    >
      <div
        data-application-shell
        data-collapsed={collapsed || undefined}
        data-sidebar-motion={sidebar.animate ? "pointer" : "instant"}
        className="group/shell fixed inset-0 h-dvh overflow-hidden bg-sidebar min-[1024px]:grid min-[1024px]:grid-cols-[var(--app-sidebar-width)_minmax(0,1fr)] min-[1024px]:data-collapsed:[--app-sidebar-width:0rem] [&_[hidden]]:hidden!"
      >
        <a
          href="#application-content"
          className="sr-only fixed inset-s-4 top-4 focus:not-sr-only focus:z-50 focus:rounded-md focus:bg-background focus:p-3 focus:outline-2 focus:outline-ring"
        >
          Skip to content
        </a>
        <aside
          id={contentId}
          hidden={collapsed}
          aria-label="Application sidebar"
          className="hidden min-[1024px]:flex min-[1024px]:h-dvh min-[1024px]:min-w-0 min-[1024px]:flex-col"
        >
          <div className="shrink-0 px-3 pt-2 pb-3">
            <div className="mb-3 flex items-center justify-between">
              <Link
                href="/"
                aria-label="NavUI home"
                className="flex size-8 items-center justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <LogoMark width={20} height={14} aria-hidden="true" />
              </Link>
              <Button
                ref={collapseToggle}
                variant="ghost"
                className="group/sidebar-toggle rounded-full text-muted-foreground hover:text-foreground"
                size="icon-sm"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                aria-expanded
                aria-controls={contentId}
                onClick={(event) => toggleSidebar(event.nativeEvent)}
              >
                <SidebarToggleIcon />
              </Button>
            </div>
            <GlobalSearchTrigger />
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            <SidebarContent pathname={pathname} context={context} />
          </div>
          <SidebarFooter />
        </aside>
        <div className="flex h-full min-h-0 min-w-0 flex-col p-2 min-[1024px]:col-start-2 min-[1024px]:pl-0 min-[1024px]:group-data-collapsed/shell:ps-2">
          <div className="app-content flex min-h-0 min-w-0 flex-1 rounded-[1rem] [box-shadow:0_0_0_1px_var(--border),var(--design-shadow-sm)]">
            <div
              data-application-scroll
              className="min-h-0 min-w-0 flex-1 [scroll-padding-block-start:1.5rem] [scrollbar-gutter:stable] overflow-y-auto overscroll-contain rounded-[inherit] bg-background outline-none"
            >
              <div className="flow-root min-w-0">
                <LibraryToolbar content={children}>
                  <div
                    hidden={!collapsed}
                    data-collapsed-controls
                    className="hidden min-[1024px]:flex min-[1024px]:shrink-0 min-[1024px]:[transform:translateX(0)] min-[1024px]:items-center min-[1024px]:gap-1 min-[1024px]:opacity-100 min-[1024px]:transition-[opacity,transform] min-[1024px]:duration-160 min-[1024px]:ease-[cubic-bezier(0.23,1,0.32,1)] min-[1024px]:group-data-[sidebar-motion=instant]/shell:transition-none min-[1024px]:motion-reduce:transition-none min-[1024px]:starting:[transform:translateX(-25%)] min-[1024px]:starting:opacity-0 min-[1024px]:starting:rtl:[transform:translateX(25%)]"
                  >
                    <Button
                      ref={expandToggle}
                      variant="ghost"
                      className="group/sidebar-toggle rounded-full text-muted-foreground hover:text-foreground"
                      size="icon-sm"
                      aria-label="Expand sidebar"
                      title="Expand sidebar"
                      aria-expanded={false}
                      aria-controls={contentId}
                      onClick={(event) => toggleSidebar(event.nativeEvent)}
                    >
                      <SidebarToggleIcon collapsed />
                    </Button>
                    <GlobalSearchTrigger compact />
                  </div>
                  <div className="flex shrink-0 items-center gap-1 lg:hidden">
                    <Dialog
                      open={drawerOpen}
                      onOpenChange={(open) => setDrawer({ pathname, open })}
                    >
                      <DialogTrigger
                        render={<Button variant="ghost" size="icon-sm" />}
                        aria-label="Open navigation"
                      >
                        <MenuIcon aria-hidden="true" />
                      </DialogTrigger>
                      <DialogBackdrop />
                      <DialogContent
                        initialFocus="content"
                        className="inset-y-0 inset-s-0 inset-e-auto m-0 flex h-dvh max-h-dvh w-[min(18rem,calc(100%-2rem))] flex-col gap-0 rounded-none border-0 p-0"
                      >
                        <div className="flex shrink-0 items-center justify-between p-4">
                          <DialogTitle>
                            <span className="sr-only">Navigation</span>
                            <Link
                              href="/"
                              aria-label="NavUI home"
                              onClick={closeDrawer}
                              className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <LogoMark
                                width={20}
                                height={14}
                                aria-hidden="true"
                              />
                            </Link>
                          </DialogTitle>
                          <DialogClose
                            render={<Button variant="ghost" size="icon" />}
                            aria-label="Close navigation"
                          >
                            <X aria-hidden="true" />
                          </DialogClose>
                        </div>
                        <SidebarContent
                          pathname={pathname}
                          context={context}
                          onNavigate={closeDrawer}
                        />
                        <SidebarFooter />
                      </DialogContent>
                    </Dialog>
                    <GlobalSearchTrigger compact />
                  </div>
                </LibraryToolbar>
              </div>
            </div>
          </div>
        </div>
      </div>
    </GlobalCommandMenu>
  );
}
