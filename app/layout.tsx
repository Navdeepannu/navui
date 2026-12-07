import type { Metadata } from "next";

import { getLibraryNavigation } from "@/components/library/library-layout";

import Script from "next/script";
import { Navbar } from "@/components/site/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { siteConfig } from "@/config/site";
import { fontVariables } from "@/lib/fonts";
import { cn } from "cn";

import "./globals.css";

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("h-full antialiased", fontVariables)}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Navbar
            componentNavigation={getLibraryNavigation("components")}
            blockNavigation={getLibraryNavigation("blocks")}
            proBlockNavigation={getLibraryNavigation("blocks", "pro")}
          />
          {children}
        </ThemeProvider>
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id="6ff9bf35-8e51-42c7-b412-b886fc1f4463"
          data-domains="navui.dev,www.navui.dev"
          data-exclude-hash="true"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
