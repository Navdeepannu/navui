import type { ReactNode } from "react";
import { cn } from "cn";

export function ScrollNavigation({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-library-scroll=""
      className={cn(
        "min-h-0 [scroll-padding-block:1rem] overflow-y-auto overscroll-contain px-5 py-12",
        className,
      )}
    >
      <div className="flow-root min-w-0">{children}</div>
    </div>
  );
}
