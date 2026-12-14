# NavUI contributor guide

NavUI has one neutral foundation with light/dark modes. UI SDK owns new standard interactive behavior. See `component-authoring.md` for
the canonical Button, Tabs and Dialog pattern. Unique custom components are retained
on their merits; redundant public controls are consolidated. Compose practical blocks from the existing styled components around a recognizable
product task. No separate CLI or model connection belongs in registry items.
See `creative-component-system.md` for the current collection direction. Blocks
are a separate long-term strategy; preserve the existing 45 blocks and infrastructure.
Do not build new blocks or premium systems as part of a component discovery cleanup.

## Source and catalog

`registry/catalog.ts` is the canonical metadata and install manifest for both
collections. Use the existing registry pipeline; do not add a parallel generator.

- Components: `registry/components/<slug>.tsx` → `components/navui/<slug>.tsx`.
- Block sources stay under `registry/blocks/<system>/<category>/<logical-id>/<logical-id>.tsx`.
  Shadcn installs the primary file through `@components/blocks/<logical-id>.tsx`.
  With default aliases this resolves to `components/blocks/<logical-id>.tsx`.
  A UI SDK companion adds `-ui-sdk` to its install filename and registry ID.
  A future non-Base system also prefixes its install filename with the system ID.
- Demos: `components/examples`, connected through `registry/component-previews.ts`.
- Existing block import map: `registry/components.ts`.

Keep canonical source paths stable and retain public install aliases during a migration. A registry implementation must
never import website data, examples, preview infrastructure, or application state.
Use semantic tokens. Keep generic components framework-independent; explicitly
label any framework-specific item and declare its framework dependency.

The block catalog owns source, status, collection, implementation, and series.
`registry/block-series.ts` defines category prefixes and spelled-out series.
`registry/block-distribution.ts` follows imports, resolves consumer aliases,
rewrites relative paths, and produces the same file contents for the CLI,
Markdown bundle, and code explorer. Package imports become npm dependencies.
React is supplied by the host, and blocks importing `next/*` require Next.js.

Base UI blocks use the actual `components/ui` files through unlisted
`@navui/block-ui-*` items at `@ui/<file>`. UI SDK blocks use their own
shared recipes at `@components/blocks/sdk/<file>`. These paths isolate
incompatible primitives and let shadcn apply the consumer's aliases and normal
overwrite prompts. Keep local helpers reachable by import. Declare standalone
text assets such as CSS or SVG as registry files with explicit alias targets,
and identify the required CSS import in the block. Use shared source for files
used by both providers and preserve existing license notices.

Use the normal shadcn/Tailwind v4 semantic theme, including chart colors and
the radius scale. The current logo and glow custom properties are local to their
components. Existing remote artwork is example media. Replace it with assets
you control in production. For Next.js `Image` with remote artwork, configure
the corresponding `images.remotePatterns` or provide a local replacement.
Use the viewer's **Copy selected file** for a single file and **Copy block
bundle** for the Markdown package with install commands and all required files.

## Verify

```bash
pnpm run registry:build
pnpm run check
pnpm run build
```

Inspect `/components/<slug>` and `/preview/components/<slug>` in light/dark mode,
on narrow and desktop screens, with keyboard and reduced-motion settings.
Check examples, source selection/copy, installation controls, and console errors.
For blocks, inspect `/blocks/base/<category>` and `/preview/base/<slug>`.
Smoke-test installation in a disposable configured shadcn consumer. Compile the
installed files without imports from the NavUI website. Never edit `registry.json`
or `public/r/*.json` by hand; `registry:build` regenerates and prunes stale items.

## Scoped registry regeneration

For a focused removal or rebuild, pass registry item names to the existing build
script, including any compatibility aliases:

```bash
pnpm run registry:build --only=item-name,legacy-item-name
```

The generator rebuilds or prunes those payloads and their entries in both indexes.
All other payloads and index entries stay unchanged, including existing local
registry drift. Existing indexes are required. Use the same `--only` argument
with `node --experimental-strip-types scripts/registry/generate.mjs --check` to
check that scope; `registry:check` still checks the complete registry.

## Embedded block previews

The preview shell reserves a responsive estimate from
`registry/block-preview-estimates.ts`. Use a catalog `previewEstimate` override
for a block whose initial height differs materially from its category. Supply
the expected outer height in pixels for the relevant mobile, tablet or desktop
width. Provider variants inherit the shared block's override.

One IntersectionObserver mounts each iframe near the viewport. Keep mounted
previews when scrolling or viewing Code. A valid report reveals the iframe
with a short opacity transition, and the reported content height takes over
from the estimate. Measurements are tracked by preview instance and actual
width. A bounded in-memory cache preserves a useful reservation during reset
and return visits. The loading shell offers a retry if measurement fails.

Measure the in-flow preview content wrapper. Reserve space for images and
illustrations with dimensions or an aspect ratio so assets can load later.
For a new viewport-relative height utility, add an embed-only rule in
`app/preview/infrastructure.css` using `--embedded-block-viewport` so the iframe's height
cannot feed back into its content height. Headers Three and Four use a
preview-only desktop area for dropdowns. Embedded fixed headers participate in
measurement, and expanding a header menu can increase its reported height.
Standalone previews and the installed
block sources keep their own viewport styles.

## Consumer configuration

```json
{
  "registries": {
    "@navui": "https://navui.dev/r/{name}.json"
  }
}
```

```bash
npx shadcn@latest add @navui/tabs
npx shadcn@latest add @navui/base-blog-one
```

Deployment must be verified separately. For local testing, configure
`@navui` as `http://localhost:3000/r/{name}.json` in the consumer. Blocks
with shared sources need that namespace configured even when the primary
item is installed using its direct URL. Use `docs/phase-1-migration.md` for the
source inventory, known limitations, and later UI SDK migration candidates.

## Author a block concept or implementation

1. Name the task and choose a collection. Marketing blocks serve visitors to a
   public site. Product blocks serve an application workflow, including authentication.
   Use a category from `registry/categories.ts`, choose an unused series explicitly, and use the logical ID for both the folder and entry file.
2. Support shadcn/Base UI and UI SDK on every Base concept. Register the default
   in `blockCatalog`. Use one entry when the implementation is provider-independent.
   When providers differ, register a `-ui-sdk` companion under the same concept,
   preserving the original install name. Keep unpublished work out of discovery.
3. Put the entrypoints and any shared layout, content, or types under the concept's
   source folder. Name the UI SDK entrypoint `<logical-id>-ui-sdk.tsx` and use
   `<logical-id>-<purpose>` for block-specific helpers. Preserve relative imports and use `shared: true` for supporting
   files used across families. The resolver places related files in
   `@components/blocks/<logical-id>/` when a block has multiple files. Give the
   primary component a named default export. The distribution also exports it
   by its canonical name, such as `InvestorOne`. Keep provider interaction code
   in each entrypoint.
4. Use the consumer's `background`, `foreground`, `muted`, `border`, `primary`,
   and `ring` tokens and inherit typography. Use responsive utilities and respect
   reduced motion. Keep preview-only fixtures in the website.
5. Register each runtime entrypoint in `registry/components.ts`. The Blocks
   selectors resolve the implementation once for preview, bundle, and install
   commands. Both the canonical and the legacy slugs resolve the same published
   preview. Build the registry any time a block or primitive changes.
6. Serve the generated `public/r` locally and test each family in a separate shadcn
   project using the intended Base UI preset where applicable. The full Base
   check runs from the repository root against a local server on port 3000.

   ```bash
   node --experimental-strip-types scripts/consumer/verify-base-blocks.mjs shadcn
   node --experimental-strip-types scripts/consumer/verify-base-blocks.mjs ui-sdk
   ```

   Set `NAVUI_REGISTRY_URL` to use a different registry URL template.
   Confirm packages and install targets, typecheck and build, then verify desktop
   links, mobile launch/close, Escape, focus return, theme and reduced motion.

### Series and compatibility

Start a new category at `-one`, even when its first block shares a visual
direction with another series. Keep assigned serials stable when adding blocks.
Choose later slots by visual fit and document the rationale. The
current series remain incomplete:

| Series     | Current direction and gaps                                                                                                                                                                                                 |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One        | A broad editorial baseline. Includes the first feature, announcement, bento, integration, pricing, testimonial, and investor sections. Header One is available in both implementations. Hero Section One remains archived. |
| Two        | Later design variants in categories with multiple blocks. Matching pricing and testimonial sections are pending.                                                                                                           |
| Three–five | Existing variants keep their original serials. The category coverage and visual language vary and require a composition review before use as complete pages.                                                               |
| Six        | Additional content and toolchain layouts. Header, hero, and conversion sections are pending.                                                                                                                               |

Old preview and Markdown URLs remain valid for published blocks. The former
`-two` ID of a first block is unlisted and retains its previous install filename. Where the
canonical registry identifier differs, the unlisted legacy item keeps its
original target paths. A name already used by the canonical item, such as
`base-header-two`, keeps the same command and now installs to the flat path.
Update older import paths manually when migrating those blocks. The CLI
prompts on conflicts; it cannot move or remove an earlier installed copy.

The five relocated Base Content blocks use Series Three because the destination
Series Two names are reserved by compatibility payloads. Content Section Six
keeps its published number. The previous Content install commands keep their
flat entrypoints and supporting file paths.

### Share provider-independent marketing blocks

Hero One's retained source is a historical example of a themed composition built
from native markup and links; the block is archived and has no public preview.
Mark a published provider-independent block `independent` so both family filters resolve the
same item. Keep that metadata internal. Expose copy, action destinations, and
replaceable product proof as props. A default in-page action must have a real
destination. Use a separate Header block when the page needs navigation.

Verify new layouts at narrow and wide widths before introducing effects. Set a
readable text measure, align copy and preview to the existing content grid, and
reserve space for real content. Keep optional visuals and claims configurable.
Use the existing consumer harness with `hero-section-one` to check the portable
installation.

### Illustrations

Place independently usable graphics in `registry/illustrations`, one public
entry per file. Register the title, category, usage, and dependencies in
`registry/illustration-catalog.ts`, and supply an example in the shared
illustration preview renderer. Published items install to
`@components/illustrations/<slug>.tsx` and appear in the Illustrations gallery.

Import an illustration from `@/registry/illustrations/<slug>` in an authored
block. The registry resolves the import to its published item and rewrites it
to the consumer's illustration path. The code explorer includes the transitive
source files. For example, Stats Three and Bento Grid One share Globe, which
in turn uses the Dotted World Map land data. Keep compatibility-only copies in
legacy payloads when an older command needs its original supporting path.

Use semantic theme tokens and small APIs. Add a text label or native text
alternative for real data and identify example values as illustrative. Treat
a chart as decorative when adjacent copy already conveys its meaning. Keep
static output deterministic, use React IDs for SVG definitions, and respect
reduced motion. Only run continuous animations while visible. Globe uses a
static SVG with an optional Canvas 2D animation, so it works without WebGL
or runtime map requests.

The world geometry uses public-domain Natural Earth 1:110m land from v5.1.2,
sampled at the centers of a four-degree geographic grid. The coarse grid
represents world-scale geography; small islands and borders are outside its
resolution. See the [land dataset](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/)
and [terms of use](https://www.naturalearthdata.com/about/terms-of-use/).
Dotted Map and COBE were evaluated as MIT-licensed references. No code or assets
from them, Magic UI, Aceternity, Tremor, or GlobeStudio are bundled.
