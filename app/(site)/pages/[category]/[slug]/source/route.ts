import { getBlockInstallCommands } from "@/registry/install";
import { pageCatalog } from "@/registry/page-catalog";
import { readBlockPresentation } from "@/registry/source";
import {
  getBlockDocumentation,
  getBlockMarkdown,
} from "@/components/blocks/block-documentation";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ category: string; slug: string }> },
) {
  const { category, slug } = await params;
  const designSystem =
    new URL(request.url).searchParams.get("designSystem") === "pro"
      ? "pro"
      : "base";
  const page = pageCatalog.find(
    (item) =>
      item.category === category &&
      item.slug === slug &&
      item.designSystem === designSystem &&
      item.status === "published",
  );
  if (!page) return new Response("Not found", { status: 404 });
  const markdown = getBlockMarkdown({
    title: page.title,
    documentation: getBlockDocumentation(page),
    implementation: page.implementation,
    previewPath: `/preview/pages/${page.designSystem}/${page.slug}`,
    commands: getBlockInstallCommands(page),
    ...(await readBlockPresentation(page)),
  });
  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
