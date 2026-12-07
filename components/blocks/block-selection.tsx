import Link from "next/link";
import { designSystems, type DesignSystemId } from "@/config/design-systems";
import {
  blockHref,
  collectionLabels,
  implementationLabels,
  type BlockSelection,
} from "@/registry/block-selection";

export function BlockSelectionControls({
  system,
  path,
  selection,
}: {
  system: DesignSystemId;
  path: string;
  selection: BlockSelection;
}) {
  const linkClass =
    "inline-flex min-h-9 pointer-coarse:min-h-11 items-center rounded-md px-2.5 text-[13px] text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=true]:bg-background aria-[current=true]:shadow-xs aria-[current=true]:font-medium aria-[current=true]:text-foreground";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <nav
        aria-label="Design system"
        className="flex max-w-full flex-wrap items-center gap-0.5 rounded-lg bg-muted/60 p-0.5"
      >
        {designSystems.map((item) => (
          <Link
            key={item.id}
            href={blockHref(
              path.replace(`/blocks/${system}`, `/blocks/${item.id}`),
              selection,
            )}
            className={linkClass}
            aria-current={system === item.id ? "true" : undefined}
          >
            {item.name}
          </Link>
        ))}
      </nav>
      <nav
        aria-label="Block collection"
        className="flex max-w-full flex-wrap items-center gap-0.5 rounded-lg bg-muted/60 p-0.5"
      >
        <Link
          href={blockHref(path, { ...selection, collection: undefined })}
          className={linkClass}
          aria-current={!selection.collection ? "true" : undefined}
        >
          All
        </Link>
        {(
          Object.keys(collectionLabels) as (keyof typeof collectionLabels)[]
        ).map((collection) => (
          <Link
            key={collection}
            href={blockHref(path, { ...selection, collection })}
            className={linkClass}
            aria-current={
              selection.collection === collection ? "true" : undefined
            }
          >
            {collectionLabels[collection]}
          </Link>
        ))}
      </nav>
      <nav
        aria-label="Block implementation"
        className="flex max-w-full flex-wrap items-center gap-0.5 rounded-lg bg-muted/60 p-0.5"
      >
        <Link
          href={blockHref(path, { ...selection, implementation: undefined })}
          className={linkClass}
          aria-current={!selection.implementation ? "true" : undefined}
        >
          All
        </Link>
        {(
          Object.keys(
            implementationLabels,
          ) as (keyof typeof implementationLabels)[]
        ).map((implementation) => (
          <Link
            key={implementation}
            href={blockHref(path, { ...selection, implementation })}
            className={linkClass}
            aria-current={
              selection.implementation === implementation ? "true" : undefined
            }
          >
            {implementationLabels[implementation]}
          </Link>
        ))}
      </nav>
    </div>
  );
}
