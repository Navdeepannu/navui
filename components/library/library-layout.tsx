import type { ReactNode } from "react";

import type { DesignSystemId } from "@/config/design-systems";

export { getLibraryNavigation } from "./library-navigation-data";

export function LibraryLayout({
  section,
  children,
}: {
  section: "components" | "blocks" | "pages" | "illustrations";
  children: ReactNode;
  designSystem?: DesignSystemId;
}) {
  return (
    <div className="library-shell w-full min-w-0 flex-1">
      <div
        className={`@container min-w-0 px-5 md:px-4 lg:px-6 xl:px-6 ${section !== "components" ? "py-8" : "py-12 has-[>[data-library-overview]]:py-8"}`}
      >
        {children}
      </div>
    </div>
  );
}
