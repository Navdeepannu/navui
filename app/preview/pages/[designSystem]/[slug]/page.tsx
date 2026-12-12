import { notFound } from "next/navigation";

import { pageCatalog } from "@/registry/page-catalog";
import { PageContent } from "@/registry/pages";
import { BlockPreviewShell } from "@/components/blocks/block-preview-shell";
import { DesignSystemRoot } from "@/components/design-system-root";

type Props = { params: Promise<{ designSystem: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return pageCatalog
    .filter((item) => item.status === "published")
    .map(({ designSystem, slug }) => ({ designSystem, slug }));
}
export async function generateMetadata({ params }: Props) {
  const { designSystem, slug } = await params;
  const page = pageCatalog.find(
    (item) => item.designSystem === designSystem && item.slug === slug,
  );
  return { title: page ? `${page.title} Preview · NavUI` : "Page preview" };
}
export default async function PagePreview({ params }: Props) {
  const { designSystem, slug } = await params;
  const item = pageCatalog.find(
    (item) =>
      item.designSystem === designSystem &&
      item.slug === slug &&
      item.status === "published",
  );
  if (!item) notFound();
  return (
    <DesignSystemRoot
      designSystem={item.designSystem}
      data-block-preview-page
      data-block-preview-root
      className="min-h-dvh pb-24"
    >
      <BlockPreviewShell
        title={item.title}
        backPath={`/pages/${item.category}/${slug}`}
      >
        <PageContent slug={slug} />
      </BlockPreviewShell>
    </DesignSystemRoot>
  );
}
