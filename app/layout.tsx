import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { cn } from "cn";

import { siteConfig, siteIdentity } from "@/config/site";
import { fontVariables } from "@/lib/fonts";

import { DiscoveryAnalytics } from "@/components/seo/discovery-analytics";
import { JsonLd } from "@/components/seo/json-ld";
import { ThemeProvider } from "@/components/theme-provider";

import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#090909" },
  ],
};
export const metadata: Metadata = {
  title: { default: siteConfig.name, template: "%s · NavUI" },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  authors: [{ name: siteConfig.author, url: siteConfig.links.x }],
  creator: siteConfig.author,
  publisher: "NavUI",
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    images: [{ url: "/assets/components.png", alt: "NavUI component library" }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: ["/assets/components.png"],
  },
  robots: { index: true, follow: true },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : {},
  },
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
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": siteIdentity.website,
            name: siteConfig.name,
            url: siteConfig.url,
            creator: { "@id": siteIdentity.person },
          }}
        />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Person",
            "@id": siteIdentity.person,
            name: siteConfig.author,
            sameAs: [siteConfig.links.x],
          }}
        />
        <Analytics />
        <SpeedInsights />
        <DiscoveryAnalytics />
      </body>
    </html>
  );
}
