"use client";

import { useEffect, type ReactNode, type MouseEventHandler } from "react";

type HeaderLink = { label: string; href: string };

export type HeaderOneProps = {
  brand?: HeaderLink;
  links?: readonly HeaderLink[];
  signIn?: HeaderLink;
  signUp?: HeaderLink;
};

export const headerDefaults = {
  brand: { label: "Nav UI", href: "/" },
  links: [
    { label: "About", href: "#about" },
    { label: "Features", href: "#features" },
    { label: "Blog", href: "#blog" },
    { label: "Contact us", href: "#contact" },
  ],
  signIn: { label: "Login", href: "#login" },
  signUp: { label: "Sign up", href: "#sign-up" },
} satisfies Required<HeaderOneProps>;

export const focus = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
export const iconButton = `inline-flex size-11 shrink-0 items-center justify-center rounded-md text-foreground hover:bg-muted ${focus}`;
export const backdrop = "fixed inset-0 z-50 bg-foreground/40 motion-safe:transition-opacity motion-safe:duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0";
export const panel = "fixed inset-x-4 top-4 bottom-auto z-50 m-0 mx-auto max-h-[calc(100dvh-2rem)] w-auto max-w-sm overflow-y-auto rounded-xl border border-border bg-background p-4 text-foreground shadow-lg motion-safe:transition-[opacity,transform] motion-safe:duration-150 data-starting-style:-translate-y-1 data-starting-style:opacity-0 data-ending-style:-translate-y-1 data-ending-style:opacity-0";

export function useCloseOnDesktop(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 48rem)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) close();
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, [open, close]);
}

export function HeaderShell({ config, mobileTrigger }: { config: Required<HeaderOneProps>; mobileTrigger: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 text-foreground">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 md:gap-6 md:px-6">
        <a href={config.brand.href} className={`inline-flex min-h-11 items-center gap-2 rounded-md font-semibold ${focus}`}>
          <span aria-hidden="true" className="grid size-7 place-items-center rounded-md border border-border bg-muted text-sm">N</span>
          <span>{config.brand.label}</span>
        </a>
        <div className="hidden min-w-0 flex-1 items-center justify-end gap-6 md:flex">
          <HeaderLinks config={config} />
        </div>
        <div className="md:hidden">{mobileTrigger}</div>
      </div>
    </header>
  );
}

export function HeaderLinks({ config, mobile = false, onSelect }: {
  config: Required<HeaderOneProps>;
  mobile?: boolean;
  onSelect?: MouseEventHandler<HTMLAnchorElement>;
}) {
  const link = `inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-muted-foreground hover:text-foreground motion-safe:transition-colors ${focus}`;
  const action = `inline-flex min-h-11 items-center justify-center rounded-md px-3 text-sm font-medium motion-safe:transition-colors ${focus}`;
  return (
    <>
      <nav aria-label="Primary navigation">
        <ul className={mobile ? "grid gap-1" : "flex flex-wrap items-center gap-x-3"}>
          {config.links.map(item => (
            <li key={item.href}><a className={mobile ? `${link} w-full hover:bg-muted` : link} href={item.href} onClick={onSelect}>{item.label}</a></li>
          ))}
        </ul>
      </nav>
      <div className={mobile ? "mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4" : "flex shrink-0 items-center gap-2"}>
        <a className={`${action} bg-primary text-primary-foreground hover:bg-primary/90`} href={config.signIn.href} onClick={onSelect}>{config.signIn.label}</a>
        <a className={`${action} border border-border hover:bg-muted`} href={config.signUp.href} onClick={onSelect}>{config.signUp.label}</a>
      </div>
    </>
  );
}
