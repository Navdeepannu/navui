import { highlightCode } from "@/lib/highlight-code";

import { resolveIllustrationDistribution } from "@/registry/block-distribution";
import { illustrationCatalog } from "@/registry/illustration-catalog";
import { getBlockInstallCommands } from "@/registry/install";
import { readBlockSources } from "@/registry/source";
import {
  getIllustrationPrompt,
  type IllustrationSource,
} from "@/components/illustration-library/illustration-source";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const item = illustrationCatalog.find(
    (entry) => entry.slug === slug && entry.status === "published",
  );
  if (!item)
    return Response.json({ error: "Illustration not found." }, { status: 404 });

  const commands = getBlockInstallCommands(item);
  const distribution = resolveIllustrationDistribution(item);
  const files = await readBlockSources(item);
  const dependencies = [...distribution.dependencies];
  const prompt = getIllustrationPrompt(item, { commands, files, dependencies });
  if (new URL(request.url).searchParams.get("format") !== "json") {
    return new Response(prompt, {
      headers: { "Content-Type": "text/markdown; charset=utf-8" },
    });
  }
  const [npm, pnpm, yarn, bun] = await Promise.all(
    [commands.npm, commands.pnpm, commands.yarn, commands.bun].map((command) =>
      highlightCode(command, "shellscript"),
    ),
  );
  return Response.json({
    slug,
    commands,
    highlightedCommands: { npm, pnpm, yarn, bun },
    files,
    dependencies,
    prompt,
  } satisfies IllustrationSource);
}
