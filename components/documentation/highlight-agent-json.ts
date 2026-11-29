import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import json from "shiki/langs/json.mjs";
import light from "shiki/themes/github-light-default.mjs";
import dark from "shiki/themes/vesper.mjs";

const highlighter = createHighlighterCore({
  langs: [json],
  themes: [light, dark],
  engine: createJavaScriptRegexEngine(),
});

export async function highlightAgentJson(
  source: string,
  current: () => boolean,
) {
  const instance = await highlighter;
  if (!current()) return null;
  return instance.codeToTokens(source, {
    lang: "json",
    themes: { light: "github-light-default", dark: "vesper" },
  }).tokens;
}
