import type { ReactNode } from "react";
import type { Metadata } from "next";

import "./infrastructure.css";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return children;
}
