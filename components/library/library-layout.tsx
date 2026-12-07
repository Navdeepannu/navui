import type { DesignSystemId } from "@/config/design-systems";
import type { ReactNode } from "react";
import { LibrarySidebar } from "./library-sidebar";
import { getLibraryNavigation } from "./library-navigation-data";
export { getLibraryNavigation } from "./library-navigation-data";

export function LibraryLayout({
  section,
  children,
  designSystem,
}: {
  section: "components" | "blocks";
  children: ReactNode;
  designSystem?: DesignSystemId;
}) {
  return (
    <div className="library-shell grid w-full min-w-0 flex-1 md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)]">
      <LibrarySidebar
        navigation={getLibraryNavigation(section, designSystem)}
      />
      <div
        className={`@container min-w-0 px-5 md:px-4 lg:px-6 xl:px-6 ${section === "blocks" ? "py-8" : "py-12"}`}
      >
        {children}
      </div>
    </div>
  );
}
