import { pageMetadata } from "@/lib/seo";

import { PagesGallery } from "@/components/pages/pages-gallery";
import { PageData } from "@/components/seo/page-data";

export const metadata = pageMetadata("/pages", "Pages");

export default async function PagesPage({
  searchParams,
}: {
  searchParams: Promise<{ designSystem?: string }>;
}) {
  const { designSystem } = await searchParams;
  return (
    <>
      <PageData path="/pages" title="Pages" />
      <PagesGallery designSystem={designSystem === "pro" ? "pro" : "base"} />
    </>
  );
}
