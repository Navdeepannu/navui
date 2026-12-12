import { siteConfig } from "@/config/site";

import { implementationLabels } from "@/registry/block-selection";
import type { BlockInstallCommands } from "@/registry/install";
import type {
  BlockCatalogEntry,
  BlockImplementation,
  BlockSourceFile,
  PageCatalogEntry,
} from "@/registry/types";

export type BlockDocumentation = {
  description: string;
  markdownPath: string;
  pagePath: string;
  githubUrl: string;
};

export function getBlockDocumentation(
  block: BlockCatalogEntry | PageCatalogEntry,
): BlockDocumentation {
  if (block.collection === "page") {
    const path = `/pages/${block.category}/${block.slug}`;
    return {
      description: block.description,
      markdownPath: `${path}/source`,
      pagePath: `${path}${block.designSystem === "pro" ? "?designSystem=pro" : ""}`,
      githubUrl: `${siteConfig.links.github}/blob/main/${block.registry.files[0].source}`,
    };
  }
  const categoryPath = `/blocks/${block.designSystem}/${block.category}`;
  const query =
    block.implementation === "independent"
      ? ""
      : `?implementation=${block.implementation}`;
  return {
    description: block.description,
    markdownPath: `${categoryPath}/${block.canonicalSlug}.md`,
    pagePath: `${categoryPath}${query}#${block.logicalId}`,
    githubUrl: `${siteConfig.links.github}/blob/main/${block.registry.files[0].source}`,
  };
}

export function getBlockImplementationLabel(
  implementation: BlockImplementation,
) {
  return implementation === "independent"
    ? "Shared payload for shadcn/ui and UI SDK"
    : implementationLabels[implementation];
}

function codeFence(code: string, language: string) {
  const length = Math.max(
    3,
    ...[...code.matchAll(/`+/g)].map((match) => match[0].length + 1),
  );
  const fence = "`".repeat(length);
  return `${fence}${language}\n${code}\n${fence}`;
}

export function getBlockMarkdown({
  title,
  documentation,
  implementation,
  previewPath,
  commands,
  dependencies,
  registryDependencies,
  sourceFiles,
}: {
  title: string;
  documentation: BlockDocumentation;
  implementation: BlockImplementation;
  previewPath: string;
  commands: BlockInstallCommands;
  dependencies: readonly string[];
  registryDependencies: readonly string[];
  sourceFiles: BlockSourceFile[];
}) {
  return (
    [
      `# ${title}`,
      documentation.description,
      `Implementation: ${getBlockImplementationLabel(implementation)}`,
      `[Documentation](${new URL(documentation.pagePath, siteConfig.url)})`,
      `[Fullscreen preview](${new URL(previewPath, siteConfig.url)})`,
      `[Source on GitHub](${documentation.githubUrl})`,
      "## Installation",
      "Run one of these commands from your React (TypeScript) project. The command installs this block and its declared registry dependencies.",
      ...Object.entries(commands).map(
        ([manager, command]) => `### ${manager}\n\n${codeFence(command, "sh")}`,
      ),
      "## Dependencies",
      `Packages: ${dependencies.join(", ") || "None declared"}`,
      `Registry items: ${registryDependencies.join(", ") || "None"}`,
      "## Usage and customization",
      "Import the block from the installed component file below and render its default or canonically named React component. Keep supporting files and relative imports together. Listed paths use the default shadcn aliases; the CLI adapts them to your components.json. Customize the example content, links and actions for your product.",
      "Use Tailwind CSS v4 and shadcn semantic theme tokens, including the radius, chart, and ring tokens used by the examples. Replace example links and externally hosted media with your own when deploying. Preserve client boundaries, focus behavior and reduced-motion support. Do not mix shadcn/ui and UI SDK primitive APIs; use the implementation and dependency list above.",
      "## Source files",
      ...sourceFiles.map((file) => {
        const extension = file.target.split(".").at(-1) ?? "text";
        return `### ${file.target}\n\n${codeFence(file.code, extension)}`;
      }),
    ].join("\n\n") + "\n"
  );
}

export function getBlockAppLinks(
  documentation: BlockDocumentation,
  implementation: BlockImplementation,
) {
  const markdownUrl = new URL(documentation.markdownPath, siteConfig.url).href;
  const prompt = [
    `I'm looking at this NavUI block documentation: ${markdownUrl}`,
    "I want to use it in a React (TypeScript) project.",
    `Implementation: ${getBlockImplementationLabel(implementation)}.`,
    "Help me understand how to use it step-by-step, including explaining key concepts, showing practical examples with TypeScript code, and pointing out common pitfalls.",
    "Be ready to answer follow-up questions and help debug issues based on the documentation.",
  ].join("\n\n");
  return [
    {
      id: "v0",
      label: "Open in v0",
      href: `https://v0.app?${new URLSearchParams({ q: prompt })}`,
    },
    {
      id: "chatgpt",
      label: "Open in ChatGPT",
      href: `https://chatgpt.com/?${new URLSearchParams({ hints: "search", prompt })}`,
    },
    {
      id: "claude",
      label: "Open in Claude",
      href: `https://claude.ai/new?${new URLSearchParams({ q: prompt })}`,
    },
    {
      id: "cursor",
      label: "Open in Cursor",
      href: `https://cursor.com/link/prompt?${new URLSearchParams({ text: prompt })}`,
    },
    {
      id: "grok",
      label: "Open in Grok",
      href: `https://grok.com/?${new URLSearchParams({ q: prompt })}`,
    },
    {
      id: "scira",
      label: "Open in Scira AI",
      href: `https://scira.ai/?${new URLSearchParams({ q: prompt })}`,
    },
  ] as const;
}
