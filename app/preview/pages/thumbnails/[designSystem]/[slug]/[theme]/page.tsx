import { notFound } from "next/navigation";

import { pageCatalog } from "@/registry/page-catalog";
import { PageContent } from "@/registry/pages";
import { DesignSystemRoot } from "@/components/design-system-root";

export const dynamicParams = false;
export function generateStaticParams() {
  return pageCatalog
    .filter((item) => item.status === "published")
    .flatMap(({ designSystem, slug }) =>
      ["light", "dark"].map((theme) => ({ designSystem, slug, theme })),
    );
}
export default async function PageThumbnail({
  params,
}: {
  params: Promise<{ designSystem: string; slug: string; theme: string }>;
}) {
  const { designSystem, slug, theme } = await params;
  const item = pageCatalog.find(
    (item) =>
      item.designSystem === designSystem &&
      item.slug === slug &&
      item.status === "published",
  );
  if (!item || (theme !== "light" && theme !== "dark")) notFound();
  return (
    <DesignSystemRoot
      designSystem={item.designSystem}
      className={theme}
      data-block-thumbnail
    >
      <PageContent slug={slug} />
    </DesignSystemRoot>
  );
}
