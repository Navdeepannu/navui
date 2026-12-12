import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import { getDesignSystem, isDesignSystemId } from "@/config/design-systems";

import { LibraryLayout } from "@/components/library/library-layout";

export default async function DesignSystemLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ designSystem: string }>;
}) {
  const { designSystem } = await params;
  if (!isDesignSystemId(designSystem) || !getDesignSystem(designSystem))
    notFound();
  return (
    <LibraryLayout section="blocks" designSystem={designSystem}>
      {children}
    </LibraryLayout>
  );
}
