import Link from "next/link";
import { cn } from "cn";

import { buttonVariants } from "@/components/ui/button";
import { NotFoundOrbit } from "@/components/site/not-found-orbit";
import { NotFoundPreviews } from "@/components/site/not-found-previews";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-background px-6 py-12 text-foreground">
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        <NotFoundOrbit />

        <div className="space-y-2">
          <h1 className="text-xl font-medium tracking-tight sm:text-2xl">
            404 - Page not found.
          </h1>

          <p className="text-sm text-muted-foreground">
            This page doesn&apos;t exist or has been moved.
          </p>
        </div>

        <Link
          href="/"
          className={cn(
            buttonVariants({
              variant: "secondary",
              size: "sm",
            }),
            "mt-6 rounded-full px-4",
          )}
        >
          Home page
        </Link>

        <div className="mt-12 flex w-full justify-center">
          <NotFoundPreviews />
        </div>
      </div>
    </main>
  );
}
