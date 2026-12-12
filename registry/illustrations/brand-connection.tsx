import type { ComponentProps, ReactNode } from "react";
import { cn } from "cn";

import { LinearLogo } from "@/components/ui/svgs/linear";
import { OpenAILogo } from "@/components/ui/svgs/openai";

import { ConnectionKnot } from "./connection-knot";

export type BrandConnectionProps = Omit<ComponentProps<"div">, "children"> & {
  productLogo?: ReactNode;
  customerLogo?: ReactNode;
  productName?: string;
  customerName?: string;
  width?: number | string;
  height?: number | string;
  logoClassName?: string;
};

export function BrandConnection({
  productLogo = <LinearLogo />,
  customerLogo = <OpenAILogo />,
  productName = "Linear",
  customerName = "OpenAI",
  className,
  width,
  height,
  style,
  logoClassName,
  ...props
}: BrandConnectionProps) {
  return (
    <div
      role="img"
      aria-label={props["aria-label"] ?? `${productName} and ${customerName}`}
      {...props}
      style={{ width, height, ...style }}
      className={cn(
        "relative isolate flex items-center justify-center overflow-hidden px-5 sm:px-12",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="grid w-full max-w-2xl grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)] items-center"
      >
        <div className="relative grid place-items-center p-4">
          <div
            className={cn(
              "flex w-full items-center justify-center [&_svg]:h-auto [&_svg]:max-w-full",
              logoClassName,
            )}
          >
            {productLogo}
          </div>
        </div>
        <div className="min-w-0">
          <ConnectionKnot />
        </div>
        <div className="relative grid place-items-center">
          <div
            className={cn(
              "flex w-full items-center justify-center [&_svg]:h-auto [&_svg]:max-w-full",
              logoClassName,
            )}
          >
            {customerLogo}
          </div>
        </div>
      </div>
    </div>
  );
}
