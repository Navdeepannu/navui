# NavUI

NavUI is an independent design engineering project by Navdeep Singh.

A curated collection of original, thoughtfully designed React components.
Distinctive interactions, refined microinteractions, purposeful motion, typography
and geometry demonstrate design and frontend engineering.

UI SDK provides accessible behavior and state management. NavUI authors the
semantic tokens, typography, geometry, variants, interaction feedback, motion,
and composition. The neutral light/dark foundation remains the starting point.

- **Components:** original reusable interactions, with primitives as supporting references.
- **Blocks:** practical composed interfaces and reusable sections.

Distribution uses the **shadcn CLI and NavUI registry**. There is no separate NavUI
CLI or backend. Documentation preview inspection stays local to the website.

See the [creative component direction and architecture](docs/creative-component-system.md).

## Develop and preview

```bash
pnpm install
pnpm dev
```

- `/design-system`: visual and interaction foundation.
- `/components`: live interactive gallery, search, and a collapsed Primitives reference group.
- `/components#custom-components`: retained anchor for the original collection.
- `/experiments`: compatibility redirect into Components.
- `/components/tabs`: preview, source, install, usage, props, and notes.
- `/preview/components/tabs`: isolated interactive preview.
- `/blocks` or `/blocks/base`: 45 concepts with collection and implementation filters.
- `/blocks/pro`: planned paid design system with no published blocks.
- `/playground/project-settings`: existing local UI SDK form.

Base source paths and public `base-*` item names remain stable. Header One
has shadcn/Base UI and UI SDK variants with separate install items. See the
[block authoring guide](docs/block-authoring.md) and [release roadmap](docs/roadmap.md).

## Install in a consumer

NavUI uses a shadcn-compatible registry. Configure the namespace in the
consumer’s `components.json`:

```json
{
  "registries": {
    "@navui": "https://navui.dev/r/{name}.json"
  }
}
```

```bash
npx shadcn@latest add @navui/tabs
```

Production URLs are intended deployment endpoints, not a claim that this local
migration is deployed. With NavUI running locally, test installation using:

```bash
npx shadcn@latest add http://localhost:3000/r/tabs.json
```

Consumers need React 19, Tailwind CSS 4, and a configured shadcn project with
semantic theme tokens. Proximity Nav uses native links; pass activeHref from your application router.
Each item declares its npm dependencies and required supporting files. Demos and
website code are excluded; migrated items include the original MIT notice.

## Registry workflow

`registry/catalog.ts` is the single canonical metadata source for components and
blocks. Runtime import maps only connect those entries to implementations/demos.
Original-component membership uses the optional `collection: "custom"` field in that
same catalog; it does not change install names or file targets. `builtWith` slugs
connect actual dependencies to published components in both directions. Archived
components retain unlisted installation payloads, while direct-URL behavior
references stay outside prominent discovery. See the architecture guide for policy.
Navigation, documentation, preview routing, source views, and distribution derive
from that catalog. Do not hand-edit generated JSON.

```bash
pnpm run registry:build
pnpm run check
pnpm run build
```

The existing pipeline produces `registry.json` and `public/r/*.json`; checks cover
inventory, collisions, declared files/dependencies, portable imports, and output
consistency. See [contributor guidance](docs/block-authoring.md) and the
[Phase 1 migration inventory](docs/phase-1-migration.md).

## Component foundation

Canonical `button`, `tabs`, and `dialog` entries use UI SDK 0.1.0-beta.17. Rebuilt
compositions depend on those exact NavUI components through the registry, not on
similarly named generic shadcn controls. `animated-tabs` is consolidated into `tabs`;
its documentation/preview URLs redirect, and its old registry payload is retired.

See [authoring guidance](docs/component-authoring.md) for visual rules and SDK
composition, and [component decisions and breaking changes](docs/component-migration.md).

## Styled forms

Field, Input, Select, Checkbox and Switch share the SDK foundation. Try them together
at `/playground/project-settings`, or browse `/components/field`, `/components/input`,
`/components/select`, `/components/checkbox` and `/components/switch`. Each includes
minimal and practical state examples. Package Manager Command and component search
reuse the canonical controls.

Run `pnpm run consumer:verify` under the same Node 22.17 runtime as NavUI, with the
local registry server running. It compares baseline and installed builds in a fresh
consumer and verifies production HTTP rendering. See [form collection guidance and
consumer diagnosis](docs/form-components.md); the earlier consumer failure was a
Node runtime mismatch, reproduced before NavUI imports.
