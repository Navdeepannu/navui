import type { Metadata } from "next";
import Script from "next/script";
import { cn } from "cn";

import { siteConfig } from "@/config/site";
import { fontVariables } from "@/lib/fonts";

import { ThemeProvider } from "@/components/theme-provider";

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
