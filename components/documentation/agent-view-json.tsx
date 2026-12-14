"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { ThemedToken } from "shiki/core";

import "./code-highlighting.css";

type TokenStyle = CSSProperties & { "--shiki-dark"?: string };
function tokenStyle(token: ThemedToken): TokenStyle {
  return {
    color: token.htmlStyle?.color ?? token.color,
    "--shiki-dark": token.htmlStyle?.["--shiki-dark"],
    fontStyle:
      token.htmlStyle?.["font-style"] === "italic" ? "italic" : undefined,
    fontWeight: token.htmlStyle?.["font-weight"],
    textDecoration: token.htmlStyle?.["text-decoration"],
  };
}
export function AgentViewJson({ source }: { source: string }) {
  const [highlighted, setHighlighted] = useState<{
    source: string;
    tokens: ThemedToken[][];
  } | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  const position = useRef({ top: 0, left: 0 });
  useLayoutEffect(() => {
    const element = surface.current;
    if (!element) return;
    element.scrollTop = position.current.top;
    element.scrollLeft = position.current.left;
  }, [source, highlighted]);
  useEffect(() => {
    if (source.length > 50000 || source.split("\n").length > 1000) return;
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const { highlightAgentJson } = await import("./highlight-agent-json");
        if (!current) return;
        const tokens = await highlightAgentJson(source, () => current);
        if (current && tokens) setHighlighted({ source, tokens });
      } catch {
        // Plain JSON stays readable when highlighting is unavailable.
      }
    }, 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [source]);
  const tokens = highlighted?.source === source ? highlighted.tokens : null;
  const lines = source.split("\n");
  return (
    <div
      ref={surface}
      tabIndex={0}
      aria-label="SDK snapshot JSON"
      data-code-content=""
      className="code-content max-h-112 min-w-0 overflow-auto bg-background outline-none focus-visible:[box-shadow:inset_0_0_0_2px_var(--ring)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-transparent focus-visible:outline-solid"
      onScroll={(event) => {
        position.current = {
          top: event.currentTarget.scrollTop,
          left: event.currentTarget.scrollLeft,
        };
      }}
    >
      <pre className="shiki text-[13px] leading-5">
        <code>
          {lines.map((line, index) => (
            <Fragment key={index}>
              <span className="line min-h-5">
                {tokens
                  ? tokens[index]?.map((token) => (
                      <span key={token.offset} style={tokenStyle(token)}>
                        {token.content}
                      </span>
                    ))
                  : line}
              </span>
              {index < lines.length - 1 ? "\n" : null}
            </Fragment>
          ))}
        </code>
      </pre>
    </div>
  );
}
