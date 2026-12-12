# Blocks showcase

The showcase is documentation UI. It does not change reusable block designs,
registry payloads, package pins, or the implementation families a concept supports.

## Discovery and navigation

`/blocks/base` and `/blocks/pro` own the three URL-linked filter groups. Category
links and the sidebar retain the selected design system, collection, and
implementation parameters. On category pages, implementation is only an initial
preference for the individual block picker. It does not filter out concepts or
remove another available family. The breadcrumb returns to the filtered overview.
The Pro empty state reflects its actual unpublished inventory.

Category cards use one keyboard-accessible link, natural-height preview canvases,
compact metadata, and container-based one/two/three-column sizing. `registry/categories.ts`
owns the representative thumbnail concept for each category; resolution still uses
published canonical block definitions. Thumbnails never create registry variants.

## Static thumbnails

`/preview/thumbnails/<system>/<slug>/<light|dark>` prerenders the real representative
block. The gallery preloads these documents 300px before the viewport and retains
mounted documents when they scroll away. Each iframe forbids scripts, forms, navigation, and interaction through
its sandbox and inert gallery wrapper. `allow-same-origin` permits the page's
stylesheet to load normally; `allow-scripts` is intentionally absent.

The thumbnail document has an explicit theme and no preview shell, resize reporter,
or agent inspector. Thumbnail-only CSS settles entrance opacity/blur and shows the
existing accessible final number text instead of an animation's server-rendered
zero. Natural-size documents measure their flow-root content instead of a
viewport-sized, vertically centered wrapper. These treatments do not apply
to interactive previews or installed blocks. Next.js development UI is hidden only
inside preview documents; no global development configuration was changed.

## Block showcases

The shared showcase places title/description and installation together, followed by
Preview/Code, the implementation menu, viewport controls, and fullscreen/reset.
The existing shadcn menu handles family selection. SDK Toggle Group and Tooltip
provide viewport selection and accessible action hints. The selected presentation
owns source, command, preview path, and dependency information. Dependencies appear
only in a Code-view disclosure.

Interactive previews mount lazily and remain mounted after first use. Reset
explicitly reloads the iframe; viewport changes retain the current instance.
Trusted, matching iframe height messages resize the 1px frame to its content.
Preview height is reported once per animation frame and only when changed. Header
previews reserve space for navigation popups and expand when the actual navigation
grows. Component documentation retains its existing preview floors and inspector.

## Verification

Use the repository typecheck, component tests, registry tests/checks, and production
build. Browser checks should cover discovery filters and return links, both themes,
360/768/1024/1440px layouts, the mobile navigation dialog, keyboard focus and
tooltips, family/source/command/dependency parity, viewport controls, reset,
fullscreen destinations, and short as well as tall preview content.

The existing Project Settings test expects a form in a playground currently
rendering the editor demo. That unrelated fixture remains outside showcase work.

The December 7 pass covered both themes, discovery at 360/768/1024/1440px,
category layouts, Product + UI SDK URL preservation, the Pro empty state, mobile
navigation Escape/focus return, keyboard viewport selection, fullscreen tooltips,
source/command/dependency switching, reset, and a Header Three dropdown fitting
its shorter preview. The 32 thumbnail documents are statically generated.

TypeScript, the production build, 14 registry tests and schema/source validation
passed. The component suite passed 148 of 149 tests, with the existing Project
Settings fixture failure above. Lint reported 738 warnings and no errors. Hash
comparison confirmed 154 reusable source/dependency files remained unchanged.

An intermittent `MutationObserver.observe` non-Node error was observed in the
production browser console around preview lifecycle changes. Additional diagnostic
reload/navigation checks did not reproduce it, so its origin remains unresolved.
No SDK internals or package pins were changed. Physical touch devices, assistive
technology, and browser/OS reduced-motion settings were not exercised in this pass.

## Natural category sizing and masonry

This change is limited to Blocks category discovery, including `/blocks`' existing
redirect to `/blocks/base`. Pages thumbnails keep their portrait canvases.
`BlockCategoryGrid` retains the same 32rem and 58rem container breakpoints and
horizontal gap. It places natural-height cards into the next available column,
then expresses their vertical boundaries as compact CSS Grid tracks. There are no
uniform rows, dense backfilling, extra column wrappers or DOM reordering; keyboard
order remains the canonical category order. A single ResizeObserver batches reads
before guarded placement writes. Card height is auto rather than stretched to the
allocated grid area, preventing measurement feedback.

`BlockThumbnail` accepts a category-only `estimatedHeight` from the existing
`getBlockPreviewEstimate` metadata. This reserves a per-block ratio before lazy
mount. After iframe load (including linked CSS) and `document.fonts.ready`, a
parent-side observer measures the script-free document's flow-root height at the
existing 1200px logical width. Scaling preserves the entire measured height:
`card width × natural height / 1200`. Fonts and later image/layout changes can
update the size; unchanged measurements do not trigger React state updates.

Thumbnail-only sizing normalizes fixed header positioning and uses the existing
embedded-preview viewport reference for `min-h-screen` blocks. This preserves
viewport-based compositions without letting iframe height feed into its own
measurement. Original block sources, registry payloads, iframe sandbox, source
URLs, theme synchronization and mount-once lifecycle remain unchanged. A natural
frame becomes visible only after its styled dimensions are ready, and scrolling
never resets that readiness.

Existing estimates are approximate, so one first-load correction is possible;
300px preloading resolves most offscreen corrections before entry. Exact zero
layout shift would require premeasured dimensions for every representative block
and its font/image assets. No extra cache or dependency was added. Without
ResizeObserver, discovery keeps its ordinary responsive Grid fallback.

Automated coverage exercises 360–1440px effective container widths and both
breakpoints through mocked layout geometry: exact column gaps, vertical packing,
nonoverlap, preserved catalog and keyboard order, hidden/restored cards, full-height
scaling, CSS/font readiness, deduplicated size changes, observer cleanup, theme
switching and retained iframes over repeated scrolling. These are source/DOM
checks; actual browser layout, optical spacing and layout-shift metrics remain
manual verification under the code-only instruction.

Validation for this sizing pass: TypeScript, changed-file formatting, registry
source validation, schema validation (253 items), and the production webpack
build pass. Scoped lint has no errors and one existing Empty border warning.
Development coverage passes 16 of 17 checks across category sizing, preview
lifecycle and showcase behavior. The single failure is the previously documented
showcase viewport fixture expecting `392px` on the iframe's immediate wrapper;
that unrelated implementation and assertion were left unchanged. All six
production-mode lifecycle checks pass.

## Split, selection-aware headings

The overview and category routes share the server-rendered `BlockListingHeading`.
It uses the category page's existing two-column composition: heading at the left,
description at the right, stacked below the 40rem container breakpoint. Styling,
semantic colors and typography come from the existing category header.

The heading derives the selected implementation and collection from canonical
`implementationLabels` and `collectionLabels`, and the design name from the
validated route. Examples include “shadcn/ui Base / Marketing blocks” and
“UI SDK Pro / Product blocks.” All libraries leaves the provider prefix neutral;
All collections reads “Marketing & Product blocks.” Category headings retain their
category name and description, add the selected collection to the context line,
and keep the existing initial-implementation-preference note. The former
hardcoded “Shadcn” label is removed.

No filter defaults, URL behavior, inventory, preview keys or client state changed.
Automated checks exercise all 18 design/library/collection combinations, category
context and preview retention. These 12 focused tests and TypeScript pass; scoped
lint has no errors and two existing Empty border warnings. Browser typography and
responsive composition remain manual verification under the code-only instruction.

Changed-file formatting and the production webpack build also pass.
