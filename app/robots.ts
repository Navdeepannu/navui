import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/discovery";

export default function robots(): MetadataRoute.Robots {
  const trainingAllowed = process.env.NAVUI_ALLOW_AI_TRAINING !== "false";
  const disallow = ["/preview/"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "Claude-SearchBot",
          "Claude-User",
          "PerplexityBot",
          "Perplexity-User",
        ],
        allow: "/",
        disallow,
      },
      {
        userAgent: ["GPTBot", "ClaudeBot", "Google-Extended"],
        ...(trainingAllowed ? { allow: "/", disallow } : { disallow: "/" }),
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
