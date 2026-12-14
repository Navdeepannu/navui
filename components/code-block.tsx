"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "cn";
import { Check, Copy } from "lucide-react";
import type { ThemedToken } from "shiki/core";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type CodeLanguage = "typescript" | "python" | "json";

export type CodeExample = {
  id: string;
  label: string;
  language: CodeLanguage;
  code: string;
  icon?: ReactNode;
};

type CodeBlockProps = {
  examples: readonly CodeExample[];
  lineNumbers?: boolean;
  highlightChanges?: boolean;
  showWindowControls?: boolean;
  className?: string;
};

type ChangedRange = {
  start: number;
  end: number;
};

type RenderedCode = {
  code: string;
  language: CodeLanguage;
  tokens: ThemedToken[][] | null;
  changes: (ChangedRange | null)[];
  revision: number;
};

// Syntax highlighting

async function createCodeHighlighter() {
  const [
    { createHighlighterCore },
    { createJavaScriptRegexEngine },
    { default: typescript },
    { default: python },
    { default: json },
    { default: light },
    { default: dark },
  ] = await Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
    import("shiki/langs/typescript.mjs"),
    import("shiki/langs/python.mjs"),
    import("shiki/langs/json.mjs"),
    import("shiki/themes/github-light-default.mjs"),
    import("shiki/themes/vesper.mjs"),
  ]);

  return createHighlighterCore({
    langs: [typescript, python, json],
    themes: [light, dark],
    engine: createJavaScriptRegexEngine(),
  });
}

let highlighter: ReturnType<typeof createCodeHighlighter> | undefined;

function getHighlighter() {
  highlighter ??= createCodeHighlighter().catch((error) => {
    highlighter = undefined;
    throw error;
  });

  return highlighter;
}

function getTokenStyle(token: ThemedToken): CSSProperties {
  const light = token.htmlStyle?.color ?? token.color ?? "currentColor";

  return {
    "--token-light": light,
    "--token-dark": token.htmlStyle?.["--shiki-dark"] ?? light,
    fontStyle: token.htmlStyle?.["font-style"],
    fontWeight: token.htmlStyle?.["font-weight"],
    textDecoration: token.htmlStyle?.["text-decoration"],
  } as CSSProperties;
}

// Change detection

function getChangedRange(
  previous: string,
  current: string,
): ChangedRange | null {
  if (previous === current) return null;

  let start = 0;

  while (
    start < previous.length &&
    start < current.length &&
    previous[start] === current[start]
  ) {
    start++;
  }

  let previousEnd = previous.length;
  let currentEnd = current.length;

  while (
    previousEnd > start &&
    currentEnd > start &&
    previous[previousEnd - 1] === current[currentEnd - 1]
  ) {
    previousEnd--;
    currentEnd--;
  }

  if (start === currentEnd) return null;

  return {
    start,
    end: currentEnd,
  };
}

// Changed text animation

function ChangedText({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion || typeof element.animate !== "function") {
      return;
    }

    const animation = element.animate(
      [
        {
          backgroundColor: "rgb(234 179 8 / 0.28)",
          filter: "blur(1.5px)",
          offset: 0,
        },
        {
          backgroundColor: "rgb(234 179 8 / 0.24)",
          filter: "blur(0px)",
          offset: 0.2,
        },
        {
          backgroundColor: "rgb(234 179 8 / 0.12)",
          filter: "blur(0px)",
          offset: 0.6,
        },
        {
          backgroundColor: "transparent",
          filter: "blur(0px)",
          offset: 1,
        },
      ],
      {
        duration: 650,
        easing: "ease-out",
      },
    );

    return () => animation.cancel();
  }, []);

  return (
    <span ref={ref} className="rounded-[2px]">
      {children}
    </span>
  );
}

// Syntax-aware changed text rendering

function HighlightedLine({
  line,
  tokens,
  range,
  revision,
}: {
  line: string;
  tokens?: ThemedToken[];
  range?: ChangedRange | null;
  revision: number;
}) {
  const segments = tokens ?? [{ content: line }];

  let offset = 0;

  return segments.map((token, index) => {
    const start = offset;
    const end = start + token.content.length;

    offset = end;

    const style = tokens ? getTokenStyle(token as ThemedToken) : undefined;

    const className = tokens
      ? "text-(--token-light) dark:text-(--token-dark)"
      : undefined;

    if (!range || end <= range.start || start >= range.end) {
      return (
        <span key={index} style={style} className={className}>
          {token.content}
        </span>
      );
    }

    const highlightStart = Math.max(0, range.start - start);

    const highlightEnd = Math.min(token.content.length, range.end - start);

    return (
      <span key={index} style={style} className={className}>
        {token.content.slice(0, highlightStart)}

        <ChangedText key={`${revision}-${index}`}>
          {token.content.slice(highlightStart, highlightEnd)}
        </ChangedText>

        {token.content.slice(highlightEnd)}
      </span>
    );
  });
}

// Code content

function CodeContent({
  code,
  language,
  lineNumbers,
  label,
  highlightChanges = false,
}: {
  code: string;
  language: CodeLanguage;
  lineNumbers: boolean;
  label: string;
  highlightChanges?: boolean;
}) {
  const [rendered, setRendered] = useState<RenderedCode>(() => ({
    code,
    language,
    tokens: null,
    changes: [],
    revision: 0,
  }));

  useEffect(() => {
    let cancelled = false;

    async function highlight() {
      let tokens: ThemedToken[][] | null = null;

      try {
        const instance = await getHighlighter();

        if (cancelled) return;

        tokens = instance.codeToTokens(code, {
          lang: language,
          themes: {
            light: "github-light-default",
            dark: "vesper",
          },
        }).tokens;
      } catch {
        // Keep plain code readable if highlighting fails.
      }

      if (cancelled) return;

      setRendered((previous) => {
        const changed =
          previous.code !== code || previous.language !== language;

        const previousLines = previous.code.split(/\r?\n/);

        const currentLines = code.split(/\r?\n/);

        const changes =
          highlightChanges && changed && previous.language === language
            ? currentLines.map((line, index) =>
                getChangedRange(previousLines[index] ?? "", line),
              )
            : [];

        return {
          code,
          language,
          tokens,
          changes,
          revision: changed ? previous.revision + 1 : previous.revision,
        };
      });
    }

    void highlight();

    return () => {
      cancelled = true;
    };
  }, [code, language, highlightChanges]);

  const lines = rendered.code.split(/\r?\n/);

  return (
    <pre
      tabIndex={0}
      aria-label={`${label} code example`}
      className="max-h-96 min-h-64 min-w-0 overflow-auto px-4 py-5 font-mono text-[13px] leading-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-6"
    >
      <code className="block w-max min-w-full">
        {lines.map((line, index) => (
          <span key={index} className="block min-h-6">
            {lineNumbers && (
              <span
                aria-hidden="true"
                className="me-5 inline-block min-w-[2ch] text-end text-muted-foreground/60 select-none"
              >
                {index + 1}
              </span>
            )}

            <HighlightedLine
              line={line}
              tokens={rendered.tokens?.[index]}
              range={highlightChanges ? rendered.changes[index] : null}
              revision={rendered.revision}
            />

            {index < lines.length - 1 ? "\n" : null}
          </span>
        ))}
      </code>
    </pre>
  );
}

// Public CodeBlock component

export function CodeBlock({
  examples,
  lineNumbers = true,
  highlightChanges = false,
  showWindowControls = true,
  className,
}: CodeBlockProps) {
  const [selected, setSelected] = useState(examples[0]?.id);

  const [copyResult, setCopyResult] = useState<{
    id: string;
    code: string;
    status: "copied" | "error";
  } | null>(null);

  const active =
    examples.find((example) => example.id === selected) ?? examples[0];

  const copyStatus =
    copyResult?.id === active?.id && copyResult?.code === active?.code
      ? copyResult?.status
      : undefined;

  useEffect(() => {
    if (!copyResult) return;

    const timeout = window.setTimeout(() => {
      setCopyResult(null);
    }, 2000);

    return () => window.clearTimeout(timeout);
  }, [copyResult]);

  if (!active) return null;

  async function copyCode() {
    if (!active) return;

    try {
      await navigator.clipboard.writeText(active.code);

      setCopyResult({
        id: active.id,
        code: active.code,
        status: "copied",
      });
    } catch {
      setCopyResult({
        id: active.id,
        code: active.code,
        status: "error",
      });
    }
  }

  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-xl border bg-card shadow-sm",
        className,
      )}
    >
      {showWindowControls && (
        <div aria-hidden="true" className="flex items-center gap-1.5 px-5 pt-5">
          {Array.from({ length: 3 }, (_, index) => (
            <span
              key={index}
              className="size-2 rounded-full bg-muted-foreground/20"
            />
          ))}
        </div>
      )}

      <Tabs
        value={active.id}
        onValueChange={(value) => setSelected(String(value))}
        className="gap-0"
      >
        <div className="flex min-w-0 items-center justify-between gap-3 px-3 pt-3 sm:px-4">
          <div className="min-w-0 overflow-x-auto">
            <TabsList className="h-9 gap-1 bg-transparent">
              {examples.map((example) => (
                <TabsTrigger
                  key={example.id}
                  value={example.id}
                  className={cn(
                    "gap-2 rounded-md border-transparent px-3 font-normal whitespace-nowrap",
                    "text-muted-foreground shadow-none",
                    "data-active:bg-muted",
                    "data-active:text-foreground",
                    "data-active:border-transparent",
                    "data-active:shadow-none",
                    "dark:data-active:bg-white/8",
                    "dark:data-active:border-transparent",
                    "dark:data-active:shadow-none",
                  )}
                >
                  {example.icon}
                  {example.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <Button
            variant="ghost"
            size="icon"
            aria-label={copyStatus === "copied" ? "Code copied" : "Copy code"}
            className="shrink-0 text-muted-foreground"
            onClick={copyCode}
          >
            {copyStatus === "copied" ? (
              <Check className="size-4" />
            ) : (
              <Copy className="size-4" />
            )}
          </Button>
        </div>

        {examples.map((example) => (
          <TabsContent key={example.id} value={example.id} className="min-w-0">
            <CodeContent
              code={example.code}
              language={example.language}
              label={example.label}
              lineNumbers={lineNumbers}
              highlightChanges={highlightChanges}
            />
          </TabsContent>
        ))}
      </Tabs>

      <p
        role="status"
        className={
          copyStatus === "error"
            ? "px-5 pb-4 text-xs text-destructive"
            : "sr-only"
        }
      >
        {copyStatus === "copied"
          ? "Code copied to clipboard."
          : copyStatus === "error"
            ? "Unable to copy code. Please copy it manually."
            : ""}
      </p>
    </div>
  );
}
