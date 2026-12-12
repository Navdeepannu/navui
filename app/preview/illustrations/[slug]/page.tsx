import { notFound } from "next/navigation";

import { illustrationCatalog } from "@/registry/illustration-catalog";
import { BlockPreviewResizeReporter } from "@/components/blocks/block-preview-resize-reporter";
import { BlockPreviewShell } from "@/components/blocks/block-preview-shell";
import { IllustrationPreview } from "@/components/illustration-library/illustration-preview";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return illustrationCatalog.map(({ slug }) => ({ slug }));
}

export default async function IllustrationPreviewPage({ params }: Props) {
  const { slug } = await params;
  const item = illustrationCatalog.find((entry) => entry.slug === slug);
  if (!item) notFound();
  return (
    <div
      data-block-preview-root
      data-block-preview-page
      className="bg-background text-foreground"
    >
      <BlockPreviewResizeReporter blockId={item.id} />
      <BlockPreviewShell backPath={`/illustrations/${slug}`} title={item.title}>
        <IllustrationPreview slug={item.slug} />
      </BlockPreviewShell>
    </div>
  );
}
