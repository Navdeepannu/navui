import { notFound } from "next/navigation";

import { agentGuides } from "@/lib/agent-docs";
import { pageMetadata } from "@/lib/seo";

import { PageData } from "@/components/seo/page-data";

export const dynamicParams = false;
export const generateStaticParams = () =>
  agentGuides.map(({ slug }) => ({ slug }));
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = agentGuides.find((guide) => guide.slug === slug);
  return guide
    ? {
        ...pageMetadata(`/docs/${slug}`, guide.title),
        alternates: {
          canonical: `/docs/${slug}`,
          types: { "text/markdown": `/docs/${slug}.md` },
        },
      }
    : {};
}
export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = agentGuides.find((guide) => guide.slug === slug);
  if (!guide) notFound();
  return (
    <article className="mx-auto grid w-full max-w-3xl gap-6 px-6 py-12">
      <PageData path={`/docs/${slug}`} title={guide.title} article />
      <h1 className="text-3xl font-semibold">{guide.title}</h1>
      {guide.body.split("\n\n").map((part, index) =>
        part.startsWith("```") ? (
          <pre
            key={index}
            className="overflow-x-auto rounded-lg bg-muted p-4 text-sm"
          >
            {part.replace(/^```\w*\n|\n```$/g, "")}
          </pre>
        ) : (
          <p
            key={index}
            className="leading-7 whitespace-pre-line text-muted-foreground"
          >
            {part}
          </p>
        ),
      )}
    </article>
  );
}
