"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  blockHref,
  readBlockSelection,
  selectBlocks,
  type BlockAvailability,
  type BlockSelection,
} from "@/registry/block-selection";
import type { BlockCategoryId } from "@/registry/categories";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsiblePanel,
} from "@/registry/components/collapsible";
import { ProximityNav } from "@/registry/components/proximity-nav";

export type LibraryNavigationItem = {
  title: string;
  href: string;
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
  const renderNav = (title: string, items: LibraryNavigationItem[]) => (
    <ProximityNav
      label={`${title} navigation`}
      items={items.map((item) => ({
        href: item.href,
        title:
          item.count === undefined
            ? item.title
            : `${item.title} (${item.count})`,
      }))}
      activeHref={pathname}
      onActiveHrefChange={onNavigate}
      className="library-proximity"
    />
  );
  if (navigation.blocks)
    return (
      <nav
        aria-label={`${navigation.title} navigation`}
        className="block-category-nav"
      >
        <ul className="flex flex-col gap-0.5">
          {navigation.items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={
                  item.href.split("?")[0] === pathname ? "page" : undefined
                }
                className="group flex min-h-8 items-center gap-3 rounded-md px-2 text-[13px] text-muted-foreground outline-none motion-safe:transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring aria-[current=page]:bg-muted/70 aria-[current=page]:font-medium aria-[current=page]:text-foreground pointer-coarse:min-h-11"
              >
                <span
                  aria-hidden="true"
                  className="h-px w-3 shrink-0 bg-current opacity-30 motion-safe:transition-[width,opacity] group-hover:w-4 group-aria-[current=page]:w-4 group-aria-[current=page]:opacity-70"
                />
                <span className="min-w-0 flex-1">{item.title}</span>
                {item.count !== undefined && (
                  <span className="text-xs font-normal tabular-nums text-muted-foreground">
                    {item.count}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    );
  if (!navigation.groups) return renderNav(navigation.title, navigation.items);
  return (
    <div>
      {navigation.items.length > 0 && (
        <div className="mb-5">
          {renderNav(navigation.title, navigation.items)}
        </div>
      )}
      {navigation.groups.map((group) => {
        const active = (
          group.activePaths ?? group.items.map((item) => item.href)
        ).includes(pathname);
        return (
          <Collapsible
            key={`${group.title}-${active}`}
            defaultOpen={active}
            className="mb-5"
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
