# Illustration discovery and source drawer

`/illustrations` is a category overview. Category IDs and representative previews
live in `registry/illustration-categories.ts`; membership and publication status
come from the existing illustration catalog. Category links resolve through the
existing `/illustrations/[slug]` route. All published illustration documentation
and preview URLs remain available. Existing overview hash targets are retained.

Each category has its own responsive bento gallery. Artwork remains in the
registry; gallery layout, hover actions and drawer infrastructure stay in website
components. The existing lazy preview lifecycle is reused. Card actions are
visible on touch devices, and reveal on hover or keyboard focus on fine pointers.
They open the source drawer, copy the preferred package manager's CLI command,
or copy an AI prompt with installation, usage and the full consumer source closure.

The bottom drawer uses the already-installed Vaul 1.1.2. It occupies 50dvh and
never expands to full height. Its handle owns dragging, leaving source scrolling
and text selection independent. It uses modal focus management, an accessible
title/description and a labeled close button. Cmd/Ctrl+K stays inside the source
modal so the global command palette cannot compete for focus. Reduced-motion preferences suppress
the drawer's entrance/exit animation. Desktop separates installation and source
into two panes; small screens stack them inside the same bounded scroll area.

The installation section reuses CommandBlock and the shared package-manager
preference. The source section supports every resolved file, including transitive
illustration dependencies. Individual file copying preserves the full file text.

`/illustrations/[slug]/source?format=json` loads the source only after a code or
prompt request. It uses `resolveIllustrationDistribution` and `readBlockSources`,
so file targets and import rewrites match registry installs. Without `format=json`
it returns a Markdown prompt/source bundle. Requests accept published catalog
slugs only, and return 404 for categories and unknown illustrations. Per-card
requests are deduplicated, reused after success and aborted when the card unmounts.
Loading, retry and clipboard failure states remain visible and announced.

Next.js file tracing includes all resolved illustration files for documentation
and source routes, including supporting files that ordinary static import tracing
cannot see through the filesystem-based distribution resolver.

## Verification

Automated coverage includes category membership and navigation, preservation of
individual URLs, exact source/CLI responses, transitive files, copy actions,
lazy loading, drawer labeling and focus return, retry states and file selection.
TypeScript, lint and formatting are checked separately.

No browser inspection was performed for this change, at the user's request.
Manual testing should cover the category/card composition in both themes at mobile,
tablet and desktop widths; hover/focus/touch action visibility; Vaul drag dismissal;
keyboard/Escape focus return; code scrolling and text selection; native file
selection; clipboard permissions; and reduced-motion appearance.
