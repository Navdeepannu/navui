import { siteConfig } from "@/config/site";

import type { BlockInstallCommands } from "@/registry/install";
import type {
  BlockSourceFile,
  IllustrationCatalogEntry,
} from "@/registry/types";

export type IllustrationSource = {
  slug: string;
  files: BlockSourceFile[];
  commands: BlockInstallCommands;
  highlightedCommands: BlockInstallCommands;
  dependencies: string[];
  prompt: string;
};

function codeFence(code: string, language: string) {
  const fence = "`".repeat(
    Math.max(
      3,
      ...[...code.matchAll(/`+/g)].map((match) => match[0].length + 1),
    ),
  );
  return `${fence}${language}\n${code}\n${fence}`;
}

export function getIllustrationPrompt(
  item: Pick<
    IllustrationCatalogEntry,
    "title" | "slug" | "description" | "usage"
  >,
  source: Pick<IllustrationSource, "commands" | "dependencies" | "files">,
) {
  return [
    `# ${item.title}`,
    `Use this NavUI illustration in my React and TypeScript project. Preserve its accessibility, responsive behavior, theme support and reduced-motion behavior.`,
    item.description,
    `Documentation: ${new URL(`/illustrations/${item.slug}`, siteConfig.url).href}`,
    "## Installation",
    ...Object.entries(source.commands).map(
      ([manager, command]) => `### ${manager}\n\n${codeFence(command, "sh")}`,
    ),
    "## Usage",
    item.usage,
    `Packages: ${source.dependencies.join(", ") || "None"}.`,
    "Install with the registry command to include dependencies, or copy all the source files below to their indicated paths. The paths use default shadcn aliases; adapt them to your project. Keep supporting files and relative imports together.",
    "Use Tailwind CSS v4 and semantic shadcn theme tokens. Customize the content and props for the product. Example values are illustrative, not measured product claims.",
    "## Source files",
    ...source.files.map(
      (file) =>
        `### ${file.target}\n\n${codeFence(file.code, file.target.split(".").at(-1) ?? "text")}`,
    ),
    "",
  ].join("\n\n");
}
