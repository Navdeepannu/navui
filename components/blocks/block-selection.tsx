import { Blocks, CodeXml, Layers } from "lucide-react";

import { designSystems, type DesignSystemId } from "@/config/design-systems";

import {
  blockHref,
  collectionLabels,
  implementationLabels,
  type BlockSelection,
} from "@/registry/block-selection";
import { SelectionMenu } from "@/components/library/selection-menu";

export function BlockSelectionControls({
  system,
  path,
  selection,
}: {
  system: DesignSystemId;
  path: string;
  selection: BlockSelection;
}) {
  return (
    <div className="flex items-center gap-1">
      <SelectionMenu
        label="Design"
        value={system}
        icon={Layers}
        options={designSystems.map((item) => ({
          value: item.id,
          label: item.name,
          hint: item.id === "pro" ? "Planned" : undefined,
          href: blockHref(
            path.replace(`/blocks/${system}`, `/blocks/${item.id}`),
            selection,
          ),
        }))}
      />
      <SelectionMenu
        label="Blocks"
        value={selection.collection ?? "all"}
        icon={Blocks}
        options={[
          {
            value: "all",
            label: "All",
            href: blockHref(path, { ...selection, collection: undefined }),
          },
          ...(
            Object.keys(collectionLabels) as (keyof typeof collectionLabels)[]
          ).map((value) => ({
            value,
            label: collectionLabels[value],
            href: blockHref(path, {
              ...selection,
              collection: value,
            }),
          })),
        ]}
      />
      <SelectionMenu
        label="Library"
        value={selection.implementation ?? "all"}
        icon={CodeXml}
        options={[
          {
            value: "all",
            label: "All",
            href: blockHref(path, { ...selection, implementation: undefined }),
          },
          ...(
            Object.keys(
              implementationLabels,
            ) as (keyof typeof implementationLabels)[]
          ).map((value) => ({
            value,
            label: implementationLabels[value],
            href: blockHref(path, {
              ...selection,
              implementation: value,
            }),
          })),
        ]}
      />
    </div>
  );
}
