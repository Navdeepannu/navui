import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { pageMetadata } from "@/lib/seo";

import { getBlockInstallCommands } from "@/registry/install";
import { pageCatalog } from "@/registry/page-catalog";
import { pageCategories } from "@/registry/page-categories";
import { readBlockSources } from "@/registry/source";
import { BlockShowcaseTabs } from "@/components/blocks/block-showcase-tabs";
import { LibraryHeading } from "@/components/library/library-heading";
import { PageData } from "@/components/seo/page-data";

type Props = {
  params: Promise<{ category: string; slug: string }>;
  searchParams: Promise<{ designSystem?: string }>;
};
export const dynamicParams = false;
export function generateStaticParams() {
  return pageCatalog
    .filter((item) => item.status === "published")
    .map(({ category, slug }) => ({ category, slug }));
}
async function generatePageMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const designSystem =
    (await searchParams).designSystem === "pro" ? "pro" : "base";
  const item = pageCatalog.find(
    (item) =>
      item.designSystem === designSystem &&
      item.category === category &&
      item.slug === slug &&
      item.status === "published",
  );
  return item ? { title: `${item.title}`, description: item.description } : {};
}
export default async function PageDocumentation({
  params,
  searchParams,
}: Props) {
  const { category, slug } = await params;
  const designSystem =
    (await searchParams).designSystem === "pro" ? "pro" : "base";
  const item = pageCatalog.find(
    (item) =>
      item.designSystem === designSystem &&
      item.category === category &&
      item.slug === slug &&
      item.status === "published",
  );
  if (!item) notFound();
  const sources = await readBlockSources(item);
  const seoParams = await params;
  return (
    <>
      <PageData
        path={`/pages/${seoParams.category}/${seoParams.slug}`}
        title="NavUI library"
      />
      <main className="grid min-w-0 gap-6 pb-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap gap-2 text-sm text-muted-foreground"
        >
          <Link
            href="/pages"
            className="rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          >
            Pages
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/pages/${category}`}
            className="rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          >
            {pageCategories.find((item) => item.id === category)?.name}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">{item.title}</span>
        </nav>
        <LibraryHeading title={item.title}>
          {item.description} {item.designSystem === "base" ? "Base" : "Pro"}{" "}
          design system ·{" "}
          {item.implementation === "independent"
            ? "Provider-independent"
            : "shadcn/ui"}
          . UI SDK is not yet available.
        </LibraryHeading>
        <BlockShowcaseTabs
          blockId={item.id}
          title={item.title}
          previewPath={`/preview/pages/${item.designSystem}/${slug}`}
          commands={getBlockInstallCommands(item)}
          sourceFiles={sources}
          showAgent={false}
        />
        <p className="text-sm text-muted-foreground">
          Install through the registry or copy the source above. Page content is
          configurable in the exported props.{" "}
          <Link
            href={`/preview/pages/${item.designSystem}/${slug}`}
            className="rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          >
            Open full-page preview
          </Link>
          .{" "}
          <Link
            href={`/pages/${category}/${slug}/source${item.designSystem === "pro" ? "?designSystem=pro" : ""}`}
            className="rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          >
            Markdown and source
          </Link>
          .
        </p>
      </main>
    </>
  );
}

export async function generateMetadata(
  props: Parameters<typeof generatePageMetadata>[0],
): Promise<Metadata> {
  const params = await props.params;
  const original = await generatePageMetadata(props);
  const path = `/pages/${params.category}/${params.slug}`;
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
