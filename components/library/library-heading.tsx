import type { ReactNode } from "react";

export function LibraryHeading({
  title,
  children,
  count,
}: {
  title: string;
  children: ReactNode;
  count?: number;
}) {
  return (
    <header className="pb-5">
      <h1 className="text-2xl font-semibold tracking-tight">
        {title}{" "}
        <span className="font-mono font-light opacity-80 tabular-nums">{count}</span>
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        {children}
      </p>
    </header>
  );
}
