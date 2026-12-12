import type { ReactNode } from "react";

import {
  getApplicationNavigation,
  getApplicationSearch,
} from "@/components/library/application-navigation";
import { ApplicationShell } from "@/components/library/application-shell";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <ApplicationShell
      navigation={getApplicationNavigation()}
      searchGroups={getApplicationSearch()}
    >
      {children}
    </ApplicationShell>
  );
}
