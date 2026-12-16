import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { highlightCode } from "@/lib/highlight-code";
import { pageMetadata } from "@/lib/seo";

import { resolveIllustrationDistribution } from "@/registry/block-distribution";
import { illustrationCatalog } from "@/registry/illustration-catalog";
import {
  getIllustrationCategory,
  illustrationCategories,
} from "@/registry/illustration-categories";
import { getBlockInstallCommands } from "@/registry/install";
import { getSourceDependencies, readBlockSources } from "@/registry/source";
import { BlockShowcaseTabs } from "@/components/blocks/block-showcase-tabs";
import { CodeBlock } from "@/components/documentation/code-block";
import { IllustrationCategoryPage } from "@/components/illustration-library/illustration-category-page";
import { illustrationDocumentation } from "@/components/illustration-library/illustration-documentation";
import { DocumentationLayout } from "@/components/library/documentation-layout";
import { PageData } from "@/components/seo/page-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...illustrationCategories.map(({ id }) => ({ slug: id })),
    ...illustrationCatalog
      .filter((item) => item.status === "published")
      .map(({ slug }) => ({ slug })),
  ];
}

async function generatePageMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getIllustrationCategory(slug);
  if (category)
    return {
      title: `${category.name} illustrations`,
      description: category.description,
    };
  const item = illustrationCatalog.find(
    (entry) => entry.slug === slug && entry.status === "published",
  );
  return item ? { title: `${item.title}`, description: item.description } : {};
}

export default async function IllustrationPage({ params }: Props) {
  const { slug } = await params;
  const category = getIllustrationCategory(slug);
  if (category)
    return (
      <>
        <PageData path={`/illustrations/${slug}`} title={category.name} />
        <IllustrationCategoryPage category={category} />
      </>
    );
  const item = illustrationCatalog.find(
    (entry) => entry.slug === slug && entry.status === "published",
  );
  if (!item) notFound();
  const documentation = Object.entries(illustrationDocumentation).find(
    ([key]) => key === slug,
  )?.[1];
  const distribution = resolveIllustrationDistribution(item);
  const sourceFiles = await readBlockSources(item);
  const dependencies = getSourceDependencies(item);
  const seoParams = await params;
  return (
    <>
      <PageData
        path={`/illustrations/${seoParams.slug}`}
        title="NavUI library"
      />
      <div className="w-full min-w-0 pb-8">
        <DocumentationLayout contentId={`illustration-${slug}`}>
          <header className="grid max-w-xl gap-3">
            <Link
              href="/illustrations"
              className="w-fit rounded-sm text-sm text-muted-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
            >
              Illustrations
            </Link>
            <h1 className="text-4xl font-normal tracking-tight">
              {item.title}
            </h1>
            <p className="text-muted-foreground">{item.description}</p>
          </header>
          <BlockShowcaseTabs
            blockId={item.id}
            title={item.title}
            previewPath={`/preview/illustrations/${slug}`}
            commands={getBlockInstallCommands(item)}
            sourceFiles={sourceFiles}
            showAgent={false}
          />
          <section className="grid max-w-xl gap-3">
            <h2 className="text-lg font-medium">Usage</h2>
            <p className="text-muted-foreground">{item.usage}</p>
            <p className="text-sm text-muted-foreground">
              Source path <code>{sourceFiles[0].target}</code>
            </p>
            {dependencies.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Packages {dependencies.join(", ")}
              </p>
            )}
            {item.registry.registryDependencies.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Registry dependencies{" "}
                {item.registry.registryDependencies.join(", ")}
              </p>
            )}
          </section>
          {documentation && (
            <>
              <section className="grid min-w-0 gap-4">
                <h2 className="text-lg font-medium">Usage example</h2>
                <CodeBlock
                  file={{
                    target: "example.tsx",
                    code: documentation.example,
                    highlightedCode: await highlightCode(
                      documentation.example,
                      "tsx",
                    ),
                  }}
                />
              </section>
              <section className="grid min-w-0 gap-4">
                <h2 className="text-lg font-medium">API reference</h2>
                <div className="overflow-x-auto rounded-xl border">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">
                      {item.title} properties
                    </caption>
                    <thead className="border-b bg-muted/40">
                      <tr>
                        {["Property", "Type", "Default", "Description"].map(
                          (label) => (
                            <th
                              key={label}
                              scope="col"
                              className="px-4 py-3 font-medium"
                            >
                              {label}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {documentation.api.map(
                        ([prop, type, defaultValue, description]) => (
                          <tr key={prop} className="border-b last:border-0">
                            <th
                              scope="row"
                              className="px-4 py-3 align-top font-medium"
                            >
                              {prop}
                            </th>
                            <td className="px-4 py-3 align-top">
                              <code>{type}</code>
                            </td>
                            <td className="px-4 py-3 align-top">
                              {defaultValue}
                            </td>
                            <td className="min-w-48 px-4 py-3 align-top text-muted-foreground">
                              {description}
                            </td>
                          </tr>
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
                <p className="text-sm text-muted-foreground">
                  Static by default. Light and dark themes use semantic colors;
                  SVG definitions use instance-specific IDs.
                </p>
                <p className="text-sm text-muted-foreground">
                  Resolved dependencies:{" "}
                  {distribution.item.registryDependencies.join(", ") || "none"}.
                </p>
              </section>
            </>
          )}
        </DocumentationLayout>
      </div>
    </>
  );
}

export async function generateMetadata(
  props: Parameters<typeof generatePageMetadata>[0],
): Promise<Metadata> {
  const params = await props.params;
  const original = await generatePageMetadata(props);
  const path = `/illustrations/${params.slug}`;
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
