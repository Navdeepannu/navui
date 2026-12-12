import type { Metadata } from "next";

import { PagesGallery } from "@/components/pages/pages-gallery";

export const metadata: Metadata = {
  title: "Pages · NavUI",
  description:
    "Complete, installable website experiences for the NavUI Base design system.",
};

export default async function PagesPage({
  searchParams,
}: {
  searchParams: Promise<{ designSystem?: string }>;
}) {
  const { designSystem } = await searchParams;
  return (
    <PagesGallery designSystem={designSystem === "pro" ? "pro" : "base"} />
  );
}
