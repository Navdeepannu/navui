"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Layers } from "lucide-react";

import { designSystems } from "@/config/design-systems";

import { readBlockSelection } from "@/registry/block-selection";
import { BlockSelectionControls } from "@/components/blocks/block-selection";

import { SelectionMenu } from "./selection-menu";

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
    <div
      data-library-toolbar
      className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start"
    >
      <div className="col-start-1 row-start-1 flex min-h-9 items-center px-1.5 py-1 min-[1024px]:group-not-data-collapsed/shell:hidden pointer-coarse:min-h-13">
        {children}
      </div>

      <header
        aria-label="Library controls"
        data-has-filters={hasFilters || undefined}
        className="col-start-2 row-start-1 flex min-w-0 scrollbar-none items-center overflow-x-auto [overscroll-behavior-inline:contain] data-has-filters:min-h-9 data-has-filters:px-1.5 data-has-filters:py-1 pointer-coarse:data-has-filters:min-h-13"
      >
        {hasFilters && (
          <Suspense>
            <LibraryFilters pathname={pathname} />
          </Suspense>
        )}
      </header>

      <div
        id="application-content"
        tabIndex={-1}
        className="col-span-full row-start-2 min-w-0 outline-none"
      >
        {content}
      </div>
    </div>
  );
}
