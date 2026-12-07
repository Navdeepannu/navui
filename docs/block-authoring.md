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
- Existing blocks: `registry/blocks/base/<category>/<slug>/<slug>.tsx` →
  `components/blocks/base/<category>/<slug>.tsx`.
- Demos: `components/examples`, connected through `registry/component-previews.ts`.
- Existing block import map: `registry/components.ts`.

Preserve public item names and Base source paths. A registry implementation must
never import website data, examples, preview infrastructure, or application state.
Use semantic tokens. Keep generic components framework-independent; explicitly
label any framework-specific item and declare its framework dependency.

Each catalog entry declares title, description, status, category, source files,
consumer targets, npm dependencies, and registry dependencies. Components also
declare usage, props, accessibility notes, demo sources, and source provenance.
Keep demo data outside installable files. Never create a second metadata list for
navigation, docs, installation, or source browsing.

Required primitive helpers are declared files. Shared files must use the same
source and consumer target with `shared: true`; never duplicate helper source.
The public SDK foundation is isolated from the site’s retained Base UI primitives.
The existing Kbd implementation is reused directly. Preserve license notices and
include the original MIT license with migrated components.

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
npx shadcn@latest add @navui/base-blog-section-one
```

Deployment must be verified separately. For local testing, use an absolute
`http://localhost:3000/r/<name>.json` URL. Use `docs/phase-1-migration.md` for the
source inventory, known limitations, and later UI SDK migration candidates.

## Author a block concept or implementation

1. Name the task and choose a collection. Marketing blocks serve visitors to a
   public site. Product blocks serve an application workflow, including authentication.
   Use a category from `registry/categories.ts` and preserve the concept slug.
2. Support shadcn/Base UI and UI SDK on every Base concept. Register the default
   in `blockCatalog`. Use one entry when the implementation is provider-independent.
   When providers differ, register a `-ui-sdk` companion under the same concept,
   preserving the original install name. Keep unpublished work out of discovery.
3. Put the entrypoints and any shared layout, content, or types under the concept's
   source folder. Preserve relative imports. A shared file must have the same source
   and target in each manifest with `shared: true`. Keep consumer targets under
   `components/blocks/<system>/<category>` and third-party UI dependencies in the
   relevant registry or package manifest. Keep provider interaction code in each
   entrypoint. Header One shares its content, responsive shell, and token-based
   classes while composing Base UI and UI SDK dialog parts separately.
4. Use the consumer's `background`, `foreground`, `muted`, `border`, `primary`,
   and `ring` tokens and inherit typography. Use responsive utilities and respect
   reduced motion. Keep preview-only fixtures in the website.
5. Register each runtime entrypoint in `registry/components.ts`. The Blocks
   selectors resolve a published implementation and pass that same entry to
   preview, source, dependency display, and install command generation. Preserve
   the default unqualified preview URL. Build the registry when sources change.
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
