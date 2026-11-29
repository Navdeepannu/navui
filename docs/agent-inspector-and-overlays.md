# Live Agent View and overlay primitives

This batch adds Popover, Tooltip and Menu on the pinned UI SDK 0.1.0-beta.17,
and replaces the initial read-only Agent View with an interactive documentation
inspector. Textarea, Radio Group and Combobox remain the existing implementations.
The canonical registry now contains 21 components and all 45 existing Base blocks.

## Inspector architecture

Components is the default mode. Compact rows present the SDK's accessible label,
component type, ref, actual state, advertised actions and available choices.
Properties that change receive a short semantic highlight; its transition is
motion-safe. JSON shows the original snapshot in one stable code surface, using
the existing syntax color themes and a Copy JSON action in the mode toolbar.
Capabilities are separate transport metadata
and are never injected into that JSON.

Agent View is a separate full-width disclosure 12px below the preview, collapsed
by default. The entire header is an SDK Collapsible trigger with an inspection
icon, live count, status and chevron. Components uses a semantic three-column
table with 45% / 30% / 25% proportions on wide containers; narrow containers
stack each row into labelled groups. Expanded metadata and editors use a companion
row spanning all three columns, with choices collapsed by default. State keys are
plain monospace; technical identifiers and literal values retain InlineCode. The
table header uses `bg-muted/40`. Components without state say “No exposed state”.
The inspector scrolls internally. Opening it,
closing it or selecting Code preserves the iframe and its local state. Explicit
Reload recreates the preview. The existing viewport controls remain available.

Each preview document reuses one SDK agent. A connection subscribes with the SDK's
documented `subscribe()` API. A debounced MutationObserver plus input, change and
reset listeners covers mounted components, SDK pending attributes and controlled
values accepted after callbacks settle. Identical snapshots are deduplicated;
there is no animation-frame polling. The demo root filters SDK entries through
the public `elementOf()` API, excluding the preview shell and inspector. SDK
popups render in place in the browser's top layer, retaining demo containment.

The versioned cross-frame protocol validates origin, exact Window source, payload
shape, preview identity and a fresh connection nonce. Environment IDs and snapshot
sequence numbers reject stale updates. Reconnect, reload, route replacement,
switching to Code and unmount clean up the subscription, observer, listeners,
timers and pending operations. Collapsing the panel keeps its connection and
contents mounted, so the count stays live and drafts survive reopening. Pending
SDK waits are aborted on detach; detached iframe windows are not messaged.

The shared documentation-only `InlineCode` component styles technical tokens in
the inspector and API tables. Geist labels and descriptions retain their normal
weights; Geist Mono is reserved for actual code, types, identifiers and state.
Technical tokens and inspector supporting text use 13px/20px; titles and component
names use 14px/20px medium. API descriptions use 14px/22px. These styles do not
change registry components or globally restyle code blocks. JSON overrides the
shared code viewer's font size only within its own scoped class.

## Demonstration action boundary

Execution is a small typed allowlist, intersected with the current snapshot's
advertised actions and rechecked by the SDK agent's `allow` callback:

- Input and Textarea: set value and clear.
- Checkbox and Switch: set checked.
- Select and Combobox: choose, clear, open and close.
- Dialog and Popover: open and close when advertised.
- Button: press only buttons explicitly marked `data-navui-agent-press="safe"`.

Links, submission/reset buttons, unrelated components, disabled, read-only,
pending, hidden, secret and confirmation-required controls cannot execute.
Password and sensitive autocomplete fields are also excluded even when empty.
SDK redaction and cancellation remain authoritative. Unsupported actions stay
readable. Choice editors use SDK `query()` within the selected component, with
search and pagination for larger collections. Inspector drafts supply arguments;
they do not replace the demonstration's state.

The inspector and bridge belong only to documentation. Registry payloads contain
neither. No model connection, key, backend, chat or WebMCP registration is added.

## Overlay contracts

Popover, Tooltip and Menu use public SDK subpaths and preserve SDK roots, generic
payloads, refs, render/state callbacks, cancellation and controllers. SDK owns
positioning, presence, keyboard behavior, focus return and selection. NavUI adds
neutral semantic styling and CSS transitions, with no new runtime dependency or
NavUI-only configuration props.

| Component | Primary preview and additional examples                                       | Motion                                                                        |
| --------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Popover   | Display preferences; small rename form with save/cancel; named icon trigger   | Origin-aware scale and opacity, 150ms                                         |
| Tooltip   | Toolbar actions; working save shortcut; focusable disabled-action explanation | Directional movement and opacity, 120ms; instant transitions follow SDK state |
| Menu      | Project actions; grouped icons and shortcut hints; checkbox and radio submenu | Origin-aware scale and opacity, 150ms; item highlight feedback                |

Inherited APIs link to UI SDK documentation. Menu shortcut labels are hints, not
automatic key bindings. Disabled Menu items retain SDK keyboard discoverability
while refusing activation. Disabled tooltip targets use the SDK's supported
focusable-disabled Button behavior. Reduced motion omits the animated transitions.

## Verification

Automated validation uses Node 22.17.0 and the existing pnpm/package pins. The
component test runner processes files sequentially to limit memory consumption.

- Registry generation and validation preserve 45 Base blocks and publish the
  three new primitives independently.
- Component tests exercise inspector isolation, live pending/completion,
  controlled values, async Switch changes, Combobox choices/clearing/pagination,
  Dialog/Popover open and close, redaction, cancellation, malformed/stale messages,
  connection replacement, JSON copy, changed-property feedback and iframe identity.
- Overlay DOM tests cover refs and rendering, names, keyboard/focus return,
  controlled cancellation, save/cancel, shortcuts, disabled activation, nested
  selection and pending/error/retry behavior.
- Deliberate regressions dropping a Popover ref, dropping Tooltip content and
  enabling a disabled Menu item each fail the relevant test; all were restored.
- The clean consumer installs real registry payloads through shadcn, compiles
  generic Popover/Tooltip payloads and Menu selection, builds a separate Next app,
  checks production HTTP markup and rejects documentation inspector imports in
  the installed primitives. See `scripts/consumer/overlays.tsx`.

Original overlay implementation command results on November 29, 2026:

| Command                    | Result                                                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm run registry:build`  | Passed; 66 published items.                                                                                                                |
| `pnpm run check`           | Passed: TypeScript, 62 component tests, 8 registry tests, registry consistency/schema. Lint reports 739 existing warnings and zero errors. |
| `pnpm run build`           | Passed; 179 pages generated. A sandbox worker-port failure required an approved retry with the disposable Turbopack cache moved aside.     |
| `pnpm run consumer:verify` | Passed: fresh baseline, real shadcn installation, installed typecheck/build and production HTTP rendering.                                 |

### Disclosure and typography refinement

The subsequent disclosure refinement passed `pnpm run check` (exit 0): lint with
739 existing warnings and no errors or new warnings, TypeScript, 63 component
tests, 8 registry tests and validation of all 66 registry items. `pnpm run build`
also passed (exit 0), generating 179 pages.

Regression tests cover the initially collapsed disclosure, preserved iframe
identity/sizing attributes and editable content, Preview/Code and explicit Reload,
live counts while collapsed, dynamically mounted Menu and Popover content, and
actual Input/Switch changes through inspector actions. The original Button pending,
Dialog, cancellation, disabled, secret and message-isolation tests remain in the
suite. API-table tests retain required properties, four columns, plain absent
defaults, technical code tokens and inherited SDK links. Keyboard tab selection
and a focusable native disclosure button are covered in DOM tests.

No registry component or payload changed in the disclosure refinement, so the
clean consumer result above belongs to the original overlay implementation.
Browser inspection and interaction testing are deliberately left to the user, as requested.
Mobile/tablet/desktop composition, both themes, real-browser focus/keyboard and
reduced-motion rendering, hydration/console output, touch and screen-reader
behavior still require manual verification. DOM tests and production HTTP checks
do not establish those visual or browser results.

No marketing block source, branding, global navigation or package pins were changed
by this batch. Existing uncommitted work is preserved. Nothing was committed or
deployed.

## Final release refinement

Agent View is finished for this release. This refinement changes documentation
code, tests and guidance only; it does not modify registry implementations,
public APIs, package pins or dependencies.

- Each component owns a summary row and an SDK Collapsible companion row with
  `colSpan={3}`. Reference, SDK-supported methods, permitted local methods,
  additional state and available choices are separate logical groups. Editors
  mount in the companion row. Closing and reopening an editor initializes its
  draft from the latest snapshot; incoming changes do not replace active drafts.
- Unique request-generation tokens reject obsolete search and pagination results.
  Failed choices and actions report recoverable errors. Local permissions remain
  authoritative and separate from methods advertised by the SDK.
- Live remains in the disclosure header. Reconnect appears only for errors or
  timeouts. Page departure and transport failures mark retained data stale and
  clear executable capabilities until a fresh snapshot arrives.
- JSON retains its scrolling container, pre and code elements through plain and
  highlighted updates, preserving focus and scroll offsets. Copy JSON uses the
  full current snapshot in the existing mode toolbar, with no nested code frame
  or copy toolbar inside the viewer.
- The live highlighter loads Shiki core, its JavaScript regex engine, JSON grammar
  and the existing github-light-default/vesper themes only on demand. A 300ms
  quiet period coalesces rapid updates. Documents over 50,000 characters or 1,000
  lines stay plain JSON. Async results are checked for freshness before coloring.
  Static documentation continues to use the unchanged server highlighter.

Final validation (November 29, 2026):

| Check                    | Result                                                                                                                     |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Targeted inspector tests | 13 passed; exit 0.                                                                                                         |
| Targeted inspector lint  | Clean; exit 0.                                                                                                             |
| `pnpm run check`         | Exit 0: 68 component tests, 8 registry tests, TypeScript, registry validation; 739 existing lint warnings and zero errors. |
| `pnpm run build`         | Exit 0; 179 pages generated.                                                                                               |

Aggregate generated client JavaScript changed from 356 files / 17,089,882 bytes
(3,643,568 gzip bytes) to 32 files / 4,681,511 bytes (1,398,985 gzip bytes).
These are totals across all generated client chunks, including lazy chunks;
they are not measurements of initial route downloads. No new highlighter
library was added.

Before the user requested that browser checks stop, spot checks covered the
three-column desktop geometry, full-width editors, actual Combobox selection,
light/dark rendering, a 360px stacked layout without page overflow, 13px/20px JSON,
internal scrolling and unchanged preview dimensions/state during disclosure
changes. Button, Switch, Input, Menu and Dialog snapshot presentation was also
sampled; Dialog opening reflected live state and its restricted actions stayed
inspection-only where the existing policy refused execution. Automated tests
cover the complete requested component set, asynchronous Button/Switch states,
choice pagination, secrets, confirmation, cancellation and iframe preservation.
Remaining manual component, keyboard, motion, screen-reader and device testing
belongs to the user as requested. Browser checks were stopped and the temporary
viewport override was reset.
