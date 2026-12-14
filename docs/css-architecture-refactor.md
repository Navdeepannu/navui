# Website CSS ownership refactor

December 14, 2026. Styling ownership changed without changing component APIs,
application logic, registry implementations, theme values or preview lifecycle code.
The implementation is finished; repository-wide validation remains blocked by the
existing issues listed below. Browser verification was representative, not an
exhaustive guarantee for every interaction and device.

## Stylesheet sizes

| File                                             | Before | After |
| ------------------------------------------------ | -----: | ----: |
| `app/globals.css`                                |  1,187 |   352 |
| `components/documentation/code-highlighting.css` |      — |    41 |
| `app/preview/infrastructure.css`                 |      — |   129 |
| Total authored CSS across these files            |  1,187 |   522 |

Global CSS lost 835 lines. Ordinary styling moved into existing React owners;
the two new stylesheets contain generated-markup and preview-document rules.
No dependencies were added by this task.

## Audit and migration

The complete original stylesheet was read. Repository searches included TSX,
conditional classes, scripts/tests, documentation, registry sources and generated
payloads. Preview attributes were traced through the iframe reporter, frame,
thumbnail sizing, grid measurement and preview routes. Shared primitive classes
and Shiki inline styles were inspected before replacing the unlayered overrides.

| Original selector group                                                                                                                                                                                                                          | Owner and result                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.app-toolbar`, `.app-toolbar-navigation`, `.app-toolbar-filters`, `.app-toolbar-actions`, `.app-toolbar-content`, `.app-toolbar-github`, `.app-toolbar-byline`                                                                                  | `components/library/library-toolbar.tsx`: grid placement, scrolling, hidden scrollbars, link typography, focus, desktop visibility and coarse-pointer sizes use utilities.                                                                                                                      |
| `[data-toolbar-menu]`, `[data-toolbar-filter-trigger]`                                                                                                                                                                                           | Toolbar and `selection-menu.tsx`: website-only descendant/state utilities preserve checked, highlighted, fine-pointer hover, open and focus states. Portal menus carry their own classes.                                                                                                       |
| `[data-command-backdrop]`, `[data-global-command-menu]`, `[data-command-motion="keyboard"]`                                                                                                                                                      | `global-command-menu.tsx`: visual-viewport limits, exact sRGB backdrop mixes, outline, shadow, scale suppression, presence states and motion preferences remain website-specific. Shared Dialog is untouched.                                                                                   |
| `.command-search-header`, `.command-result-icon`, `.command-result-title`, `.command-result-category`, `.command-result-description`, `.command-empty`, `.command-footer`, footer spans/`kbd`                                                    | Direct classes in the existing command panel. The 480px category override remains 480px. The group-label line-height keeps Tailwind's original text-xs ratio at the overridden 11px font size.                                                                                                  |
| Command input/list/item/group-label overrides, command root minimum height                                                                                                                                                                       | Direct className props on website instances. Native focus rings are suppressed only on the palette input, while the palette outline follows input focus. Shared Command is untouched.                                                                                                           |
| `.app-shell`, `.app-sidebar`, `.app-workspace`, `.app-collapsed-controls`, `.app-content`, `.app-content-scroll`                                                                                                                                 | `application-shell.tsx`: fixed shell, desktop grid, collapse, exact shadow/radius, independent scrolling, stable gutter, hidden descendants and starting-style/RTL/motion variants use utilities.                                                                                               |
| `.app-navigation-item`                                                                                                                                                                                                                           | Existing shell links and `library-navigation.tsx`: native link behavior, current-page weight/color, wrapping, focus and touch sizes are preserved.                                                                                                                                              |
| `.documentation-layout`, `.library-scroll`, `[data-documentation-content]` heading offsets                                                                                                                                                       | `documentation-layout.tsx` and `scroll-navigation.tsx`: shared layout owns its reading-column cap, 768/1024px tracks and heading scroll margins.                                                                                                                                                |
| `[data-toc] nav`, `nav > div[id]`, anchors                                                                                                                                                                                                       | `on-the-page.tsx`: scoped descendant utilities constrain generated Rail Nav markup without changing the distributed Rail Nav.                                                                                                                                                                   |
| `.showcase-gallery-card`, `.showcase-gallery-preview`, `.showcase-gallery-footer`                                                                                                                                                                | Existing Components, Blocks, Pages and Illustrations gallery owners. Card height overrides, themes, focus-within/hover precedence and footer geometry are preserved.                                                                                                                            |
| `[data-showcase-segments]`, `[data-showcase-segment]`, `[data-showcase-toolbar] svg`, `[data-preview-controls]`                                                                                                                                  | `block-showcase-tabs.tsx`: group layout, segment state styling, shadows, focus, motion, descendant icon sizes and coarse-pointer overrides use utilities. Existing rounded-full overrides are preserved.                                                                                        |
| `.showcase-command` and its toolbar/button/code/combobox descendants                                                                                                                                                                             | Removed as unused. No current source or rendered command consumes this class; the current owner renders the registry PackageManagerCommand directly. Some existing tests still expect this obsolete hook and already fail on pre-refactor sources. No replacement wrapper/style was introduced. |
| `.component-preview-stage`                                                                                                                                                                                                                       | Component preview route: mobile and 40rem minimum-height utilities use the same existing variables.                                                                                                                                                                                             |
| `.code-content`, `.code-unbounded`, `.code-teaser` containers                                                                                                                                                                                    | `code-viewer.tsx`, `code-block.tsx`, `block-source-explorer.tsx`, `agent-view-json.tsx`: bounds, scrolling, focus, teaser mask/blur and unbounded layout use utilities.                                                                                                                         |
| `.code-content .shiki`, `code`, `.line`, `.code-line-numbers .line::before`, dark Shiki colors and compact padding                                                                                                                               | Retained in `code-highlighting.css`, in the components layer. These rules address generated HTML, syntax colors and CSS counters; owner utilities can override typography/padding without important modifiers.                                                                                  |
| `.agent-view-json`, `[data-agent-view] button`                                                                                                                                                                                                   | JSON's authored `pre` and line spans now carry typography classes; Agent View owns its button descendant constraints. Snapshot/scroll/highlighting logic is unchanged.                                                                                                                          |
| `[data-block-source-explorer]` Shiki/line/number overrides                                                                                                                                                                                       | Source explorer's CodeContent instance owns descendant utilities for 13px/24px code, 12px/16px padding, number margin and opacity.                                                                                                                                                              |
| `[data-block-category-grid][data-packed]`                                                                                                                                                                                                        | `block-category-grid.tsx`: `data-packed:gap-y-0`. Measurement and DOM packing logic are unchanged.                                                                                                                                                                                              |
| `[data-marketing-preview]`, skeleton descendants, 40rem/64rem container queries                                                                                                                                                                  | `block-preview-frame.tsx`: equivalent custom-property container variants and skeleton utilities. Height calculations, caches and lifecycle state are unchanged.                                                                                                                                 |
| `[data-block-thumbnail]`, `[data-natural-size]`, `[data-block-preview-root]`, `[data-block-preview-embedded]`, `[data-block-preview-content]`, `[data-preview-menu-space]`, `[data-header-sticky-shell]` and their document/descendant selectors | Retained in `app/preview/infrastructure.css`; see the infrastructure rationale below.                                                                                                                                                                                                           |

Data attributes used by JavaScript, accessibility, SDK state, tests and iframe
measurement remain intact. `.app-content`, command result/footer hooks,
`.code-teaser` and `.code-line-numbers` remain where tests or generated-markup
rules depend on them. Their presence does not move ordinary styling back to CSS.

## Intentionally retained CSS

`app/globals.css` retains the UI SDK layer declaration, all three imports, dark
custom variant, complete inline theme, both token themes, fonts, semantic colors,
radii, shadows, charts, code/sidebar tokens, shared layout variables, base and
selection styles, `site-container`, document scroll padding and shell document
scroll locking. The design-system section through `site-container` is
byte-for-byte unchanged from the pre-refactor file.

Website branding and sidebar variables retain their exact values. Their declaration
now belongs to the base layer so the collapsed sidebar utility can override the
sidebar width; an unlayered declaration would win over normal Tailwind utilities.

`components/documentation/code-highlighting.css` is imported by CodeContent's
module and AgentViewJson. It retains only generated Shiki markup, line-number
counters, inline-background/color overrides and compact generated-pre padding.
The important declarations are necessary to override Shiki's inline colors.

`app/preview/infrastructure.css` is imported by the preview layout. All retained
preview declarations are unchanged, verified after whitespace normalization. They
preserve static animation/transition suppression, Motion inline opacity/transform
and blur overrides, natural measurements, category alignment, animated-number
fallbacks, viewport stabilization at 700/720/760px, embedded menu space, header
sheet sizing, header positioning, document scroll locking and development portal
suppression. These selectors coordinate generated/distributed block markup with
iframe measurement and cannot safely be owned by registry blocks.

Every infrastructure rule is anchored to a preview marker, including document
`:has()` selectors. This remains necessary because Next.js can retain a stylesheet
after client navigation; the layout import is a loading boundary, not CSS isolation.
The authoring guide now points to this stylesheet for future embed-only fixes.

## Modified files

Existing files changed by this task:

- `app/globals.css`
- `app/(site)/illustrations/page.tsx`
- `app/preview/[designSystem]/[slug]/page.tsx`
- `app/preview/layout.tsx`
- `components/blocks/block-category-card.tsx`
- `components/blocks/block-category-grid.tsx`
- `components/blocks/block-preview-frame.tsx`
- `components/blocks/block-showcase-tabs.tsx`
- `components/blocks/block-source-explorer.tsx`
- `components/catalog/component-gallery.tsx`
- `components/documentation/agent-view-json.tsx`
- `components/documentation/agent-view.tsx`
- `components/documentation/code-block.tsx`
- `components/documentation/code-viewer.tsx`
- `components/library/application-shell.tsx`
- `components/library/documentation-layout.tsx`
- `components/library/global-command-menu.tsx`
- `components/library/library-navigation.tsx`
- `components/library/library-toolbar.tsx`
- `components/library/on-the-page.tsx`
- `components/library/scroll-navigation.tsx`
- `components/library/selection-menu.tsx`
- `components/pages/pages-gallery.tsx`
- `docs/block-authoring.md`
- `scripts/components/foundation-consistency.test.mjs`
- `scripts/components/global-command-menu.test.mjs`
- `scripts/components/mobile-density.test.mjs`
- `scripts/testing/loader.mjs`

New files:

- `app/preview/infrastructure.css`
- `components/documentation/code-highlighting.css`
- `docs/css-architecture-refactor.md`

The three source-level tests now inspect style ownership in the relevant React
files. The Node DOM loader treats CSS imports as empty modules; actual CSS is
validated separately by Tailwind compilation and the browser.

Pre-existing edits in `components/blocks/logo.tsx` and `application-shell.tsx`
were preserved. Concurrent changes in `package.json`, `pnpm-lock.yaml` and
the subsequently removed category source were not authored
or changed by this task. No registry payloads were regenerated to incorporate
those unrelated edits.

## Validation

| Check                                  | Result                                                                                                                                                                                                                           |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run lint`                        | Exit 0, warnings only.                                                                                                                                                                                                           |
| `pnpm run format:check`                | Exit 1: 10 unrelated existing files fail formatting.                                                                                                                                                                             |
| Changed-file Prettier check            | Exit 0.                                                                                                                                                                                                                          |
| `pnpm run typecheck`                   | Exit 2: existing logo edits removed `LogoWordmark`, still re-exported by `components/site/logo.tsx`.                                                                                                                             |
| `pnpm run test:components`             | Exit 1: 173/194 passed. Nineteen behavioral failures also reproduce with pre-refactor component source loaded from a temporary test hook; two suites fail to import because of the missing logo export.                          |
| Focused documentation/preview tests    | Exit 0: 34/34 across documentation, Agent JSON, mobile density, foundation consistency, category sizing and preview lifecycle.                                                                                                   |
| Isolated shell/search tests            | Exit 0: 23/23. A temporary Node loader supplies the committed logo in memory to bypass the unrelated missing export. The actual workspace logo was never replaced. This does not turn the normal full-suite failure into a pass. |
| `pnpm run registry:test`               | Exit 1: 20/22; existing logo source/payload disagreement and Investor dependency fixture failure.                                                                                                                                |
| `pnpm run registry:check`              | Exit 1: header registry artifacts are stale relative to the existing logo edits.                                                                                                                                                 |
| `pnpm run build`                       | Exit 1: missing `LogoWordmark` export in the existing logo edits. The network-enabled retry resolved the initial font-download failures.                                                                                         |
| Installed Tailwind utility compilation | Exit 0 using Tailwind 4.3.3: migrated utilities, state/media/container variants, arbitrary selectors/properties and starting-style variants compile.                                                                             |
| `git diff --check`                     | Exit 0.                                                                                                                                                                                                                          |

The nineteen baseline failures concern inspector/toolbar tests expecting older
controls, obsolete `.showcase-command` assertions, Investor's old Avatar dependency,
preview sizing expectations, a formatting-sensitive source assertion, the Project
Settings fixture, old logo viewBox values, and navigation count expectations.
The comparison used temporary Node loaders under `/tmp`, not edits to repository
sources. Unrelated failures were not repaired as part of this styling refactor.

Browser inspection used the existing local development server in Chrome, with
representative 360, 768, 1024 and 1440px viewports in light/dark modes. Checks
covered expanded/collapsed shell, mobile navigation and Escape/focus return,
toolbar filters, GitHub link geometry, pointer and keyboard search opening,
arrow-key navigation, palette input focus, documentation/TOC, installation chrome,
Components/Blocks/Illustrations/Pages galleries, component/page detail, source
explorer, Agent JSON, embedded headers in both implementation families, and
packed natural thumbnails. Before/after screenshots and computed values were
sampled for toolbar, palette and documentation. No horizontal document overflow
or console errors were observed on the sampled pages. Temporary viewport changes
were reset and the initial light appearance was restored.

Important computed values were checked, including the command input's 16px/20px
font/line-height, 14.6667px command group-label line-height, 12px/28px ordinary
code, 13px/24px source explorer code, 13px/20px JSON, 52rem reading cap, exact
palette shadow and focus outline, and a zero-width collapsed sidebar track.

## Remaining limits

Real mobile software-keyboard/visual-viewport changes, physical coarse-pointer
devices, screen readers, forced-colors behavior and live OS reduced-motion
switching were not exercised. Coarse-pointer, reduced-motion and RTL/starting-style
rules were checked in source and compiled CSS, with keyboard behavior additionally
covered by automated tests. Not every route/state/theme combination received a
before/after screenshot. A clean consumer install and a complete production-route
visual pass remain unverified while the existing logo/build/registry issues persist.
