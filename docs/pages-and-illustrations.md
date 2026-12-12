# Pages and illustrations

NavUI has four primary libraries: Components, Blocks, Illustrations and Pages.
Pages are complete experiences, with a separate catalog and categories. Their
installation and code viewing reuse the existing registry distribution graph.

## Published Base pages

| Page               | Documentation                                | Registry item                  |
| ------------------ | -------------------------------------------- | ------------------------------ |
| Customer Story One | `/pages/customer-stories/customer-story-one` | `base-page-customer-story-one` |
| Customers One      | `/pages/customers/customers-one`             | `base-page-customers-one`      |
| Security One       | `/pages/security/security-one`               | `base-page-security-one`       |
| Legal One          | `/pages/privacy-policy/legal-one`            | `base-page-legal-one`          |

The 22 categories in `registry/page-categories.ts` are grouped under Company,
Product, Resources, Legal, Authentication and System. Availability comes from
published catalog entries. Empty categories and Pro do not advertise implementations.
There are no new UI SDK variants; provider-independent pages use one payload.

## Source and routes

- `registry/page-catalog.ts` owns page metadata, design systems and implementation families.
- `registry/pages/base/` contains the four portable page implementations.
- `registry/pages.tsx` connects those implementations to documentation previews.
- `app/(site)/pages/` provides the overview, categories, detail pages and Markdown/source endpoints without changing public URLs.
- `app/preview/pages/` provides naturally scrolling full-page previews and themed thumbnails.
- `components/pages/pages-gallery.tsx` uses the existing gallery card surfaces and thumbnail renderer, with larger page proportions.
- `components/library/library-heading.tsx` supplies the common library heading.
- Navigation, layouts and the Illustrations gallery use the existing library shell.

`/pages?designSystem=pro` exposes the empty Pro collection. Detail selection also
honors the design-system query. Preview URLs include the design system explicitly.
Page preview frames retain a bounded viewport with native vertical scrolling;
the existing viewer provides desktop, tablet, mobile, code and full-page controls.

## Illustration distribution

`registry/illustrations/connection-knot.tsx` preserves the existing strand paths.
It supports native SVG properties, `className`, `strokeWidth` and an accessible
title. Its gradient/filter IDs are scoped with React `useId`; it is static.

`registry/illustrations/brand-connection.tsx` accepts product/customer logos and
names, dimensions, wrapper/logo styling and native HTML properties. Default brand
paths come directly from `components/ui/svgs/linear.tsx` and `openai.tsx`.

The shared import resolver in `registry/block-distribution.ts` builds this chain:

```text
base-page-customer-story-one
  brand-connection
    connection-knot
    block-ui-svgs-linear
    block-ui-svgs-openai
```

The registry generator resolves illustration dependencies through the same graph
as pages and blocks. Registry payloads contain consumer paths and the exact
required files/packages. The validator recognizes page identities and category
names while retaining duplicate identifier/target and provider validation.

## Migration and content

Customer Story One retains its editorial layout, identity, adoption metric and
chapters. It now uses the illustration registry and includes in-page navigation
and a link to the original Linear case study. Its former block category is removed.

Old story previews, documentation and Markdown URLs redirect to Pages.
`base-customer-story-one`, `base-customer-story-two` and
`base-release-handoff-story` remain unlisted install aliases. Their small export
files retain former install targets and depend on the canonical page item.
The old local component paths remain thin re-exports.

Reusable security, customer/logo, pricing and other section blocks remain Blocks.
Newsletter is omitted from category browsing; existing sources and installs remain.

Customers One accepts stories and directory entries; its sample logo directory
does not imply customer relationships. Security One composes the existing security
capabilities block and ASCII illustration, asserts no certifications by default,
and accepts supplied evidence and an optional trust-center URL. Legal One accepts
a title, update date, introduction and sections for privacy policies or terms.
Its default text is illustrative and has not been legally validated.

## Verification and manual review

Focused registry tests install each of the six new items into isolated source
trees using the installed dependency versions, then compile them with TypeScript.
They check transitive dependencies, unique names/targets, consumer-safe imports
and legacy aliases. Component tests cover scoped SVG IDs, customization,
accessible names, editorial anchors, empty states, redirects and Markdown output.

Production compilation was verified using `pnpm run build --webpack`.
The default Turbopack build hit an environment port-binding restriction; the
initial sandboxed attempt also could not fetch the existing Google Fonts.

The full repository checks still report existing fixture failures in toolbar,
navigation, layout, Project Settings and Investor dependency expectations, plus
formatting issues in 11 unrelated files. Those assertions/files were not changed
to make the checks pass. See the chat handoff for final command results.

No browser was opened. Manual visual review remains for light/dark modes,
360/768/1024/1440px widths, illustration fitting, native page scrolling,
keyboard/focus behavior, viewport controls and console output.
