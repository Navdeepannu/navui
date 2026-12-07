import { type BlockSelection } from "@/registry/block-selection";
import { getBlocksByDesignSystem } from "@/registry/blocks";
import { BlockShowcaseTabs } from "@/components/blocks/block-showcase-tabs";
import { getBlockInstallCommands } from "@/registry/install";
import { readBlockSources } from "@/registry/source";
import type { BlockDefinition } from "@/registry/types";

export async function BlockShowcase({
  block,
  selection,
}: {
  block: BlockDefinition;
  selection: BlockSelection;
}) {
  const implementations = getBlocksByDesignSystem(block.designSystem).filter(
    (item) => item.concept === block.concept && item.status === "published",
  );
  const presentations = await Promise.all(
    implementations.map(async (item) => ({
      blockId: item.id,
      implementation: item.implementation,
      previewPath: `/preview/${item.designSystem}/${item.slug}`,
      commands: getBlockInstallCommands(item),
      sourceFiles: await readBlockSources(item),
      dependencies: item.registry.dependencies,
      registryDependencies: item.registry.registryDependencies,
    })),
  );
  const initial = presentations.find((item) => item.blockId === block.id);
  if (!initial) return null;

  return (
    <article id={block.concept} className="scroll-mt-24">
      <BlockShowcaseTabs
        key={selection.implementation ?? "default"}
        {...initial}
        title={block.title}
        description={block.description}
        presentations={presentations}
        initialFamily={
          selection.implementation ??
          (initial.implementation === "independent"
            ? "shadcn"
            : initial.implementation)
        }
      />
    </article>
  );
}
