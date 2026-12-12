"use client";

import { useEffect } from "react";

export function MovedBlockAnchors({
  destinations,
}: {
  destinations: Record<string, string>;
}) {
  useEffect(() => {
    function redirectMovedBlock() {
      const anchor = window.location.hash.slice(1);
      if (!Object.hasOwn(destinations, anchor)) return;
      const destination = new URL(destinations[anchor], window.location.origin);
      destination.search = window.location.search;
      window.location.replace(destination);
    }

    redirectMovedBlock();
    window.addEventListener("hashchange", redirectMovedBlock);
    return () => window.removeEventListener("hashchange", redirectMovedBlock);
  }, [destinations]);

  return null;
}
