# NavUI: positioning audit and next milestone

Historical strategy: the navigation and milestone sequence below are superseded by
[Creative component system](creative-component-system.md).

Audited December 3, 2026 against the current working tree. This audit includes
existing uncommitted primitive, mobile, and preview-inspector work. Those changes
are preserved; this document does not attribute them to the repositioning pass.

## Direction and scope

NavUI is an independent design engineering project by Navdeep Singh. It demonstrates
an authored visual system, API design, accessible interaction, responsive composition,
motion, documentation, testing, and distribution. Catalog size and component sales
are not the immediate objectives.

This pass implements the initial positioning and discovery architecture. The two
new product blocks and deeper primitive polish are the next development milestone,
not completed deliverables of this pass. Figma-to-code case studies require a real
design source; none is implied by the existing examples.

## Audit findings

| Area               | Current evidence                                                                                                                                                                                                                     | Decision                                                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visual foundation  | `app/globals.css` centralizes neutral light/dark semantics, Geist typography, radius mappings, input boundaries and focus colors. `docs/component-authoring.md` specifies geometry and interaction timing.                           | Preserve. Publish an accessible overview of these decisions rather than inventing new tokens.                                                                         |
| Behavior and APIs  | UI SDK core/react remain pinned to 0.1.0-beta.17. Button, Switch, Select and Tabs use public component subpaths, public prop types and SDK render/state callbacks.                                                                   | Preserve ownership: SDK handles behavior; NavUI handles presentation and composition.                                                                                 |
| Button             | Four visual heights, function-valued className, shape-aware focus, guarded press feedback and reserved coarse-pointer hit areas are implemented. Async examples and tests already exist.                                             | Retain as geometry reference. Validate in real block layouts before changing its API.                                                                                 |
| Switch             | SDK root/thumb, checked, invalid, disabled and read-only states; RTL thumb direction, enlarged hit area and motion-safe transitions.                                                                                                 | Retain. Next milestone checks long-label settings rows, async rollback and non-overlapping touch areas in context.                                                    |
| Select             | Four trigger sizes, constrained popup, Field integration, state callbacks, semantic invalid/focus states and wrapped option text.                                                                                                    | Retain. Validate long selected values, disabled/read-only behavior, keyboard/typeahead and popup placement in the complete form.                                      |
| Tabs               | SDK selection and measured indicator, filled/underline variants, vertical layout, scrolling list, inset focus, reduced-motion guards.                                                                                                | Retain. Stress-test vertical/RTL, long labels, zoom, disabled tabs and indicator positioning in a composed workspace.                                                 |
| Registry           | `registry/catalog.ts` owns metadata; `registry/component-previews.ts` is a runtime import map. Generator and shadcn build produce public JSON. Tests check imports, dependencies, targets and source parity.                         | Preserve pipeline, names, targets, licenses and exact SDK pins. Collection membership is optional catalog metadata, not a second manifest.                            |
| Existing blocks    | 45 published Base marketing/auth/content sections remain in `registry/blocks/base`; Base UI site primitives coexist with SDK registry primitives.                                                                                    | Preserve all files and contracts. Existing Base means compatibility lineage, not the primitive implementation promised for future blocks.                             |
| Report Settings    | `components/examples/field-form.tsx` is a compact Field example using Input, Select, Checkbox, Switch and Button. It validates native constraints and reports an immediate local success.                                            | Strong block seed, not a complete persistence workflow. Promote with explicit draft/saved state, conditional validation, pending, failure/retry and discard behavior. |
| Other block seeds  | `components/examples/tabs-settings.tsx`, `switch-settings.tsx`, `popover-settings.tsx`, and `/playground/project-settings` demonstrate useful compositions.                                                                          | Reuse patterns for notification preferences, integration settings and application settings; do not simply reclassify demos as finished blocks.                        |
| Experiments        | Animated Numbers, Contribution Graph, Keyboard Shortcut, Magnetic Button, Proximity Nav, Rail Nav and Expandable Card have working sources and documentation. Segment Spotlight source/demo/tests remained after catalog retirement. | Give them an Experiments discovery area. Restore Spotlight through the same catalog/preview/distribution path. Keep existing component URLs and item names.           |
| Kit infrastructure | `config/design-systems.ts` exposes only `base`. `next.config.ts` redirects old Iris/Pro block and preview paths to Base. Historical removal is documented in `docs/phase-1-migration.md`.                                            | Preserve redirects and the useful designSystem key. Do not resurrect empty kits, selectors or access gates.                                                           |
| Positioning        | Homepage and metadata emphasized a growing general component collection. Desktop/mobile navigation exposed only Components and Blocks.                                                                                               | Introduce Design System and Experiments, concise engineering-focused copy and matching contributor guidance.                                                          |

These primitive observations are source-level findings supported by the existing
test suite; they are not a claim that every combination has been visually audited.
There is no concrete architectural reason here to rebuild or remove a primitive.

## Implemented architecture

- `/design-system` documents actual token roles, typography, spacing, geometry,
  motion and accessibility, reusing the existing Button size example.
- `/components` discovers primitives; `/experiments` discovers creative work.
  Shared sidebar navigation keeps both collections reachable on existing detail pages.
- `collection: "experiments"` lives on canonical component entries. It changes
  discovery only. Details remain at `/components/<slug>`, previews at
  `/preview/components/<slug>`, and installs at `/r/<name>.json`.
- Segment Spotlight is republished from its retained source, with composition,
  keyboard/reduced-motion notes and declared dependencies. It remains an experiment
  with composition-specific canvas positioning, not a general layout primitive.
- The logo, neutral foundation, 45 existing blocks, source explorer, agent preview
  boundary, installer and package pins stay in place. No new dependency or backend.

## Prioritized next milestone

1. **Validate and polish Button, Switch, Select and Tabs in composition.** Use the
   current API and size contracts. Check keyboard, focus, async and disabled states,
   360/768/1024/1440px, both themes, reduced motion, long content, RTL and zoom.
   Change a primitive only when evidence identifies a shared issue.
2. **Promote Report Settings into a complete product block.** Separate reusable
   form UI from realistic demo data and the save adapter. Define typed values and
   an async save callback. Track saved versus draft values; prevent duplicate saves;
   discard to the last saved state. Require a valid email only when delivery is on.
   Show pending, validation, recoverable save failure, retry and success. Preserve
   drafts on failure. Demonstrate a local adapter explicitly; claim no email delivery
   or backend persistence. Add a canonical block item and portable declared files.
3. **Build Agent Action Review.** Present the proposed action, scope, rationale,
   changed resources and consequences before approval. Include approve/reject,
   confirmation for consequential actions, pending, failure/retry and completed
   review states. Keep execution behind typed callbacks; the demo reviews a local
   fixture without calling a model or executing external actions. Use restrained
   motion to connect review states, with static reduced-motion feedback.
4. **Codify the block standard using those two implementations.** Keep callbacks,
   fixtures and reusable UI separate; use the existing registry pipeline and native
   composition. Document the problem, primary preview, key design decisions,
   keyboard behavior, responsiveness, usage and installation. Test draft preservation,
   cancellation, validation and state transitions; verify a clean consumer. Extract
   shared code only when both blocks demonstrate a stable need.
5. **Add shadcn/Base UI implementations after design validation.** Preserve the
   task, content hierarchy and visual intent, but compose each ecosystem natively.
   Use explicit item names/dependencies when a second implementation actually exists.
   Avoid universal adapters and simultaneous implementation of every block.

## Longer-term roadmap

- Develop independent shareable experiment case studies and portfolio embedding
  examples; document container assumptions and asset requirements.
- Add Figma-to-code evidence around real source designs and implementation decisions.
- Expand the free block collection by product problem, not by a component checklist.
- Explore a premium authored system only after cohesive art direction, typography,
  geometry and representative blocks are demonstrated. Reassess kit metadata at
  that point. No pricing, payment, authentication or commercial restrictions now.

## Verification and limits

- `pnpm run registry:build`: exit 0; generated payloads through the canonical pipeline.
- `pnpm run check`: exit 1 on the first run due to an unchanged Collapsible
  completion callback timing assertion. Lint passed with 729 warnings and no errors;
  TypeScript passed. No unrelated test implementation was edited.
- `pnpm run test:components`: exit 0 on the full rerun, 106/106 passing.
  The isolated disclosure suite also passed 14/14 (exit 0).
- `pnpm run registry:test`: exit 0, 9/9 passing, including collection/contract coverage.
- `pnpm run registry:check`: exit 0; 72 items validated (45 retained blocks,
  19 primitives, 8 experiments).
- Fresh consumer: exit 0 using `NAVUI_REGISTRY_URL=http://localhost:3001/r/{name}.json`
  and a temporary extension of the existing verification script at
  `/tmp/navui-reposition-consumer.mjs`. Segment Spotlight installed independently
  through the shadcn CLI and its public composition typechecked. Baseline and
  installed builds passed, including the Spotlight route, all 19 SDK primitives,
  and the existing production HTTP-render checks. The repository verification
  script was not changed by this pass.
- Browser: inspected the homepage, Design System, component discovery, experiment
  discovery and Spotlight detail/preview. Representative checks used 360, 768,
  1024 and 1440px widths across those surfaces and both themes; measured page
  widths showed no horizontal overflow in the inspected states. Verified four-area
  mobile navigation, Escape/focus return, search results/empty state, and Spotlight
  arrow-key focus/pressed feedback. Inspected console logs contained no warnings
  or errors. This was representative coverage, not every page/state/theme combination.
- Reduced-motion guards were inspected in source and exercised by existing tests;
  no browser-level reduced-motion emulation or full assistive-technology audit was run.
- `git diff --check`: exit 0.

The initial default production build failed to fetch Google Fonts in the sandbox.
A network-enabled retry hit a Turbopack build-worker port permission error. The
supported fallback, `pnpm run build --webpack`, passed (exit 0), generating all
209 pages. The default Turbopack production build remains environment-blocked.
Production hosting and live
installation endpoints require separate deployment verification. Nothing was committed,
pushed or deployed.
