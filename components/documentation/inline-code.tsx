import type { ComponentProps } from "react";
import { cn } from "cn";

export function InlineCode({ className, ...props }: ComponentProps<"code">) {
  return (
    <code
      {...props}
      className={cn(
        "inline rounded-[5px] bg-muted box-decoration-clone px-1.5 py-0.5 font-mono text-[13px] leading-5 font-normal wrap-anywhere whitespace-pre-wrap text-foreground dark:bg-code",
        className,
      )}
    />
  );
}
