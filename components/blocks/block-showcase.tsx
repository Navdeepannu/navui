import { getBlocksByDesignSystem } from "@/registry/blocks";
import { getBlockPreviewEstimate } from "@/registry/block-preview-estimates";
import { type BlockSelection } from "@/registry/block-selection";
import { getBlockInstallCommands } from "@/registry/install";
import { readBlockPresentation } from "@/registry/source";
import type { BlockDefinition } from "@/registry/types";
import { getBlockDocumentation } from "@/components/blocks/block-documentation";
import { BlockShowcaseTabs } from "@/components/blocks/block-showcase-tabs";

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
      previewEstimate: getBlockPreviewEstimate(item),
      previewPath: `/preview/${item.designSystem}/${item.canonicalSlug}`,
      commands: getBlockInstallCommands(item),
      ...(await readBlockPresentation(item)),
      documentation: getBlockDocumentation(item),
    })),
  );
  const initial = presentations.find((item) => item.blockId === block.id);
  if (!initial) return null;

  return (
    <article id={block.logicalId} className="scroll-mt-24">
      {[...new Set([block.concept, block.formerLogicalId])].map(
        (alias) =>
          alias &&
          alias !== block.logicalId && (
            <span key={alias} id={alias} className="block scroll-mt-24" />
          ),
      )}
      <BlockShowcaseTabs
        key={selection.implementation ?? "default"}
        {...initial}
        title={block.canonicalTitle}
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
