"use client";

import { Suspense, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/components/collapsible";
import {
  blockHref,
  readBlockSelection,
  selectBlocks,
  type BlockAvailability,
  type BlockSelection,
} from "@/registry/block-selection";
import type { BlockCategoryId } from "@/registry/categories";

export type LibraryNavigationItem = {
  title: string;
  href: string;
  aliases?: readonly string[];
  count?: number;
  category?: BlockCategoryId;
};
export type LibraryNavigationData = {
  title: string;
  items: LibraryNavigationItem[];
  groups?: {
    title: string;
    items: LibraryNavigationItem[];
    activePaths?: string[];
  }[];
  overview?: LibraryNavigationItem;
  blocks?: readonly BlockAvailability[];
};

type NavigationProps = {
  navigation: LibraryNavigationData;
  pathname: string;
  onNavigate?: () => void;
};

export function getFilteredCategoryItems(
  navigation: LibraryNavigationData,
  pathname: string,
  selection: BlockSelection,
) {
  const inCategory = pathname.split("/").filter(Boolean).length > 2;
  const available = selectBlocks(
    navigation.blocks ?? [],
    inCategory ? { collection: selection.collection } : selection,
  );
  return navigation.items.flatMap((item) => {
    const count = item.category
      ? available.filter((block) => block.category === item.category).length
      : undefined;
    if (count === 0 && item.href !== pathname) return [];
    return [{ ...item, href: blockHref(item.href, selection), count }];
  });
}

function FilteredBlockNavigation(props: NavigationProps) {
  const params = useSearchParams();
  const selection = readBlockSelection({
    collection: params?.get("collection") ?? undefined,
    implementation: params?.get("implementation") ?? undefined,
  });
  const items = getFilteredCategoryItems(
    props.navigation,
    props.pathname,
    selection,
  );
  return (
    <LibraryNavigationList
      {...props}
      navigation={{ ...props.navigation, items }}
    />
  );
}

export function LibraryNavigation(props: NavigationProps) {
  if (!props.navigation.blocks) return <LibraryNavigationList {...props} />;
  return (
    <Suspense
      fallback={
        <LibraryNavigationList
          {...props}
          navigation={{
            ...props.navigation,
            items: props.navigation.items.map((item) => ({
              ...item,
              count: undefined,
            })),
          }}
        />
      }
    >
      <FilteredBlockNavigation {...props} />
    </Suspense>
  );
}

function LibraryNavigationList({
  navigation,
  pathname,
  onNavigate,
}: NavigationProps) {
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => "",
  );
  const renderNav = (title: string, items: LibraryNavigationItem[]) => (
    <nav aria-label={`${title} navigation`} className="grid">
      {items.map((item) => {
        const current = item.href.includes("#")
          ? item.href === `${pathname}${hash}`
          : item.href.split("?")[0] === pathname ||
            !!item.aliases?.includes(pathname);
        const props = {
          onClick: () => onNavigate?.(),
          "aria-current": current ? ("page" as const) : undefined,
          className:
            "app-category-link flex min-h-7 items-center gap-2.5 rounded-[0.5rem] px-2 py-1 text-[13px] leading-5 wrap-anywhere text-muted-foreground [&:hover]:text-sidebar-accent-foreground aria-[current=page]:font-medium aria-[current=page]:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11",
        };
        return item.href.includes("#") &&
          item.href.split("#")[0] === pathname ? (
          <a key={item.href} href={item.href} {...props}>
            {item.title}
          </a>
        ) : (
          <Link key={item.href} href={item.href} {...props}>
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
  if (!navigation.groups) return renderNav(navigation.title, navigation.items);
  return (
    <div>
      {navigation.items.length > 0 && (
        <div className="mb-3">
          {renderNav(navigation.title, navigation.items)}
        </div>
      )}
      {navigation.groups.map((group) => {
        const active =
          (group.activePaths ?? group.items.map((item) => item.href)).includes(
            pathname,
          ) || group.items.some((item) => item.href === `${pathname}${hash}`);
        return (
          <Collapsible
            key={`${group.title}-${active}`}
            defaultOpen={active}
            className="mb-3"
          >
            <h2>
              <CollapsibleTrigger className="w-full">
                {group.title}
              </CollapsibleTrigger>
            </h2>
            <CollapsiblePanel>
              {renderNav(group.title, group.items)}
            </CollapsiblePanel>
          </Collapsible>
        );
      })}
    </div>
  );
}

function subscribeToHash(update: () => void) {
  window.addEventListener("hashchange", update);
  window.addEventListener("popstate", update);
  return () => {
    window.removeEventListener("hashchange", update);
    window.removeEventListener("popstate", update);
  };
}
