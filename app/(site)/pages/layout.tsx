import type { ReactNode } from "react";

import { LibraryLayout } from "@/components/library/library-layout";

export default function PagesLayout({ children }: { children: ReactNode }) {
  return <LibraryLayout section="pages">{children}</LibraryLayout>;
}
