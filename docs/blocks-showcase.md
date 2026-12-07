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

Category cards use one keyboard-accessible link, a consistent 16:10 canvas, compact
metadata, and container-based one/two/three-column sizing. `registry/categories.ts`
owns the representative thumbnail concept for each category; resolution still uses
published canonical block definitions. Thumbnails never create registry variants.

## Static thumbnails

`/preview/thumbnails/<system>/<slug>/<light|dark>` prerenders the real representative
block. The gallery mounts these documents near the viewport and unloads distant
documents. Each iframe forbids scripts, forms, navigation, and interaction through
its sandbox and inert gallery wrapper. `allow-same-origin` permits the page's
stylesheet to load normally; `allow-scripts` is intentionally absent.

The thumbnail document has an explicit theme and no preview shell, resize reporter,
or agent inspector. Thumbnail-only CSS settles entrance opacity/blur, centers short
navigation/footer compositions, and shows the existing accessible final number
text instead of an animation's server-rendered zero. These treatments do not apply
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
