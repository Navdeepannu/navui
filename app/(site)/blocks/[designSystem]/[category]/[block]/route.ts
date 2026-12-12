import { getBlockSlugs } from "@/registry/block-series";
import { blockImplementations } from "@/registry/catalog";
import { getBlockInstallCommands } from "@/registry/install";
import { readBlockPresentation } from "@/registry/source";
import {
  getBlockDocumentation,
  getBlockMarkdown,
} from "@/components/blocks/block-documentation";

export async function GET(
  _request: Request,
  {
    params,
  }: {
    params: Promise<{ designSystem: string; category: string; block: string }>;
  },
) {
  const { designSystem, category, block: filename } = await params;
  const block = blockImplementations.find(
    (item) =>
      item.status === "published" &&
      item.designSystem === designSystem &&
      ((item.category === category &&
        getBlockSlugs(item).some((slug) => `${slug}.md` === filename)) ||
        (item.previousCategory === category && filename === `${item.slug}.md`)),
  );
  if (!block) return new Response("Not found", { status: 404 });

  const markdown = getBlockMarkdown({
    title: block.canonicalTitle,
    documentation: getBlockDocumentation(block),
    implementation: block.implementation,
    previewPath: `/preview/${block.designSystem}/${block.canonicalSlug}`,
    commands: getBlockInstallCommands(block),
    ...(await readBlockPresentation(block)),
  });
  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
