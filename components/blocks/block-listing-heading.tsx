import {
  collectionLabels,
  implementationLabels,
  type BlockSelection,
} from "@/registry/block-selection";

type BlockListingHeadingProps = {
  systemName: string;
  selection: BlockSelection;
  category?: { name: string; description: string };
};

export function BlockListingHeading({
  systemName,
  selection,
  category,
}: BlockListingHeadingProps) {
  const implementation = selection.implementation
    ? implementationLabels[selection.implementation]
    : undefined;
  const collection = selection.collection
    ? collectionLabels[selection.collection]
    : undefined;
  const context = [implementation, systemName].filter(Boolean).join(" ");
  const subject =
    category?.name ?? collection ?? Object.values(collectionLabels).join(" & ");

  return (
    <header className="grid items-end gap-3 pb-12 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-8">
      <div>
        <h1 className="text-2xl leading-tight font-medium tracking-tight text-balance text-muted-foreground">
          {context}
          {category && collection ? ` · ${collection}` : ""} <br />
          <span className="text-foreground">{subject}</span> blocks
        </h1>
        {category && implementation && (
          <p className="mt-3 text-xs text-muted-foreground">
            Initial preference: {implementation}
          </p>
        )}
      </div>
      <p className="max-w-md text-sm leading-6 text-muted-foreground">
        {category?.description ??
          "Explore production-ready sections and interfaces for your next project."}
      </p>
    </header>
  );
}
