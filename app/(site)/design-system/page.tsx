import Link from "next/link";

import { pageMetadata } from "@/lib/seo";

import ButtonSizes from "@/components/examples/button-sizes";
import { PageData } from "@/components/seo/page-data";

export const metadata = pageMetadata("/design-system", "Design System");

const tokens = [
  {
    name: "background / foreground",
    role: "The page and its primary text.",
    style: "bg-background text-foreground",
  },
  {
    name: "card / card-foreground",
    role: "Content surfaces within the page.",
    style: "bg-card text-card-foreground",
  },
  {
    name: "primary / primary-foreground",
    role: "The most important action or selected control.",
    style: "bg-primary text-primary-foreground",
  },
  {
    name: "secondary / secondary-foreground",
    role: "Supporting actions with less visual emphasis.",
    style: "bg-secondary text-secondary-foreground",
  },
  {
    name: "muted / muted-foreground",
    role: "Quiet surfaces and supporting information.",
    style: "bg-muted text-muted-foreground",
  },
  {
    name: "accent / accent-foreground",
    role: "Hover feedback and highlighted options.",
    style: "bg-accent text-accent-foreground",
  },
];

export default function DesignSystemPage() {
  return (
    <>
      <PageData path="/design-system" title="Design System" />
      <main className="mx-auto flex w-full max-w-5xl min-w-0 flex-col gap-12 px-5 py-12 sm:px-8">
        <header className="flex max-w-2xl flex-col gap-3">
          <p className="text-sm font-medium text-muted-foreground">
            An authored foundation
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Design System
          </h1>
          <p className="text-base leading-7 text-muted-foreground">
            One neutral visual language, in light and dark. NavUI owns the
            tokens, typography, geometry, variants, and feedback. UI SDK
            provides the underlying control behavior, focus, selection, and
            accessible state.
          </p>
        </header>

        <section aria-labelledby="colors" className="flex flex-col gap-5">
          <h2 id="colors" className="text-xl font-semibold tracking-tight">
            Semantic color
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Components consume roles rather than fixed colors. Switch the theme
            to see the same relationships in a different environment. Input
            boundaries, decorative borders, focus rings, and destructive actions
            have separate roles.
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tokens.map((token) => (
              <li key={token.name} className="min-w-0">
                <div
                  className={`flex min-h-24 items-center rounded-lg p-4 ring-1 ring-border ${token.style} shadow-xs`}
                >
                  <span className="text-sm font-medium">Interface Aa</span>
                </div>
                <p className="wrap-break-words mt-3 font-mono text-xs">
                  {token.name}
                </p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {token.role}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="typography"
          className="grid gap-5 sm:grid-cols-2 sm:gap-10"
        >
          <div className="flex flex-col gap-3">
            <h2
              id="typography"
              className="text-xl font-semibold tracking-tight"
            >
              Typography & spacing
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Geist carries interface text. Geist Mono marks code, technical
              values, and keyboard shortcuts. Hierarchy comes from weight, line
              height, grouping, and whitespace before decoration.
            </p>
            <p className="text-sm leading-6 text-muted-foreground">
              Compact controls use 13px text with a 20px line height. Editable
              fields retain 16px text on narrow screens and coarse pointers.
              Spacing uses Tailwind’s shared scale, with 6px between a standard
              icon and label.
            </p>
          </div>
          <div className="flex flex-col gap-3 border-s border-border ps-5">
            <p className="text-2xl font-semibold tracking-tight">
              Clear hierarchy
            </p>
            <p className="text-base leading-7">
              Readable content with room to breathe.
            </p>
            <p className="text-[13px] leading-5 text-muted-foreground">
              Supporting information · 13 / 20
            </p>
            <p className="font-mono text-xs">--font-mono · technical values</p>
          </div>
        </section>

        <section aria-labelledby="geometry" className="flex flex-col gap-4">
          <h2 id="geometry" className="text-xl font-semibold tracking-tight">
            Control geometry
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Button is the reference: 24, 28, 32, and 40px visual heights, with
            16px standard icons and an 8px control radius. Minimum heights allow
            longer labels to wrap. Small indicators keep their own geometry.
          </p>
          <div className="rounded-lg border border-border p-5">
            <ButtonSizes />
          </div>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Visual size and touch area are separate. Buttons reserve space for
            expanded touch targets; settings rows leave room around switches and
            checkboxes. Floating surfaces use 10px radii, dialogs 14px, and
            tooltips 6px.
          </p>
        </section>

        <section
          aria-labelledby="motion"
          className="grid gap-5 sm:grid-cols-2 sm:gap-10"
        >
          <div className="flex flex-col gap-3">
            <h2 id="motion" className="text-xl font-semibold tracking-tight">
              Purposeful motion
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Hover feedback takes 100ms; selection and popup feedback typically
              takes 150ms. Dialogs and the measured Tabs indicator use 180ms.
              Movement explains a state change without delaying the action.
            </p>
            <p className="text-sm leading-6 text-muted-foreground">
              CSS transitions use motion-safe. Custom Motion interactions
              respect reduced-motion preferences, with a readable static state.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold tracking-tight">
              Accessible interaction
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Keyboard focus follows the control’s shape: a 2px semantic ring
              with a 2px offset, or an inset ring inside a scrolling tab list.
              Labels, descriptions, and validation belong with their controls.
            </p>
            <p className="text-sm leading-6 text-muted-foreground">
              SDK behavior owns keyboard navigation, modality, selection, and
              presence. NavUI adds visual feedback without duplicating those
              states.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="composition"
          className="flex max-w-2xl flex-col gap-3"
        >
          <h2 id="composition" className="text-xl font-semibold tracking-tight">
            From primitives to interfaces
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Components establish reusable patterns. Blocks compose them around a
            recognizable product task. Custom components explore ideas that can
            stand on their own, with their constraints made explicit.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {[
              { href: "/components/button", title: "Button reference" },
              { href: "/components/field", title: "Form composition" },
              { href: "/components/tabs", title: "Tabs interaction" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-sm underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {item.title}
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
