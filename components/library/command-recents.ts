"use client";

import { useEffect, useSyncExternalStore } from "react";

import { findVisitedDestination, type SearchGroup } from "./command-search";

export const recentNavigationKey = "navui:recent-navigation:v1";
const recentEvent = "navui:recent-navigation";
let volatileRecents: string | undefined;

export function parseRecentNavigation(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? [
          ...new Set(
            parsed.filter(
              (href): href is string =>
                typeof href === "string" &&
                href.startsWith("/") &&
                !href.startsWith("//") &&
                href.length < 512,
            ),
          ),
        ].slice(0, 6)
      : [];
  } catch {
    return [];
  }
}

function readRecents() {
  if (volatileRecents !== undefined) return volatileRecents;
  try {
    return window.localStorage.getItem(recentNavigationKey) ?? "";
  } catch {
    return "";
  }
}

function subscribeRecents(update: () => void) {
  const storage = (event: StorageEvent) => {
    if (event.key === recentNavigationKey || event.key === null) {
      volatileRecents = undefined;
      update();
    }
  };
  window.addEventListener("storage", storage);
  window.addEventListener(recentEvent, update);
  return () => {
    window.removeEventListener("storage", storage);
    window.removeEventListener(recentEvent, update);
  };
}

export function recordRecentNavigation(href: string) {
  const previous = parseRecentNavigation(readRecents());
  const next = JSON.stringify(
    [href, ...previous.filter((item) => item !== href)].slice(0, 6),
  );
  if (next === JSON.stringify(previous)) return;
  try {
    window.localStorage.setItem(recentNavigationKey, next);
    volatileRecents = undefined;
  } catch {
    volatileRecents = next;
  }
  window.dispatchEvent(new Event(recentEvent));
}

function subscribeLocation(update: () => void) {
  window.addEventListener("hashchange", update);
  window.addEventListener("popstate", update);
  return () => {
    window.removeEventListener("hashchange", update);
    window.removeEventListener("popstate", update);
  };
}

export function useRecentNavigation(groups: SearchGroup[], pathname: string) {
  const location = useSyncExternalStore(
    subscribeLocation,
    () =>
      `${window.location.pathname}${window.location.search}${window.location.hash}`,
    () => pathname,
  );
  const raw = useSyncExternalStore(subscribeRecents, readRecents, () => "");
  useEffect(() => {
    const entry = findVisitedDestination(
      groups.flatMap((group) => group.items),
      location,
    );
    if (entry) recordRecentNavigation(entry.href);
  }, [groups, pathname, location]);
  return parseRecentNavigation(raw);
}
