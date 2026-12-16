"use client";

import { track } from "@vercel/analytics";

type Interaction =
  | "component_viewed"
  | "documentation_viewed"
  | "component_code_copied"
  | "install_command_copied"
  | "prompt_copied"
  | "component_search"
  | "pro_block_viewed";
export function trackInteraction(event: Interaction) {
  const properties = { path: window.location.pathname };
  try {
    track(event, properties);
  } catch {
    /* Analytics must never interrupt an interaction. */
  }
  const umami = (
    window as Window & {
      umami?: { track: (event: string, properties: { path: string }) => void };
    }
  ).umami;
  try {
    umami?.track(event, properties);
  } catch {
    /* Analytics may be blocked by the browser. */
  }
}
