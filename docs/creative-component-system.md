# Creative component collection

This is the current direction for NavUI. It supersedes the primitive-expansion,
workspace and connected-composition plans in `strategic-repositioning.md`,
`creative-milestone-02.md` and the historical migration record.

## Direction

NavUI is a curated collection of original, thoughtfully designed, production-ready
React components. Creative interpretations, refined microinteractions, purposeful
motion, typography, geometry and frontend engineering distinguish the collection.
UI SDK provides behavior where appropriate; NavUI authors the design on top.
Recreating the UI SDK or shadcn catalog is not a goal.

The primary collection is Animated Numbers, Contribution Graph, Magnetic Button,
Proximity Nav, Rail Nav and Rich Text Editor. This milestone changes discovery,
not their implementations.
Review and refine them individually in future sessions.

Use [ui-feed](https://ui-feed.dev/) for inspiration in reinterpreting familiar
behaviors and [Emil Kowalski's motion principles](https://emilkowal.ski/ui/you-dont-need-animations)
for purposeful feedback, spatial consistency and attention to frequency of use.
Learn from the thinking; do not copy implementations or visual designs. A single
excellent interaction is more valuable than a generic interface containing many
primitives. Do not begin a future concept as part of this cleanup.

Every future component must be distinctive, useful or adaptable, fully interactive,
accessible, responsive, installable, portable and worth showcasing independently.
Explore meaningful SVG/CSS geometry, physical metaphors, transitions, typography,
color, texture and depth. Combining primitives is useful only when it improves the
result. Experimental presentation must preserve predictable interaction behavior.

## Foundation and blocks

The neutral light/dark foundation remains the shared starting point: semantic
tokens, Geist typography, spacing, sizing, radii, focus, touch targets,
accessibility and CSS microinteractions. Original work may use its own appropriate
visual direction, including colors, geometry, shapes, illustrations and animation;
do not force it into neutral cards or change shared tokens to style one concept.

Primitives remain supporting implementation references. Do not expand their
catalog as an end in itself. Preserve public APIs, documentation and installation
contracts. UI SDK owns keyboard, focus, selection, modality and presence through
public subpaths, types, render composition, callbacks and cancellation. Preserve
SDK and package-manager pins; introduce no foundation animation dependency.

Blocks remain a separate long-term strategy for professional marketing, product,
dashboard and data-heavy interfaces, and eventual premium authored design systems.
All 45 existing Base blocks, dependencies, routes and infrastructure remain intact.
No new block, premium system, commerce, authentication, backend, generic plugin or
model connection belongs in this cleanup.

## Discovery and routes

Components and Blocks remain the primary navigation. Original components appear
as the main sidebar list, followed by one Primitives disclosure. It starts closed,
opens when visiting any primitive page, and supports user-controlled toggling.
The same navigation is used on desktop and in the mobile dialog. The overview
shows original components first and a collapsed Primitives reference below; searches
reveal matching browsable primitives. No Custom Components heading is required.

`/design-system` stays outside primary navigation. `/experiments` redirects to
`/components`. The old `/components#custom-components` anchor remains supported.
The logo, themes, documentation shell, source/code previews, install experience and
Agent View retain their existing implementation.

The canonical `registry/catalog.ts` owns the following independent policies:

| Catalog state                           | Documentation and previews | Browsing and search              | Registry                                                      |
| --------------------------------------- | -------------------------- | -------------------------------- | ------------------------------------------------------------- |
| Published original                      | Existing URLs              | Main collection                  | Listed and installable                                        |
| Published primitive                     | Existing URLs              | Supporting Primitives group      | Listed and installable                                        |
| Published with `discovery: "reference"` | Existing URLs              | Omitted                          | Listed and installable                                        |
| Archived with `registry.unlisted: true` | 404, no replacement        | Omitted, including related links | Direct payload remains installable; omitted from public index |

Resizable, Scroll Area, Progress and Collapsible use reference discovery. They
remain available for direct documentation links and as actual dependencies.
Other primitives remain available under the supporting group and in search.
No sitemap exists in this checkout; route generation and metadata lookup use only
published entries. Archived routes resolve through the existing 404/noindex path.

## Archived implementations

AI Review Workspace, Reasoning Trail, Search Filter Builder, Segment Spotlight,
Expandable Card and Keyboard Shortcut are archived.
Their reusable sources remain in `registry/components`, examples in
`components/examples`, runtime imports in `registry/component-previews.ts`, and
interaction/consumer fixtures in `scripts`. No useful implementation is deleted
or moved, and their original registry names and install targets remain stable.
Only published entries resolve through the documentation/preview lookup functions;
archived imports do not make those routes active.

Their `/components/<slug>` and `/preview/components/<slug>` URLs, including example
previews, return 404. No equivalent replacement exists, so do not redirect visitors
to an unrelated component. Direct `/r/<registry-name>.json` payloads remain available
for existing consumers and dependency resolution. Internal archive records may name
them; public discovery must not advertise them.

`collection: "custom"` identifies originals without changing their names or targets.
`builtWith` identifies actual dependencies. Related links use published components;
archiving a composition must not remove its real install dependencies or create
links to retired documentation.

## Registry pipeline and verification

`pnpm run registry:build` derives the source manifest from the canonical catalog,
builds individual payloads with the installed shadcn CLI, then derives the listed
public index from the same catalog. The source `registry.json` deliberately includes
unlisted compatibility items so shadcn still builds them. `public/r/registry.json`
excludes archived items; their individual files remain. Never edit generated JSON
by hand. No second catalog, custom CLI or parallel component architecture is added.

`pnpm run registry:check` checks both generated manifests and validates the source
schema. Registry tests verify source parity, dependency closure, listed/unlisted
inventory, builtWith imports and stable block names. Component tests verify
navigation disclosure defaults, route lookups and search; existing archived behavior
tests remain useful compatibility checks. Run TypeScript, the relevant suites,
production build, browser checks and clean-consumer installation before reporting
completion. Record actual results and remaining limitations in the handoff.

## Interactive gallery

The main collection now uses live React previews, with the same rounded canvas,
subtle ring, muted footer and typography language as the existing Blocks cards.
Each footer is the documentation link; previews are never wrapped in anchors or
buttons. Card hover changes only ring/surface contrast and the small arrow. Focus
and touch retain visible navigation affordances. Component descriptions remain in
search metadata and individual docs, rather than the gallery footer.

`gallery` presentation metadata on canonical entries supports compact, standard,
wide and tall presets, optional column/row spans, alignment and neutral background
treatment. It is independent of installation metadata and excluded from payloads.
The grid uses the documentation shell's content container for one/two/three-column
breakpoints, regular row flow and no dense packing or visual reordering. On the
three-column grid the graph spans two columns; the navigation demos span two rows. Smaller containers retain a single row per card and natural height.

`registry/gallery-previews.tsx` is a lazy runtime map keyed by the canonical preview
sources typed by `registry/component-previews.ts`. It is not a second catalog.
Numbers reuses its existing example with gallery presentation options;
Contribution Graph and Proximity Nav reuse their examples directly.
Other gallery demos configure the actual components with their unchanged public
APIs: a local magnetic action, a non-navigating Rail Nav
and a single editable rich text surface. No static imitation or documentation/Agent View machinery
is loaded in the gallery.

The shared gallery card reserves canvas dimensions and loads its preview near the
viewport or through a named keyboard-accessible load button. Loaded cards remain
mounted when search hides them, preserving state. Offscreen CSS animations pause;
existing motion remains event-driven or finite and respects reduced motion.
Local error/loading feedback keeps
documentation links available if a preview cannot load.

Both navigation demos prevent navigation and retain their own selection, with
document-wide rail tracking disabled. Expandable Card and Keyboard Shortcut have
been removed from the gallery loader map, search, sidebar and published docs.
Their source examples and compatibility tests remain archived in place. Reusable
registry implementations and the Blocks page remain unchanged.

## Initial cleanup verification — December 4, 2026

Historical record before Segment Spotlight retirement and the interactive gallery.
The source/registry preservation evidence remains applicable; gallery visual checks
were not requested and have not been run.

- TypeScript, registry generation/checks and the production Webpack build passed.
- All 122 component tests and 11 registry tests passed. The existing Agent View
  asynchronous test now waits for action-result messages instead of fixed delays;
  its production behavior is unchanged.
- Lint exited successfully with zero errors and 706 warnings.
- A fresh consumer installed all nine originals and the three unlisted items,
  typechecked, built and passed the existing production HTTP smoke checks.
- Production HTTP checks covered 300 routes: 292 successful routes and eight
  expected retired documentation/example-preview 404s. Retired docs include noindex;
  `/experiments` and the existing Animated Tabs compatibility redirect work.
- A 139-link crawl found no broken collection/navigation relationships. Eight
  existing demo destinations remain placeholders: `/contact`, `/get-started`,
  `/work/forgot-password/one`, `/docs/introduction`, `/docs/installation`, and
  `/docs/components/{button,dialog,accordion}`. These belong to preserved block or
  Proximity Nav examples; they are not documentation navigation destinations.
- Browser checks covered overview search, keyboard disclosure, mobile navigation,
  visible focus and Escape/focus return, direct reference docs, all nine original
  previews, light/dark themes, and overview widths 360/768/1024/1440px. No new console
  warnings/errors or overview horizontal overflow were observed. This is focused
  verification, not exhaustive device or assistive-technology testing.
- Hash comparisons verified 80 protected files, including block sources, all nine
  original and three archived implementations, global CSS and the lockfile, were
  unchanged from the start of this cleanup. All 45 Base block entries/payloads
  remain available. No component implementation or dependency was introduced.

## Initial gallery verification — December 4, 2026

Historical record before the subsequent Expandable Card and Keyboard Shortcut retirement.

- Segment Spotlight joins the archived collection. Its documentation/preview routes
  are excluded from production generation; its direct registry payload remains
  available and is omitted from the public index. The active gallery has eight
  originals and the public index retains all 45 blocks.
- TypeScript, the production Webpack build, 128 component tests, 11 registry tests,
  registry validation/source parity and whitespace checks passed. Lint exited zero
  with 704 warnings and no errors.
- Added DOM tests cover canonical preview mapping, lazy mounting, state preservation
  through search, separate documentation links, focused/silent shortcut isolation,
  independent navigation selection without route changes, live formatting, and the
  actual Expandable Card's SDK top-layer mount, dismissal and focus recovery.
- Production HTML contains the eight expected gallery documentation links and no
  iframe/documentation preview infrastructure. The prerender manifest omits retired
  Segment Spotlight docs and previews; its source payload is still generated.
- All 80 protected source files still match the initial cleanup baseline, including
  reusable component implementations, block sources, global CSS and the lockfile.
  Gallery-specific options affect documentation examples only. No dependency or
  public registry component API changed.
- Browser inspection was explicitly excluded for this gallery task. Light/dark
  appearance, actual mobile/tablet geometry, pointer feel, overlay stacking and
  layout shifts therefore remain visually unverified; DOM/build checks do not
  establish those rendered results. The earlier browser record applies only to the
  preceding text-card cleanup.

## Additional retirements — December 4, 2026

Expandable Card and Keyboard Shortcut are archived alongside Segment Spotlight.
Six originals remain active. The two removed entries are absent from gallery
loaders, sidebar, search, related links and generated documentation/preview routes;
source examples, tests and unlisted registry payloads remain available.
TypeScript, 128 component tests, 11 registry tests, registry generation/validation,
lint (704 warnings, no errors) and the production build passed. Generated HTML
contains six gallery documentation links. No browser inspection was performed.
