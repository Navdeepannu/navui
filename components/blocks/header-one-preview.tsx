import type { ComponentType } from "react";
import type { HeaderOneProps } from "@/registry/blocks/base/header/header-one/header-one-shared";

const sections = [
  { id: "about", title: "About Nav UI", copy: "Reusable sections for building product websites." },
  { id: "features", title: "Features", copy: "Browse responsive layouts that adapt to your theme." },
  { id: "blog", title: "Blog", copy: "Read notes on interface design and engineering." },
  { id: "contact", title: "Contact us", copy: "Use this section to link to your support or sales team." },
  { id: "login", title: "Login", copy: "Connect this link to your existing sign-in route." },
  { id: "sign-up", title: "Sign up", copy: "Connect this link to your existing registration route." },
];

export function HeaderOnePreview({ Header }: { Header: ComponentType<HeaderOneProps> }) {
  return (
    <div id="top">
      <Header brand={{ label: "Nav UI", href: "#top" }} />
      <main className="mx-auto grid max-w-6xl gap-7 px-4 py-8 md:grid-cols-2 md:px-6">
        {sections.map(section => (
          <section key={section.id} id={section.id} tabIndex={-1} className="scroll-mt-24 rounded-lg border border-border p-4">
            <h2 className="font-semibold">{section.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{section.copy}</p>
          </section>
        ))}
      </main>
    </div>
  );
}
