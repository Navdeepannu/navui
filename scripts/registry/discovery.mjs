import { mkdir, readdir, readFile, unlink, writeFile } from "node:fs/promises";

import { agentGuides } from "../../lib/agent-docs.ts";
import { getPublicCatalog, itemMarkdown } from "../../lib/discovery-build.ts";

export async function generateDiscovery(checkOnly) {
  const items = getPublicCatalog();
  if (new Set(items.map((item) => item.name)).size !== items.length)
    throw new Error("Duplicate discovery names");
  const docs = new Map([
    ...agentGuides.map((guide) => [
      guide.slug,
      `# ${guide.title}\n\n${guide.body}`,
    ]),
    ...items.map((item) => [item.name, itemMarkdown(item)]),
  ]);
  const intro = `# NavUI\n\n> Original React components, blocks, illustrations and pages by Navdeep Singh.\n\nReact, TypeScript and Tailwind CSS v4. Configure @navui as https://navui.dev/r/{name}.json in components.json. Base is free; Pro is planned with no published source. Collections: Marketing and Product. Implementations: shadcn/ui, UI SDK and shared. No repository-wide license is declared; confirm redistribution permissions with the author.\n\n## Documentation\n\n${agentGuides.map((guide) => `- [${guide.title}](https://navui.dev/docs/${guide.slug}.md)`).join("\n")}\n\n## Discovery\n\n- [Catalog API](https://navui.dev/api/catalog): filter by q, category, collection, designSystem, implementation, tag and access.\n- [Registry](https://navui.dev/r/registry.json): shadcn CLI and MCP discovery.\n- [Full documentation](https://navui.dev/llms-full.txt)\n\n## Library\n\n${items.map((item) => `- [${item.title} — ${item.implementation}](https://navui.dev/docs/${item.name}.md): ${item.description}`).join("\n")}\n`;
  const outputs = new Map([
    ["public/llms.txt", intro],
    ["public/llms-full.txt", [...docs.values()].join("\n\n---\n\n") + "\n"],
    [
      "public/catalog.json",
      JSON.stringify({ version: 1, items }, null, 2) + "\n",
    ],
    ...[...docs].map(([slug, content]) => [
      `public/docs/${slug}.md`,
      content + "\n",
    ]),
  ]);
  if (!checkOnly) await mkdir("public/docs", { recursive: true });
  for (const [file, content] of outputs) {
    const previous = await readFile(file, "utf8").catch(() => "");
    if (previous === content) continue;
    if (checkOnly) throw new Error(`${file} is stale; run registry:build`);
    await writeFile(file, content);
  }
  for (const file of await readdir("public/docs").catch(() => [])) {
    if (!file.endsWith(".md") || outputs.has(`public/docs/${file}`)) continue;
    if (checkOnly) throw new Error(`Stale generated documentation: ${file}`);
    await unlink(`public/docs/${file}`);
  }
}
