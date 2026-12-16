"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Blocks,
  BookOpen,
  Box,
  Component,
  House,
  ImageIcon,
  Monitor,
  Moon,
  PanelLeft,
  PanelsTopLeft,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";

import { siteConfig } from "@/config/site";
import { trackInteraction } from "@/lib/analytics";

import { Button } from "@/registry/components/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/registry/components/command";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/registry/components/dialog";
import { GitHubIcon } from "@/components/icons/github-icon";

import { recordRecentNavigation, useRecentNavigation } from "./command-recents";
import {
  commandId,
  getCommandActions,
  isCommandShortcut,
  rankCommands,
  scoreCommand,
  type CommandEntry,
  type SearchGroup,
} from "./command-search";

const subscribeNoop = () => () => {};
function subscribeDesktop(update: () => void) {
  const media = window.matchMedia("(min-width: 1024px)");
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
const resultIcons = {
  navigation: ArrowUpRight,
  creative: Component,
  primitive: Box,
  block: Blocks,
  illustration: ImageIcon,
  page: PanelsTopLeft,
  foundation: BookOpen,
  brand: ImageIcon,
  action: PanelLeft,
};
const navigationIcons: Record<string, typeof House> = {
  "/": House,
  "/components": Component,
  "/blocks": Blocks,
  "/illustrations": ImageIcon,
  "/pages": PanelsTopLeft,
  "/design-system": BookOpen,
  "/brand": ImageIcon,
};

export function GlobalSearchTrigger({
  compact = false,
}: {
  compact?: boolean;
}) {
  const shortcut = useSyncExternalStore(
    subscribeNoop,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"),
    () => "Ctrl K",
  );
  return (
    <DialogTrigger
      render={
        <Button
          variant={compact ? "ghost" : "outline"}
          size={compact ? "icon-sm" : "sm"}
          className={
            compact
              ? "rounded-full text-muted-foreground hover:text-foreground"
              : "w-full justify-start rounded-full"
          }
        />
      }
      aria-label="Search NavUI"
      data-command-trigger
      aria-keyshortcuts="Meta+K Control+K"
    >
      <Search aria-hidden="true" />
      {!compact && (
        <>
          <span className="min-w-0 flex-1 truncate text-start">
            Search library…
          </span>
          <kbd className="shrink-0 text-[11px] text-muted-foreground">
            {shortcut}
          </kbd>
        </>
      )}
    </DialogTrigger>
  );
}

function ResultIcon({ entry }: { entry: CommandEntry }) {
  if ("action" in entry && entry.action === "open-github")
    return (
      <GitHubIcon
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground"
      />
    );
  const Icon =
    entry.href === "/"
      ? House
      : "action" in entry && entry.action === "theme-light"
        ? Sun
        : "action" in entry && entry.action === "theme-dark"
          ? Moon
          : "action" in entry && entry.action === "theme-system"
            ? Monitor
            : (entry.href && navigationIcons[entry.href]) ||
              resultIcons[entry.kind];
  return (
    <Icon
      aria-hidden="true"
      className="size-4 shrink-0 text-muted-foreground"
    />
  );
}

function CommandPanel({
  groups,
  recents,
  collapsed,
  inputRef,
  choose,
  close,
}: {
  groups: SearchGroup[];
  recents: string[];
  collapsed: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  choose: (entry: CommandEntry, event?: Event) => void;
  close: (event?: Event) => void;
}) {
  const [query, setQuery] = useState("");
  const desktop = useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => true,
  );
  const destinations = groups.flatMap((group) => group.items);
  const actions = getCommandActions(collapsed, !desktop);
  const all = [...destinations, ...actions];
  const searching = query.trim().length > 0;
  const recentItems = recents.flatMap((href) => {
    const entry = destinations.find((item) => item.href === href);
    return entry ? [entry] : [];
  });
  const sections: { title: string; items: CommandEntry[] }[] = searching
    ? [{ title: "Results", items: rankCommands(all, query) }]
    : [
        { title: "Recently visited", items: recentItems },
        {
          title: "Quick navigation",
          items: destinations.filter(
            (item) =>
              item.kind === "navigation" &&
              ["/components", "/blocks", "/illustrations", "/pages"].includes(
                item.href,
              ),
          ),
        },
        {
          title: "Quick actions",
          items: [
            ...actions,
            ...destinations.filter(
              (item) =>
                item.kind === "navigation" &&
                ["/", "/brand"].includes(item.href),
            ),
          ],
        },
      ];
  const entries = sections.flatMap((section) =>
    section.items.map((entry) => ({
      value: `${section.title}:${commandId(entry)}`,
      entry,
    })),
  );
  return (
    <Command
      className="min-h-0"
      query={query}
      onQueryChange={(next, details) => {
        if (details.reason === "escape-key") {
          details.cancel();
          close(details.event);
        } else {
          if (!query.trim() && next.trim())
            trackInteraction("component_search");
          setQuery(next);
        }
      }}
      filter={false}
      autoHighlight
      loop
      onAction={(id, details) => {
        const match = entries.find((item) => item.value === id);
        if (match) choose(match.entry, details.event);
      }}
    >
      <div className="flex min-w-0 shrink-0 items-center gap-3 border-b border-border py-2 pr-3 pl-4">
        <Search
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
        <CommandInput
          className="h-11 flex-1 rounded-none border-0 bg-transparent p-0 text-base leading-5 shadow-none outline-none focus-visible:[box-shadow:none] sm:pointer-fine:text-base sm:pointer-fine:leading-5"
          ref={inputRef}
          aria-label="Search the library"
          placeholder="Search or jump to…"
          autoComplete="off"
          spellCheck={false}
        />
        <DialogClose
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label="Close search"
        >
          <X aria-hidden="true" />
        </DialogClose>
      </div>
      <CommandEmpty>
        <div className="px-4 py-10 text-center text-[13px]">
          <p>No results for “{query.trim()}”</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try an item name, category, or action.
          </p>
        </div>
      </CommandEmpty>
      <CommandList
        className="m-0 max-h-[min(24rem,calc(var(--visual-viewport-height,100dvh)-8rem))] min-h-0 flex-auto scroll-p-2 scroll-auto p-2"
        aria-label="NavUI search results"
      >
        {sections
          .filter((section) => section.items.length)
          .map((section) => (
            <CommandGroup key={section.title}>
              <CommandGroupLabel className="px-2.5 pt-2.5 pb-1.5 text-[11px] leading-(--text-xs--line-height) font-medium text-muted-foreground">
                {section.title}
              </CommandGroupLabel>
              {section.items.map((entry) => (
                <CommandItem
                  className="min-h-11 gap-3 rounded-[0.5rem] p-2.5 [transition:none]!"
                  key={`${section.title}:${commandId(entry)}`}
                  value={`${section.title}:${commandId(entry)}`}
                  label={entry.title}
                >
                  <ResultIcon entry={entry} />
                  <div className="min-w-0 flex-1">
                    <span className="command-result-title block text-[13px] leading-5 wrap-anywhere">
                      {entry.title}
                    </span>
                    {entry.description &&
                      searching &&
                      scoreCommand(entry, query) < 400 && (
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {entry.description}
                        </p>
                      )}
                  </div>
                  <span className="command-result-category max-w-40 shrink-0 text-end text-[11px] leading-4 text-muted-foreground [@media(max-width:480px)]:max-w-24">
                    {entry.category}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
      </CommandList>
      <footer className="command-footer flex shrink-0 flex-wrap items-center gap-4 border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground [&_kbd]:inline-grid [&_kbd]:h-5 [&_kbd]:min-w-5 [&_kbd]:place-items-center [&_kbd]:rounded-[0.25rem] [&_kbd]:bg-muted [&_kbd]:px-1 [&_kbd]:[font-family:inherit] [&_kbd]:text-[10px] [&>span]:inline-flex [&>span]:items-center [&>span]:gap-1.5">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> Navigate
        </span>
        <span>
          <kbd>↵</kbd> Open
        </span>
        <span className="ms-auto">
          <kbd>Esc</kbd> Close
        </span>
      </footer>
    </Command>
  );
}

export function GlobalCommandMenu({
  children,
  groups,
  collapsed,
  onToggleSidebar,
  onBeforeOpen,
}: {
  children: ReactNode;
  groups: SearchGroup[];
  collapsed: boolean;
  onToggleSidebar: (event?: Event) => void;
  onBeforeOpen: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { setTheme } = useTheme();
  const [session, setSession] = useState({
    open: false,
    revision: 0,
    motion: "keyboard",
    pathname,
  });
  const input = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const recents = useRecentNavigation(groups, pathname);

  function changeOpen(open: boolean, event?: Event) {
    if (open) {
      const trigger =
        event?.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-command-trigger]")
          : null;
      returnFocus.current =
        trigger ??
        (document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
      onBeforeOpen();
    }
    setSession((current) => ({
      open,
      revision: current.revision + (open ? 1 : 0),
      motion: event?.type.startsWith("key") ? "keyboard" : "pointer",
      pathname,
    }));
  }
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (!isCommandShortcut(event)) return;
      event.preventDefault();
      if (
        document.activeElement instanceof HTMLElement &&
        !document.activeElement.closest("[data-global-command-menu]")
      )
        returnFocus.current = document.activeElement;
      onBeforeOpen();
      setSession((current) => {
        const open = !(current.open && current.pathname === pathname);
        return {
          open,
          revision: current.revision + (open ? 1 : 0),
          motion: "keyboard",
          pathname,
        };
      });
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [onBeforeOpen, pathname]);

  function choose(entry: CommandEntry, event?: Event) {
    changeOpen(false, event);
    if ("action" in entry) {
      if (entry.action === "toggle-sidebar") onToggleSidebar(event);
      else if (entry.action === "open-github")
        window.open(siteConfig.links.github, "_blank", "noopener,noreferrer");
      else setTheme(entry.action.slice("theme-".length));
    } else {
      recordRecentNavigation(entry.href);
      router.push(entry.href);
    }
  }

  return (
    <Dialog
      open={session.open && session.pathname === pathname}
      onOpenChange={(open, details) => changeOpen(open, details.event)}
    >
      {children}
      <DialogBackdrop
        data-command-backdrop
        className="bg-[color-mix(in_srgb,var(--foreground)_16%,transparent)] backdrop-filter-none transition-opacity! duration-120! ease-[ease-out]! data-[command-motion=keyboard]:transition-none! motion-reduce:animate-none! motion-reduce:transition-none! dark:bg-[color-mix(in_srgb,var(--background)_70%,transparent)]"
        data-command-motion={session.motion}
      />
      <DialogContent
        data-global-command-menu
        className="flex max-h-[min(42rem,calc(var(--visual-viewport-height,100dvh)-2rem))] w-[min(36.5rem,calc(100vw-2rem))] max-w-[36.5rem] scale-100! flex-col overflow-hidden rounded-[1rem] p-0 [box-shadow:var(--design-shadow-xl)] outline-1 outline-offset-0 outline-[color-mix(in_srgb,var(--foreground)_5%,transparent)] transition-opacity! duration-120! ease-[ease-out]! outline-solid has-[[data-slot=command-input]:focus-visible]:outline-ring data-ending-style:opacity-0 data-starting-style:opacity-0 data-[command-motion=keyboard]:transition-none! motion-reduce:animate-none! motion-reduce:transition-none!"
        data-command-motion={session.motion}
        initialFocus={() => input.current}
        finalFocus={() =>
          returnFocus.current?.isConnected ? returnFocus.current : undefined
        }
      >
        <DialogTitle className="sr-only">Search NavUI</DialogTitle>
        <CommandPanel
          key={session.revision}
          groups={groups}
          recents={recents}
          collapsed={collapsed}
          inputRef={input}
          choose={choose}
          close={(event) => changeOpen(false, event)}
        />
      </DialogContent>
    </Dialog>
  );
}
