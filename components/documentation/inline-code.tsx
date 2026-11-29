import type { ComponentProps } from "react";
import { cn } from "cn";

export function InlineCode({ className, ...props }: ComponentProps<"code">) {
  return (
    <code
      {...props}
      className={cn(
        "inline rounded-[5px] bg-muted px-1.5 py-0.5 font-mono text-[13px] font-normal leading-5 text-foreground box-decoration-clone whitespace-pre-wrap wrap-anywhere dark:bg-code",
        className,
      )}
    />
  );
}
