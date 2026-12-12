"use client";

import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Check, Layers, SunMoon } from "lucide-react";
import { useTheme } from "next-themes";

import { designSystems } from "@/config/design-systems";
import { siteConfig } from "@/config/site";

import { Button } from "@/registry/components/button";
import {
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/registry/components/menu";
import { readBlockSelection } from "@/registry/block-selection";
import { BlockSelectionControls } from "@/components/blocks/block-selection";
import { GitHubIcon } from "@/components/icons/github-icon";

import { SelectionMenu } from "./selection-menu";

function ThemeSelection() {
  const { theme, setTheme } = useTheme();
  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="ghost" size="icon-sm" />}
        aria-label="Choose color theme"
        title="Color theme"
      >
        <SunMoon aria-hidden="true" />
      </MenuTrigger>
      <MenuContent
        data-toolbar-menu
        side="bottom"
        align="end"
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

function LibraryFilters({ pathname }: { pathname: string }) {
  const params = useSearchParams();
  if (pathname === "/blocks" || pathname.startsWith("/blocks/")) {
    const system = pathname.startsWith("/blocks/pro") ? "pro" : "base";
    return (
      <BlockSelectionControls
        system={system}
        path={pathname === "/blocks" ? "/blocks/base" : pathname}
        selection={readBlockSelection({
          collection: params.get("collection") ?? undefined,
          implementation: params.get("implementation") ?? undefined,
        })}
      />
    );
  }
  if (pathname === "/pages" || pathname.startsWith("/pages/")) {
    const system = params.get("designSystem") === "pro" ? "pro" : "base";
    return (
      <SelectionMenu
        label="Design"
        value={system}
        icon={Layers}
        options={designSystems.map((item) => {
          const query = new URLSearchParams(params.toString());
          if (item.id === "base") query.delete("designSystem");
          else query.set("designSystem", item.id);
          const path =
            item.id === system
              ? pathname
              : pathname.split("/").slice(0, 3).join("/");
          return {
            value: item.id,
            label: item.name,
            hint: item.id === "pro" ? "Planned" : undefined,
            href: `${path}${query.size ? `?${query}` : ""}`,
          };
        })}
      />
    );
  }
  return null;
}

export function LibraryToolbar({
  children,
  content,
}: {
  children: ReactNode;
  content: ReactNode;
}) {
  const pathname = usePathname();
  const hasFilters = /^\/(blocks|pages)(\/|$)/.test(pathname);
  return (
    <div data-library-toolbar className="app-toolbar">
      <div className="app-toolbar-navigation">{children}</div>
      <header
        aria-label="Library controls"
        className="app-toolbar-filters"
        data-has-filters={hasFilters || undefined}
      >
        {hasFilters && (
          <Suspense>
            <LibraryFilters pathname={pathname} />
          </Suspense>
        )}
      </header>
      <div data-toolbar-actions className="app-toolbar-actions">
        <Link
          href={siteConfig.links.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="NavUI on GitHub"
          title="GitHub repository"
          className="app-toolbar-github"
        >
          <GitHubIcon aria-hidden="true" className="size-4" />
        </Link>
        <ThemeSelection />
        <Link
          href={siteConfig.links.x}
          target="_blank"
          rel="noopener noreferrer"
          className="app-toolbar-byline"
          aria-label="Built by Nav"
        >
          <span className="max-sm:sr-only">Built by Navdeep</span>
        </Link>
      </div>
      <div
        id="application-content"
        tabIndex={-1}
        className="app-toolbar-content outline-none"
      >
        {content}
      </div>
    </div>
  );
}
