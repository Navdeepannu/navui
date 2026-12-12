export type CommandKind =
  | "navigation"
  | "creative"
  | "primitive"
  | "block"
  | "illustration"
  | "page"
  | "foundation"
  | "brand"
  | "action";
export type SearchDestination = {
  title: string;
  href: string;
  category: string;
  kind: CommandKind;
  description?: string;
  aliases?: readonly string[];
};
export type SearchGroup = { title: string; items: SearchDestination[] };
export type CommandActionId =
  | "theme-light"
  | "theme-dark"
  | "theme-system"
  | "toggle-sidebar"
  | "open-github";
export type CommandAction = Omit<SearchDestination, "href"> & {
  action: CommandActionId;
  href?: never;
};
export type CommandEntry = SearchDestination | CommandAction;

export function commandId(entry: CommandEntry) {
  return entry.href ?? `action:${entry.action}`;
}

export function normalizeSearch(value: string) {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function scoreCommand(entry: CommandEntry, query: string) {
  const text = normalizeSearch(query);
  if (!text) return 1;
  const name = normalizeSearch(entry.title);
  const compact = (value: string) => value.replaceAll(" ", "");
  const words = text.split(" ");
  const matches = (value: string) =>
    words.every((word) => value.includes(word));
  if (name === text || compact(name) === compact(text)) return 1000;
  if (name.startsWith(text) || compact(name).startsWith(compact(text)))
    return 900;
  const aliases = (entry.aliases ?? []).map(normalizeSearch);
  if (
    aliases.some((alias) => alias === text || compact(alias) === compact(text))
  )
    return 850;
  if (matches(name) || compact(name).includes(compact(text))) return 800;
  if (aliases.some(matches)) return 650;
  const category = normalizeSearch(entry.category);
  if (matches(category)) return 400;
  const description = normalizeSearch(entry.description ?? "");
  if (description && matches(description)) return 250;
  const combined = [name, ...aliases, category, description].join(" ");
  return matches(combined)
    ? 100 + words.filter((word) => name.includes(word)).length * 20
    : 0;
}

export function rankCommands(entries: readonly CommandEntry[], query: string) {
  return entries
    .map((entry, order) => ({
      entry,
      order,
      score: scoreCommand(entry, query),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((item) => item.entry);
}

export function getCommandActions(
  collapsed: boolean,
  mobile = false,
): CommandAction[] {
  return [
    {
      action: "theme-light",
      title: "Light theme",
      category: "Appearance",
      kind: "action",
      aliases: ["theme light", "light mode"],
    },
    {
      action: "theme-dark",
      title: "Dark theme",
      category: "Appearance",
      kind: "action",
      aliases: ["theme dark", "dark mode"],
    },
    {
      action: "theme-system",
      title: "System theme",
      category: "Appearance",
      kind: "action",
      aliases: ["theme system", "automatic", "device preference"],
    },
    {
      action: "toggle-sidebar",
      title: mobile
        ? "Open navigation"
        : collapsed
          ? "Expand sidebar"
          : "Collapse sidebar",
      category: "Layout",
      kind: "action",
      aliases: ["toggle sidebar", "navigation", "preview space"],
    },
    {
      action: "open-github",
      title: "Open GitHub repository",
      category: "External",
      kind: "action",
      aliases: ["github", "repo", "source code"],
    },
  ];
}

export function findVisitedDestination(
  entries: readonly SearchDestination[],
  location: string,
) {
  const url = new URL(location, "https://navui.local");
  return (
    entries.find(
      (entry) => entry.href === `${url.pathname}${url.search}${url.hash}`,
    ) ??
    entries.find((entry) => entry.href === `${url.pathname}${url.hash}`) ??
    entries.find((entry) => entry.href === url.pathname) ??
    (url.pathname === "/blocks/base" || url.pathname === "/blocks/pro"
      ? entries.find((entry) => entry.href === "/blocks")
      : undefined)
  );
}

export function isCommandShortcut(event: KeyboardEvent) {
  if (
    event.defaultPrevented ||
    event.repeat ||
    event.isComposing ||
    event.altKey ||
    event.shiftKey ||
    !(event.metaKey || event.ctrlKey) ||
    event.key.toLowerCase() !== "k"
  )
    return false;
  return !event
    .composedPath()
    .some(
      (target) =>
        target instanceof HTMLElement &&
        !target.closest("[data-global-command-menu]") &&
        (target.isContentEditable ||
          target.matches(
            'input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="combobox"],[role="searchbox"]',
          )),
    );
}
