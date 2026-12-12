# Global command menu

## Integration and appearance

`GlobalCommandMenu` mounts once inside `ApplicationShell` in the `(site)` layout.
The desktop sidebar and minimal mobile strip share `GlobalSearchTrigger` and the
same dialog. Standalone `/preview` routes remain outside this layout.

The palette is 584px wide where space permits, with an integrated search header,
scrollable results, category labels and a compact keyboard footer. Site-only CSS
uses the existing semantic colors and shadow token. Pointer opening and dismissal
fade over 120ms; keyboard invocation is immediate. Reduced motion disables both
transitions and animations. Visual-viewport height constrains the dialog and result
list for small screens and the on-screen keyboard. Distributed primitives retain
their current styling and APIs.

## Search and metadata

`application-navigation.ts` generates destinations on the server from the
canonical component, block, illustration and page catalogs, the shared navigation
and foundation links, and brand-asset metadata. No second content index is edited
by hand. Archived content, reference-only primitives, unpublished pages and the
standalone Newsletter category stay excluded according to existing availability.
Documentation is discoverable through component documentation and design-system
foundations; no unimplemented documentation or changelog routes are advertised.

Brand preview/download sections and search use `brand-asset-data.ts`, including
stable anchor IDs. Foundation aliases live with their navigation entries. Other
aliases derive from titles, slugs, registry identifiers and existing tags.

`command-search.ts` normalizes case, punctuation, camel case and accents. Ranking
prioritizes exact names, name prefixes, exact aliases, partial names and aliases,
then categories and descriptions. Multiword searches require every word. Ties
retain catalog order. Search runs locally over the small serialized index; there
are no requests, external services or new dependencies. Normalization runs on each
query rather than maintaining a cache or a second index.

Empty queries show up to six recent destinations, four primary library shortcuts,
theme choices, the sidebar action, Overview, Brand and GitHub. Theme and layout
commands are behavior definitions, separate from the generated content index.
The sidebar action collapses/expands desktop navigation and opens the mobile drawer.

## State, keyboard and accessibility

The installed UI SDK Command owns highlighting, arrow navigation, Enter activation
and scrolling the highlighted option into view. Dialog owns modality, focus
containment, Escape, pointer dismissal and focus restoration. The input receives
initial focus, and each open resets the query. Escape closes even with a query.
Navigation closes the menu, including external pathname changes.

Cmd+K and Ctrl+K toggle the menu. The listener respects already-handled events,
IME composition, key repeats, editable elements, comboboxes and textboxes so editor
shortcuts remain available. While search is focused, the same shortcut can close
the menu. Pointer triggers and keyboard invocation restore their originating
focus when it remains connected.

`command-recents.ts` stores a six-item, deduplicated MRU list under
`navui:recent-navigation:v1`. It records indexed route/hash destinations, including
ordinary navigation and history changes. Stored data is validated and resolved
against the current index before display, excluding retired destinations. Storage
events synchronize tabs; denied storage falls back to memory for the session.
Only navigation destinations are persisted, never queries or action history.

## Verification

`scripts/components/global-command-menu.test.mjs` covers metadata availability and
unique destinations, ranking and aliases, defaults and categories, arrows and
Enter, selection scrolling, Escape with a query, query reset, bounded recents,
storage denial, three theme actions, sidebar/mobile actions, route navigation,
GitHub, editor/IME guards, initial focus and focus restoration. The existing shell
tests continue to cover history navigation, responsive drawer behavior, preserved
content state and standalone preview isolation.

TypeScript, focused lint, formatting, registry synchronization/schema validation
and the production build are checked alongside the focused DOM suites. No browser
is used under the user's code-only instruction. Real viewport/keyboard geometry,
optical light/dark review, screen-reader output and motion appearance remain manual
verification; DOM tests and HTTP checks do not establish those visual results.

The final focused run passes 35 tests across command-menu, shell, discovery,
page/illustration and preview-lifecycle suites. TypeScript, changed-file formatting
and the webpack production build pass. Focused lint has zero errors and five
pre-existing shell/navigation styling warnings. Registry artifacts are synchronized
and all 253 schema items validate. Registry catalog/distribution tests pass 18/19;
the existing Investor fixture expects an avatar instead of its current SVG logo
dependencies. Its assertion is unchanged. Production HTTP checks pass for ten site
routes with the shared search triggers and three standalone previews without them.

Created files: `global-command-menu.tsx`, `command-search.ts`, `command-recents.ts`,
`components/site/brand-asset-data.ts`, this document and
`scripts/components/global-command-menu.test.mjs`. Integration updates are in
`application-shell.tsx`, `application-navigation.ts`, `library-navigation.tsx`,
`app/globals.css`, the Brand page/asset component and the existing shell test.
The shell's initial inline search implementation was removed in favor of this
single owner. No public component API, package pin or registry payload changed
for the command menu.
