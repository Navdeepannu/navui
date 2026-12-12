import type { ReactNode } from "react";

import { LibraryLayout } from "@/components/library/library-layout";

export default function IllustrationsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <LibraryLayout section="illustrations">{children}</LibraryLayout>;
}
