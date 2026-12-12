# Sidebar application shell

## Layout architecture

`app/(site)/layout.tsx` mounts one shared `ApplicationShell` for the homepage,
Components, Blocks, Illustrations, Pages, Design System, Brand, experiment
redirects and the existing playground. Moving these routes into the group changes
their source locations without changing their public URLs.

The root layout retains typography, the theme provider, metadata and analytics.
`app/preview/` remains outside the site group, so standalone previews and thumbnail
documents do not render the shell or load its navigation/search props. Their own
navigation, themes and natural scrolling are preserved. The global not-found
experience also retains its existing standalone presentation.

The application shell is fixed to the viewport. Desktop uses a 208px sidebar;
its logo/search, primary links, Categories heading and social footer stay fixed. Only the category list uses `ScrollNavigation`. The main
content is a separate scroll region, so the surrounding shell never scrolls. The sidebar can
close fully to zero width without unmounting the content or contextual navigation.
The persistent compact toolbar stays in the same position in both states. The
expand/search pair appears at its left when the sidebar is closed.
Tablet and mobile use the UI SDK Dialog as a navigation drawer, with a minimal
navigation/search cluster within the shared toolbar. The SDK handles focus, Escape and dismissal.

The main surface has a restrained 16px radius on desktop and its own vertical
scrolling. Portaled dialogs, popovers and menus retain their existing behavior.
Documentation keeps its existing readable content width and table-of-contents
rail. Library layouts now provide content spacing rather than another sidebar.
Blocks, illustrations and page galleries continue to use available container
width, existing preview controls and the mount-once preview lifecycle.

## Navigation and search

- `config/site.ts` owns the persistent section switcher and functional resources.
- `application-navigation.ts` derives contextual navigation and global search
  destinations from the canonical catalogs. This runs on the server.
- `application-section.ts` selects the context from the pathname without sending
  registry metadata modules into the client bundle.
- `application-shell.tsx` owns collapse and the navigation drawer. One
  `global-command-menu.tsx` wraps the shell and connects its search triggers.
  It reuses the existing SDK-backed Command and Dialog primitives; see
  [Global command menu](global-command-menu.md) for ranking, recents and actions.
  No search engine or interaction dependency was added.
- Component ordering and the Primitives disclosure are retained. Illustrations
  and Pages include categories and published implementations. Foundations link to
  actual design-system headings and Brand. Hash links have exact active matching;
  route changes and history navigation update the context automatically.
- Block Base/Pro selection preserves URL filter selections. Existing Marketing,
  Product and implementation controls remain in the content area.

The previous search button was an unused stub; no mounted global command menu or
Cmd/Ctrl+K handler existed. The new adapter connects the existing SDK-backed
Command primitive to canonical destinations. Archived components and the hidden
standalone Newsletter category stay out of global search.

The header uses a 20px logo mark linked home, with the collapse/expand control
beside it and search below. Sidebar links are text-only with 28px rows on fine-pointer devices; coarse
pointers retain larger targets. Overview is available through the logo and command
menu rather than a sidebar row. Primary and category links use text emphasis without hover or active
backgrounds. Library gallery gutters are 8px.

The Resources group is omitted from the sidebar. Design System and Brand remain
available through the global command menu and direct URLs. The fixed footer has
X and GitHub links. One theme icon sits at the top right of the shared toolbar;
its existing SDK Menu exposes System, Light and Dark radio choices, closes on
selection and restores focus. Accessible names
and native title hints remain available in the expanded view. Mobile
uses the same mark and footer. The existing D shortcut and standalone preview
theme controls are unchanged.

## Homepage and color

`overview.tsx` composes a modular overview with existing Animated Numbers,
Contribution Graph, Rich Text Editor, Magnetic Button, ConnectionKnot,
BrandConnection, ASCII, Particle Orb and live block/page thumbnails. Interactive
content has separate footer links, avoiding nested interactive elements. Previews
lazy-mount once through the existing lifecycle hook. Particle Orb retains its own
visibility and reduced-motion safeguards. Reasoning Trail is omitted as requested
and remains archived.

The provisional `--navui-brand-primary`, `--navui-brand-secondary` and
`--navui-brand-deep` variables are scoped to the application shell. They do not
override Base semantic tokens and are not applied across controls or registry
items. The authored component, block, illustration and page implementations are
unchanged, and no dependency was added.

## Created, moved and modified files

Created:

- `app/(site)/layout.tsx`.
- `components/library/application-shell.tsx`.
- `components/library/application-navigation.ts`.
- `components/library/application-section.ts`.
- `components/site/overview.tsx` and `overview-preview.tsx`.
- `scripts/components/application-shell.test.mjs`.

Moved under `app/(site)/`:

- `page.tsx`, `components/`, `blocks/`, `illustrations/`, `pages/`,
  `design-system/`, `brand/`, `experiments/` and `playground/`.

Modified:

- Root layout and global CSS; site navigation configuration.
- Library layout, navigation data, navigation rendering and scroll feature detection.
- Homepage composition and test imports that refer to moved route source files.

Removed after checking references:

- `components/site/navbar.tsx`.
- `components/site/hero-section.tsx`.
- `components/library/library-sidebar.tsx`.
- `components/library/mobile-navigation.tsx`.
- `components/blocks/blocks-search-button.tsx`.

## Verification

The focused shell tests cover the section switcher, resource links, contextual
navigation, collapse with preserved main-content state, direct paths,
back/forward and hash history, Cmd/Ctrl+K, search focus and navigation, Escape,
mobile destination dismissal and focus return, three-state theme controls, the
collapsed theme controls, archived search exclusions and preview route isolation.

Existing preview lifecycle, discovery and page/illustration regression tests also
pass. Registry validation continues to validate 253 items without payload changes.
Production builds use the installed Next.js webpack option because of the
environment's Turbopack port restrictions. No checks or assertions were disabled
to hide existing failures. The full repository suite still has unrelated toolbar,
layout, navigation, Project Settings and Investor fixture failures; global
formatting also reports 11 unrelated files. The chat handoff records final totals.

The development check also found `Map.groupBy` unavailable in one execution
context. Illustrations now use an ordinary Map grouping loop with the same order
and category contents. An isolated development server uses copied route files
to avoid interrupting the existing server. A package-manager verification side
effect disturbed the shared dependency directory during that setup; dependencies
were restored from the unchanged frozen lockfile before the final checks.

The final broad component rerun was stopped after a test worker received SIGKILL.
The focused shell and preservation suites were rerun separately. Existing failing
assertions were retained.

No browser was opened under the user's code-only instruction. HTTP checks verify
route responses and shell presence/absence, while DOM tests exercise interaction
behavior. Optical review, computed contrast, real sidebar scrolling, touch use,
horizontal overflow and layout shifts at 360/768/1024/1440px remain manual checks.

## Sidebar density follow-up

The fixed shell uses `data-application-scroll` to identify the content viewport.
Listing previews and detailed block frames observe that root explicitly so their
300px/320px preload margins extend beyond the scrolling content viewport instead
of being clipped by an intermediate overflow container. Mount-once behavior is
unchanged. The documentation table of contents also recognizes this root before
content becomes tall enough to overflow, preserving tracking after streamed content
arrives. Native hash navigation and focus scrolling target the containing viewport.

Focused tests cover the fixed/scrollable navigation boundaries, text-only links,
three icon theme choices in both sidebar sizes, keyboard theme navigation, preview
observer roots, retained iframes and table-of-contents tracking in the content
scroller. The category count/label assertions from the existing library suite remain
unchanged and still report their earlier fixture mismatches. No browser was opened;
physical wheel/touch behavior, short-viewport fit and optical review remain manual.

The follow-up verification passes TypeScript, changed-file formatting and the
webpack production build. Focused lint reports zero errors and seven existing
styling warnings. The focused shell, command, preview and layout run passes 38/40
tests; the two unchanged failures expect a category count suffix and an earlier
block count. The new scroll-boundary, theme keyboard and content-scroll tracking
assertions pass.

## Minimal header and footer follow-up

The Resources group was removed from the sidebar; search metadata and destinations
remain intact. Primary-link hover and active feedback now changes text only.
The smaller mark and sidebar control share the header, while the single theme menu
and X/GitHub links share the footer. Only application-shell markup, site navigation
styles and the corresponding tests changed; registry implementations are untouched.

Verification for this follow-up: all 22 shell and command-menu tests pass,
TypeScript and changed-file formatting pass, and the final webpack production
build passes. Focused lint has zero errors and four existing drawer styling
warnings. Visual review remains manual under the code-only instruction.

## Fully closed sidebar and top spacing

Closing the desktop sidebar hides the entire aside and releases its grid column.
There are no abbreviated section links, social links, theme control or logo rail
when closed. The separately mounted expand/search row occupies space above the
content surface, so it never covers headings. The desktop workspace now has a
20px top inset, with a 12px gap after the closed-state controls. The sidebar header
uses the same increased top inset. Mobile retains the existing drawer and toolbar.

The control row uses a 160ms CSS transform/opacity entrance from the sidebar side,
following the animation skill's spatial-consistency purpose. No width transition
is applied to the gallery or preview canvases. Pointer activation enables the
transition; keyboard and command keyboard actions are immediate. Reduced motion
also displays the controls immediately. CSS `@starting-style` is progressive
enhancement: unsupported browsers simply show the controls. No animation dependency
or timer was introduced. Rapid toggling does not queue animation sequences.

Focus moves to the expand button when closing and back to the header's collapse
button when reopening. The aside stays mounted but hidden, preserving disclosure
and navigation scroll state. Main content and live preview nodes retain identity.
The single global command menu is shared by both search triggers and can toggle
the sidebar with the same focus behavior.

All 28 focused shell, command-menu and preview-lifecycle tests pass, including
pointer/keyboard mode selection, the two-button closed state, search focus return,
repeated reopening, preserved navigation scroll and existing preview retention.
Visual motion timing and real viewport spacing remain manual review under the
code-only instruction.

## Compact integrated toolbar

`library-toolbar.tsx` integrates one 36px minimum-height toolbar into the top of the
main surface. It is present whether the desktop sidebar is open or fully closed,
so closing navigation changes available width without changing the content's
vertical position. The former external control-row gap is removed. The outer
workspace returns to an 8px inset. Small icon buttons use the existing `icon-sm`
variant (28px button / 16px icon); coarse pointers retain expanded touch targets.

The toolbar holds the closed-state navigation/search pair at the left, contextual
filters in the middle, and the single theme icon at the right. Mobile uses the
same toolbar and filters with its drawer trigger, mark and search. Filter controls
scroll horizontally on narrow screens rather than wrapping or widening the page.
Menus use the existing SDK primitives and native Next.js links for keyboard,
modifier-key and route behavior.

Blocks reuse `BlockSelectionControls` as three compact menus: Design, Blocks
and Library. Options come from `config/design-systems.ts` and
`registry/block-selection.ts`. URLs preserve the existing collection and
implementation selections, including on category routes. Pages use the same
`SelectionMenu` for Base/Pro. A system change from a page detail goes to its category
collection, avoiding unavailable detail routes. Pro remains explicitly planned.
Home, Components and Illustrations do not display nonfunctional system selectors.

The former sidebar Base/Pro switch and page-body filter rows are removed. Gallery
selection and installation/preview metadata are unchanged. The top-level toolbar
and the main scroll subtree stay mounted through collapse and filtering.

New/updated interaction tests cover menu checked states, native-link Enter
activation, preserved filter URLs, direct routes, Pages category fallback and
retained toolbar/content nodes. The broad focused run currently passes 41/42;
the unchanged preview-width fixture still expects `392px` on an iframe's immediate
parent. No browser was opened; optical density, real horizontal overflow and touch
behavior remain manual checks.

Final validation for the compact-toolbar change: the webpack production build,
TypeScript and changed-file formatting pass. Focused lint reports zero errors and
six existing styling warnings. The final shell URL regression run passes all 13
tests; the separate native-link keyboard test passes. The 41/42 broader result and
unchanged preview-width fixture mismatch are recorded above.

## Components overview header

The Components overview uses the same `LibraryHeading` as Blocks, Illustrations
and Pages. Its local search field, result count row and query-only state are
removed; the global command menu remains the search entry point. The overview
uses the same 32px vertical container padding as the other galleries, while
component detail documentation keeps its existing spacing.

`ComponentExplorer` now renders on the server and composes the existing live
gallery and collapsed-by-default primitive references. Public/archived discovery
rules, the `custom-components` anchor, live preview identity and documentation
links are unchanged. Its former local-search regression test now checks the
unfiltered public collection, disclosure behavior and absence of local search.

## Scrolling shell controls

All shell controls now share the content scroller's normal flow: sidebar/drawer
and search buttons, Design/Blocks/Library filters, GitHub, theme and byline. None
of these controls is sticky. The decorative cutout SVG and its related CSS,
sidebar-colored action background, special gap and stacking rules are removed.
The sidebar itself retains its independent navigation scrolling.

The existing CSS Grid keeps controls aligned in the first row and full-width
listing content beneath them. The filter area still scrolls horizontally on
narrow screens. Filter trigger and theme-button backgrounds use `rounded-full`;
semantic colors, typography, menu selection, keyboard behavior and focus styling
remain unchanged. Scroll padding returns to the ordinary content spacing since
there are no pinned shell controls to clear. The main viewport has no scroll fades.

Scrolling-toolbar validation: all 29 focused shell, command-menu and preview
lifecycle tests pass, along with TypeScript, scoped lint, formatting and the
production webpack build. Generated CSS confirms pill-shaped triggers, normal
flow for navigation/actions and no cutout rules. Browser visuals remain manual
verification under the code-only instruction.

The filter triggers show separate labels and selected values: “Design Base,”
“Blocks All” and “Library All” by default. Design uses the Layers icon, Blocks uses
the Blocks icon, and Library uses CodeXml. Selections are derived directly from
the URL-backed options, retaining checked menu states and the Base default when
no design is specified. The selected value remains visible at every breakpoint;
the existing narrow-screen filter strip handles horizontal overflow.

## Dropdown alignment and visibility polish

Toolbar navigation, search, GitHub and theme icons now render at 16px. The icon
buttons use the existing 28px `icon-sm` variant; action-area padding is reduced to
retain the compact toolbar height. Expanded coarse-pointer targets are preserved.

Theme and filter menus reserve a check indicator at the right of every row with
`keepMounted`. Previously only the selected row mounted a leading indicator,
indenting that row's label. Labels now occupy the same left-aligned flex column,
with hints and visible check icons following them.

Site-scoped `data-toolbar-menu` styles give checked rows a semantic accent
background and foreground text. Hover and keyboard highlight use foreground text
as well, including inherited hint/check colors. Hovering or opening filter
triggers also changes their muted label/icon text to foreground. Registry Menu
primitives and generated payloads are unchanged.

All 24 focused shell, command-menu and native filter-link checks pass. TypeScript
and formatting pass; focused lint reports zero errors and four existing drawer
styling warnings. Visual state colors and optical icon weight remain manual
verification under the code-only instruction.

## Shell scrolling

Application content, desktop categories and mobile drawer categories use native
scroll containers without top or bottom fades. The shared fade component and its
observer/listener infrastructure have been removed because no application views
use them. The scrolling roots, inner flow layout, padding and data attributes used
by preview lazy loading and active-navigation tracking are preserved. Scrolling
does not remount previews. The sidebar header/footer remain outside category
scrolling, and shell controls continue scrolling with page content.

## Shell ring and shadow

`.app-content` remains the outer frame, with a 1px `--border` ring and the existing
`--design-shadow-sm` token. The nested `.app-content-scroll` is the main scrolling
viewport with no fade or mask. Shell controls scroll normally with the content.
The wrapper adds no border width or padding, preserving content dimensions. The
former cutout remains removed.
