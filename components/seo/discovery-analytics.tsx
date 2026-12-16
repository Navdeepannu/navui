"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { trackInteraction } from "@/lib/analytics";

export function DiscoveryAnalytics() {
  const path = usePathname();
  useEffect(() => {
    if (/^\/components\/.+/.test(path)) trackInteraction("component_viewed");
    else if (path.startsWith("/docs/"))
      trackInteraction("documentation_viewed");
    else if (path.startsWith("/blocks/pro"))
      trackInteraction("pro_block_viewed");
  }, [path]);
  return null;
}
