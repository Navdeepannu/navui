# Illustration discovery and source workspace

`/illustrations` is a category overview. Category IDs and representative previews
live in `registry/illustration-categories.ts`; membership and publication status
come from the existing illustration catalog. Category links resolve through the
existing `/illustrations/[slug]` route. All published illustration documentation
and preview URLs remain available. Existing overview hash targets are retained.

Each category has its own responsive bento gallery. Artwork remains in the
registry; gallery layout, hover actions and workspace infrastructure stay in website
components. The existing lazy preview lifecycle is reused. Card actions are
visible on touch devices, and reveal on hover or keyboard focus on fine pointers.
They open the source pane, copy the preferred package manager's CLI command,
or copy an AI prompt with installation, usage and the full consumer source closure.

Every category shares a non-modal desktop workspace: a scrollable gallery on the
left and one source pane on the right. The application sidebar remains untouched
and usable. The existing UI SDK resizable controller opens the pane at 38% of the
workspace and handles pointer/keyboard resizing. Resizing does not rerender the
whole gallery on each drag frame. The last committed split is retained for the
next open. Scoped 225ms layout transitions are disabled during dragging and for
reduced motion. The named grid container follows the gallery pane's width, keeping
two columns above 36rem and one below it; existing wide-card arrangements return
when the gallery itself reaches 70rem.

The heading lives inside the gallery's stable scroll container. Opening, closing
and selecting source never moves the card tree into another wrapper or rewrites
its scroll position. Selected cards expose an expanded action and a subtle ring.
Desktop has no backdrop, inert gallery or focus trap; site navigation and command
search stay available. Escape and the close button dismiss source, restoring focus
when it was inside the pane or splitter without scrolling to the opener.

Below 1024px the source uses the existing UI SDK dialog behavior in a full-screen
presentation, with a title, description, modal focus management and focus return.
The gallery stays mounted behind it. Both presentations use the same compact
`IllustrationSourcePanel`, including installation, dependencies, file selection,
copy/prompt actions and highlighted, numbered source. The header stays outside the
scrolling areas. Installation is bounded and scrollable, and source consumes the
remaining height with independent vertical and horizontal scrolling. Workspace
height is measured against the existing application viewport, not a fixed desktop
height; resize observers and listeners clean up on unmount. No global CSS or new
dependencies are introduced. The obsolete Vaul source drawer is removed.

The installation section reuses CommandBlock and the shared package-manager
preference. The source section supports every resolved file, including transitive
illustration dependencies. Individual file copying preserves the full file text.

`/illustrations/[slug]/source?format=json` loads the source only after a code or
prompt request. It uses `resolveIllustrationDistribution` and `readBlockSources`,
so file targets and import rewrites match registry installs. Without `format=json`
it returns a Markdown prompt/source bundle. Requests accept published catalog
slugs only, and return 404 for categories and unknown illustrations. Workspace
requests are deduplicated, cached per illustration and aborted on workspace unmount.
Late responses update only their own cache entry, never the selected illustration.
Loading, retry and clipboard failure states remain visible and announced.

Next.js file tracing includes all resolved illustration files for documentation
and source routes, including supporting files that ordinary static import tracing
cannot see through the filesystem-based distribution resolver.

## Verification

Automated coverage includes category membership and navigation, preservation of
individual URLs, exact source/CLI responses, transitive files, copy actions,
lazy loading, desktop pane reuse, scroll/node preservation, keyboard resizing,
mobile modal labeling and focus return, request races/cancellation, retry states
and file selection.
TypeScript, lint and formatting are checked separately.

No browser inspection was performed for this change, at the user's request.
Manual testing should cover the category/card composition in both themes at mobile,
tablet and desktop widths; hover/focus/touch action visibility; splitter dragging;
keyboard/Escape focus return; code scrolling and text selection; native file
selection; clipboard permissions; and reduced-motion appearance.

## Illustration art direction

Default artwork is monochrome and inherits semantic foreground tokens. Do not
apply a gallery-wide chart accent. Keep green for meaningful healthy/completed
states (availability, successful releases and completed workflow nodes); warning
and error colors continue to communicate their corresponding states. Consumers
can still supply each data illustration's accent when their context calls for it.

Layer Stack and Contour Stack are original rounded isometric compositions authored
with the installed Hairline skill. Their figure sources are in
`scripts/illustrations/figures/`. `node scripts/illustrations/project-hairline.mjs`
uses the skill's unchanged kernel to project the solids into the two React files;
then format those files. Consumers receive one self-contained TSX file per figure
and the existing Motion dependency. The skill, its bench, its engine and authoring
scripts are never registry dependencies. No runtime package or iframe is added.

Both figures reserve a 5:4 aspect ratio, draw their rest pose during server
rendering, and use opaque semantic-background plates in back-to-front order.
Set `--illustration-surface` to the surrounding surface when it is not background.
Pointer hit testing uses the stationary rest bounds; springs drive translation
only, with no React updates per animation frame. Native buttons let keyboard and
touch users hold/release the open view. Keyboard activation is immediate;
reduced motion removes pointer movement and uses immediate activation. Springs
settle on exit from the viewport, and observers disconnect on unmount. There is no
autoplay. Existing abstract studies also remain still at rest: Focus aligns its
rings, Fast shifts its strokes once, and Flexible uses transforms rather than
animating layout positions.

To inspect a standalone authoring figure without the site, run Hairline's
`build.mjs` against its figure source, followed by `validate.mjs` against the
resulting HTML. The generated bench is an authoring artifact, not installed code.

## AI and analytics illustrations

The AI category contains six original, independent SVG compositions: Context
Window, Semantic Search, Model Routing, Document Processing, Token Stream and
Agent Handoff. These are standalone illustrations rather than complete bento
blocks. Each has one primary TSX file with Motion and Lucide icons, uses a compact
320 × 216 viewBox, and stays still
at rest, and supports pointer hover plus a native pressed button state for touch
and keyboard. Motion is bounded to one transition per interaction; no autoplay,
perpetual animation, external logo package or website shell is required. They can
be placed together in a consumer's grid. Set `--illustration-surface` to match a
surface other than background.

Comparison Bars is removed from the catalog, source, preview and generated
registry. No block depended on it. Latency Visualization remains because a
published bento block consumes it; its refined trace uses stems, endpoint markers
and guide lines to make samples and limit crossings legible without color.

Analytics Graph retains the `growth-sparkline` URL, registry name, export and
existing props. Horizontal-tangent cubic segments keep the curve within each
sample interval. A Motion spring drives the vertical inspection line and its
on-curve marker; it does not invent or alter measurements. The native inspection
range provides keyboard/screen-reader access without shifting the layout.
Keyboard and reduced-motion updates are immediate. Invalid, empty, constant and
extreme finite measurements are handled. The initial graph renders on the server.

### Compact AI product illustrations

The six AI illustrations retain their component exports and `className` / `label`
props. Each is an independent composition with no external card shell, root
background or minimum dimensions. The default width is bounded to 360px; the SVG
scales with its container. Suggested embedding widths are 280–360px. Smaller
containers retain the full composition while reducing the illustration's type.
Gallery-only padding is separate and is reduced specifically for the AI category.

Source types and selected context use blue; embeddings and model profiles use
violet; pending/scanning states use amber; completed tool/validation states use
emerald. The palette is scoped to each illustration and uses `light-dark()` with
an explicit theme-aware color scheme. General surfaces, body text, muted text and
borders still use the existing semantic foundation. There is no global CSS change.
`--illustration-surface` customizes the internal panel surface.

Context includes three named sources, selected content and an illustrative token
budget. Search shows a query, embeddings, ranked documents and explicitly
illustrative relevance scores. Routing shows model profiles and a task policy.
Extraction maps an example invoice into named fields. Generation shows a grounded
response and citation. Agent handoff shows meaningful tool calls and execution
states. These are product explanations, not live provider requests or measured
performance claims. Accessible descriptions identify the examples and interaction.

Routing and Token Stream reuse `components/ui/svgs/openai.tsx` via the existing
registry resolver. That SVG installs as a declared shared dependency. There are
no Anthropic or Gemini SVGs in the repository; those provider names are paired
with generic CPU/sparkle icons, not recreated trademarks. No provider asset is
fetched at runtime.

Motion makes one bounded transition on hover or activation, with short narrative
staggers where they explain fragments, results or tool execution. There are no
timers, autoplay loops or indefinitely animated elements. Keyboard activation and
reduced-motion transitions are immediate. The native pressed state can hold the
illustrated pose for touch and keyboard users.

Source/DOM checks cover 240, 280, 320 and 360px embedding wrappers, semantic content,
accessible descriptions, independent activation and unchanged consumer APIs.
Offline SVG renders were reviewed in both themes at 240, 280 and 360px, including
narrow and standard card sizes. This is not browser layout or motion verification;
the browser was not inspected. Actual gallery CSS and animation feel remain for
manual review.
