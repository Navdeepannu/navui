import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { pageMetadata } from "@/lib/seo";

import { componentCatalog, isCustomComponent } from "@/registry/catalog";
import {
  getComponentDefinition,
  getComponentPreview,
} from "@/registry/component-previews";
import { getBlockInstallCommands } from "@/registry/install";
import { readExampleSource } from "@/registry/source";
import { BlockShowcaseTabs } from "@/components/blocks/block-showcase-tabs";
import { ComponentDocumentation } from "@/components/catalog/component-documentation";
import { CompactExample } from "@/components/documentation/compact-example";
import { getComponentPreviewSize } from "@/components/documentation/preview-size";
import { DocumentationLayout } from "@/components/library/documentation-layout";
import { PageData } from "@/components/seo/page-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return componentCatalog
    .filter((item) => item.status === "published")
    .map(({ slug }) => ({ slug }));
}

async function generatePageMetadata({ params }: Props): Promise<Metadata> {
  const item = getComponentDefinition((await params).slug);
  return item ? { title: `${item.title}`, description: item.description } : {};
}

export default async function ComponentPage({ params }: Props) {
  const item = getComponentDefinition((await params).slug);
  if (!item) notFound();
  const sourceFiles = [await readExampleSource(item.preview)];
  const commands = getBlockInstallCommands(item);
  const examples = await Promise.all(
    item.examples.map(async (example) => ({
      ...example,
      file: await readExampleSource(example.source),
      preview:
        example.presentation === "compact"
          ? getComponentPreview(`${item.slug}--${example.id}`)?.Preview
          : undefined,
    })),
  );

  const seoParams = await params;
  return (
    <>
      <PageData path={`/components/${seoParams.slug}`} title="NavUI library" />
      <DocumentationLayout contentId={`documentation-${item.slug}`}>
        <header className="flex max-w-3xl flex-col gap-3">
          {isCustomComponent(item) && (
            <Link
              href="/components"
              className="w-fit rounded-sm text-sm text-muted-foreground underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Components
            </Link>
          )}
          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-3xl">
            {item.title}
          </h1>
          <p className="text-[1.05rem] leading-6 text-muted-foreground sm:text-base sm:text-balance">
            {item.description}
          </p>
        </header>
        <section aria-label={`${item.title} preview and source`}>
          <BlockShowcaseTabs
            blockId={item.id}
            title={item.title}
            previewPath={`/preview/components/${item.slug}`}
            commands={commands}
            sourceFiles={sourceFiles}
            exampleSource={sourceFiles[0]}
            previewSize={getComponentPreviewSize(item.slug)}
          />
        </section>
        <ComponentDocumentation item={item}>
          {examples.length > 0 && (
            <section
              aria-labelledby="examples-heading"
              className="flex min-w-0 flex-col gap-8"
            >
              <h2
                id="examples-heading"
                className="text-xl font-semibold tracking-tight"
              >
                Examples
              </h2>
              {examples.map(({ preview: Preview, ...example }) => (
                <section
                  key={example.id}
                  aria-labelledby={`example-${example.id}`}
                  className="flex min-w-0 flex-col gap-3"
                >
                  <h3
                    id={`example-${example.id}`}
                    className="text-base font-semibold tracking-tight"
                  >
                    {example.title}
                  </h3>
                  {example.description && (
                    <p className="text-sm leading-6 text-muted-foreground">
                      {example.description}
                    </p>
                  )}
                  {Preview ? (
                    <CompactExample file={example.file}>
                      <Preview />
                    </CompactExample>
                  ) : (
                    <BlockShowcaseTabs
                      blockId={`${item.id}--${example.id}`}
                      title={`${item.title}: ${example.title}`}
                      previewPath={`/preview/components/${item.slug}--${example.id}`}
                      commands={commands}
                      sourceFiles={[example.file]}
                      exampleSource={example.file}
                      previewSize={getComponentPreviewSize(item.slug)}
                    />
                  )}
                </section>
              ))}
            </section>
          )}
        </ComponentDocumentation>
      </DocumentationLayout>
    </>
  );
}

export async function generateMetadata(
  props: Parameters<typeof generatePageMetadata>[0],
): Promise<Metadata> {
  const params = await props.params;
  const original = await generatePageMetadata(props);
  const path = `/components/${params.slug}`;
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
