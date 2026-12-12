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
    return <GitHubIcon aria-hidden="true" className="command-result-icon" />;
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
  return <Icon aria-hidden="true" className="command-result-icon" />;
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
      query={query}
      onQueryChange={(next, details) => {
        if (details.reason === "escape-key") {
          details.cancel();
          close(details.event);
        } else setQuery(next);
      }}
      filter={false}
      autoHighlight
      loop
      onAction={(id, details) => {
        const match = entries.find((item) => item.value === id);
        if (match) choose(match.entry, details.event);
      }}
    >
      <div className="command-search-header">
        <Search
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
        <CommandInput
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
        <div className="command-empty">
          <p>No results for “{query.trim()}”</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try an item name, category, or action.
          </p>
        </div>
      </CommandEmpty>
      <CommandList aria-label="NavUI search results">
        {sections
          .filter((section) => section.items.length)
          .map((section) => (
            <CommandGroup key={section.title}>
              <CommandGroupLabel>{section.title}</CommandGroupLabel>
              {section.items.map((entry) => (
                <CommandItem
                  key={`${section.title}:${commandId(entry)}`}
                  value={`${section.title}:${commandId(entry)}`}
                  label={entry.title}
                >
                  <ResultIcon entry={entry} />
                  <div className="min-w-0 flex-1">
                    <span className="command-result-title">{entry.title}</span>
                    {entry.description &&
                      searching &&
                      scoreCommand(entry, query) < 400 && (
                        <p className="command-result-description">
                          {entry.description}
                        </p>
                      )}
                  </div>
                  <span className="command-result-category">
                    {entry.category}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
      </CommandList>
      <footer className="command-footer">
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
        data-command-motion={session.motion}
      />
      <DialogContent
        data-global-command-menu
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
