import { pageMetadata } from "@/lib/seo";

import { PageData } from "@/components/seo/page-data";
import { brandAssets } from "@/components/site/brand-asset-data";
import { BrandAsset } from "@/components/site/brand-assets";

export const metadata = pageMetadata("/brand", "Brand");

export default function BrandPage() {
  return (
    <>
      <PageData path="/brand" title="Brand" />
      <main className="min-w-0 flex-1 bg-background text-foreground">
        <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
          <header className="border-b border-dashed pb-8">
            <h1 className="text-xl font-medium tracking-tight">Brand</h1>

            {/* <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
            The visual identity of NavUI. Simple, distinct and designed to work
            across interfaces.
          </p> */}
          </header>

          <div className="space-y-10 py-8">
            {Object.values(brandAssets).map((asset) => (
              <BrandAsset
                key={asset.variant}
                variant={asset.variant}
                title={asset.title}
                stacked={asset.variant === "logo"}
              />
            ))}

            <section className="space-y-4 border-t pt-8">
              <h2 className="text-sm font-medium">Usage guidelines</h2>

              <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                <p>
                  Preserve the original proportions and spacing of the logo.
                </p>

                <p>
                  Use the monochromatic logo on backgrounds that provide
                  sufficient visual contrast.
                </p>

                <p>
                  Use the standalone mark for compact spaces, favicons and
                  application icons.
                </p>

                <p>
                  Avoid stretching, recoloring or modifying the original vector
                  geometry.
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
