import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";

function ComponentsPreview() {
  return (
    <div className="space-y-2.5 p-3">
      <Image
        src="/assets/components.png"
        alt="component preview image"
        width="1000"
        height="1000"
      />
    </div>
  );
}

function BlocksPreview() {
  return (
    <div className="p-3">
      <Image
        src="/assets/hero-light.png"
        alt="block preview image"
        width="1000"
        height="1000"
      />
    </div>
  );
}

const destinations = [
  {
    title: "Components",
    href: "/components",
    description: "Explore the library",
    preview: ComponentsPreview,
    height: "h-36",
  },
  {
    title: "Blocks",
    href: "/blocks",
    description: "Build your next page",
    preview: BlocksPreview,
    height: "h-36",
  },
] as const;

export function NotFoundPreviews() {
  return (
    <nav
      aria-label="Explore NavUI"
      className="grid w-full max-w-72 grid-cols-2 items-end gap-5"
    >
      {destinations.map((destination) => {
        const Preview = destination.preview;

        return (
          <Link
            key={destination.href}
            href={destination.href}
            className="group flex min-w-0 flex-col items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <div aria-hidden="true" className="relative mb-4 w-full">
              {/* Stacked layers */}
              <div className="absolute inset-x-3 -bottom-2 h-full rounded-xl border bg-card" />

              <div className="absolute inset-x-1.5 -bottom-1 h-full rounded-xl border bg-card motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-y-0.5" />

              {/* Preview surface */}
              <div
                className={cn(
                  "relative overflow-hidden rounded-xl border bg-card shadow-xs",
                  "motion-safe:transition-transform motion-safe:duration-200",
                  "motion-safe:group-hover:-translate-y-1",
                  "motion-safe:group-focus-visible:-translate-y-1",
                  destination.height,
                )}
              >
                <Preview />
              </div>
            </div>

            <span className="text-sm font-medium">{destination.title}</span>

            <span className="mt-1 text-xs text-muted-foreground">
              {destination.description}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
