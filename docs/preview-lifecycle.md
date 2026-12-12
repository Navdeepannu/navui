# Listing preview lifecycle

## Root cause

`BlockThumbnail` previously set `visible` directly from
`IntersectionObserverEntry.isIntersecting` and rendered `{visible && <iframe>}`.
Leaving the 160px observation margin destroyed the browsing context. Returning
created a new iframe, requested its document again and temporarily showed a blank
preview. Blocks category cards and Pages cards share this renderer.

Components already latched their mounted state and use module-level lazy component
references. Search hides keyed cards rather than removing them. Illustrations were
eagerly mounted. The detailed marketing block viewer also already latches its
initial eligibility with a 320px margin; that working lifecycle is unchanged.

## Changes

- `components/library/use-preview-lifecycle.ts` separates permanent mount eligibility
  from current proximity, using a 300px vertical preload margin. Inside the fixed
  application shell, the content scroll region is the explicit observer root;
  standalone usage retains the browser viewport root. Missing observer
  support falls back to mounting rather than leaving inaccessible previews.
- Blocks and Pages thumbnails retain the same iframe and document after scrolling
  away. They retain the original 1200px composition and ResizeObserver scaling.
  Native iframe lazy loading is disabled after the application’s observer admits
  the frame, so a second browser loading threshold does not delay preloading.
- Thumbnail sources capture their initial theme and remain stable. Theme updates
  change the same-origin document’s theme classes and color scheme, including when
  offscreen or when a delayed document finishes loading. The script-free sandbox,
  inert presentation and navigation links remain intact.
- Thumbnail CSS animations pause beyond the observation margin and resume in place.
  Components retain their existing scoped CSS animation pause. Existing compact
  illustration settings keep Globe rotation, floating-logo animation and workflow
  autoplay disabled; finite entrance and pointer interactions remain unchanged.
- Illustrations use a module-level lazy preview loader and retain the loaded subtree.
  Placeholder minimum heights reserve space for the existing larger compositions.
  No fixed clipping heights or static-image substitutions were introduced.
- Blocks and Pages filtering keeps keyed cards in the tree with `hidden` rather
  than discarding them. Category thumbnails use a stable representative source;
  filtered counts and navigation links still reflect the selection. A different
  route is a new listing lifetime, and intentionally changing preview content may
  create a new frame. Nothing persists globally after leaving a listing.

## Rendering and memory tradeoffs

`content-visibility: auto` was considered and left disabled. It introduces paint
containment on interactive previews and depends on intrinsic-size estimates for
variable-height content. Component popovers and tooltips must remain unclipped;
illustration dimensions must remain natural. Without browser validation, applying
it broadly would risk the blank rendering and layout shifts this change addresses.
Blocks category canvases now use measured natural heights; their mount-once and
stylesheet/font readiness behavior is covered in `docs/blocks-showcase.md`.

Keeping visited documents mounted uses more memory than unloading them. Initial
loading remains limited to nearby cards, scripts remain prohibited in thumbnail
documents, and offscreen CSS animations pause. Hidden filtered cards retain their
state and memory until their listing unmounts. No cache or production dependency
was added. No browser performance timings or memory measurements are claimed.

## Verification

`scripts/components/preview-lifecycle.test.mjs` runs in both development and
production React modes. It verifies:

- No iframe before initial proximity and a 300px observer margin.
- Repeated offscreen/onscreen cycles preserve iframe identity with zero `src`
  attribute changes.
- Theme changes preserve the iframe document and edited state, while updating
  theme classes and animation pause state.
- Components retain state through scrolling, filtering, reordering and theme updates.
- Blocks and Pages retain their category/card frames through filtering.
- Illustrations retain their SVG nodes and unique definition IDs after returning.

The existing thumbnail tests now assert retention instead of the former unload
behavior and continue to check sandboxing, scaling and observer cleanup. Component
discovery/search tests also pass. The Node test loader now resolves directory index
modules, matching the application’s existing imports when exercising the Blocks route.

Production builds use `pnpm run build --webpack`, because Turbopack port binding is
restricted in this environment. Development and production HTTP smoke checks cover
all four listing routes and filter states. HTTP requests and simulated observer
events do not verify browser painting. No browser was opened; physical repeated
scrolling, visual theme transitions, clipping and memory profiling remain manual
checks under the user’s code-only instruction.
