import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { pageMetadata } from "@/lib/seo";

import { pageCategories } from "@/registry/page-categories";
import { PagesGallery } from "@/components/pages/pages-gallery";
import { PageData } from "@/components/seo/page-data";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ designSystem?: string }>;
};
export const dynamicParams = false;
export function generateStaticParams() {
  return pageCategories.map(({ id }) => ({ category: id }));
}
async function generatePageMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const item = pageCategories.find((item) => item.id === category);
  return item ? { title: `${item.name} Pages` } : {};
}
export default async function CategoryPage({ params, searchParams }: Props) {
  const { category } = await params;
  const item = pageCategories.find((item) => item.id === category);
  if (!item) notFound();
  const { designSystem } = await searchParams;
  const seoParams = await params;
  return (
    <>
      <PageData path={`/pages/${seoParams.category}`} title="NavUI library" />
      <PagesGallery
        category={item.id}
        designSystem={designSystem === "pro" ? "pro" : "base"}
      />
    </>
  );
}

export async function generateMetadata(
  props: Parameters<typeof generatePageMetadata>[0],
): Promise<Metadata> {
  const params = await props.params;
  const original = await generatePageMetadata(props);
  const path = `/pages/${params.category}`;
  return {
    ...original,
    ...pageMetadata(
      path,
      typeof original.title === "string" ? original.title : "NavUI",
      original.description ?? undefined,
    ),
    ...(path.includes("/pro")
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}
