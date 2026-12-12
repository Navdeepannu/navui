import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { pageCategories } from "@/registry/page-categories";
import { PagesGallery } from "@/components/pages/pages-gallery";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ designSystem?: string }>;
};
export const dynamicParams = false;
export function generateStaticParams() {
  return pageCategories.map(({ id }) => ({ category: id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const item = pageCategories.find((item) => item.id === category);
  return item ? { title: `${item.name} Pages · NavUI` } : {};
}
export default async function CategoryPage({ params, searchParams }: Props) {
  const { category } = await params;
  const item = pageCategories.find((item) => item.id === category);
  if (!item) notFound();
  const { designSystem } = await searchParams;
  return (
    <PagesGallery
      category={item.id}
      designSystem={designSystem === "pro" ? "pro" : "base"}
    />
  );
}
