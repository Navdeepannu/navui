# Forms II and Agent View

Textarea, Radio Group, and Combobox extend the existing neutral foundation on UI SDK
0.1.0-beta.17. The catalog now publishes 18 components and preserves all 45 Base blocks.
The foundation migration, branding, favicon, theme tokens, and package pins are unchanged.

## Component contracts

- `textarea`: native multiline editing, refs, render/state callbacks, auto resize,
  required/disabled/read-only constraints, SDK cancellation, submission and reset.
  Uses Input's typography, border and focus feedback. Rows and CSS bound its dimensions;
  character counts and validation policy belong to examples.
- `radio-group`: generic string value preserved by `RadioGroup<T>`, with styled Radio
  and RadioIndicator parts. SDK owns roving focus, keyboard selection, hidden native
  radios, callback cancellation and reset. Group-level invalid attributes style each
  radio through a named CSS group. Horizontal rows, descriptions and cards remain
  example compositions.
- `combobox`: the original SDK generic root is exported directly, including multiple
  selection and object-valued selections. Parts preserve refs, render functions and
  state callbacks. SDK owns filtering, query, highlight, selection, chips and popup
  presence; NavUI supplies neutral surfaces and motion-safe transitions.

When a Combobox receives `items`, render its custom options from ComboboxList's
filtered `state.items`. Mapping the original array leaves stale options on screen.
The content state erases the root item generic; examples narrow its public union
instead of asserting arbitrary types. Keep item metadata such as disabled state in
that root data. Data-only SDK rendering is bare; compose the styled NavUI parts as
shown in the usage example when you want NavUI's appearance.

The 13 compact examples cover default and labelled textareas, bounded auto resize,
validation, character counts, radio rows/cards/states, single and multiple search,
disabled options, empty results and a larger collection. Documentation links inherited
APIs upstream; this batch adds no NavUI-specific configuration props.

## Initial read-only Agent View (superseded)

The subsequent documentation-only inspector work is recorded in
[Agent inspector and overlays](./agent-inspector-and-overlays.md). The section and
verification below describe the initial MVP.

The control sits beside Preview and Code on component showcases. It reveals a snapshot
below the still-mounted, visible iframe. Component iframes also remain mounted when
switching to Code, so inspecting or returning to Preview preserves local state.
Only the explicit Reload action recreates the preview.

`PreviewAgentBridge` is shared by component preview routes. Each preview document
creates one SDK agent and calls its real `snapshot()` in response to inspection.
The documentation shell never supplies its own snapshot or per-component metadata.
Agent View displays all fields the SDK returns as JSON: component, accessible name,
state/value, actions, included options, confirmation requirements, and other SDK fields.
Refresh takes a new snapshot without changing the component's value.

Requests and responses validate the same origin, expected parent/iframe Window,
versioned channel, preview ID and unique request ID. Stale or unrelated responses
are ignored. The endpoint accepts only snapshot requests. Snapshot/serialization
failures and response timeouts have honest recovery messages. SDK hidden and secret
attributes determine omissions and redaction. No execution controls, model, backend,
chat, tool registration or WebMCP bridge is exposed.

Empty results explain that custom components without SDK registration do not appear.
Large datasets may return `more` instead of every option; this MVP displays that SDK
snapshot unchanged and does not expand collections through `query()`. Opening Agent
View moves focus out of a popup, which can trigger its ordinary SDK dismissal policy.
It preserves selection rather than artificially freezing popup state.

## Verification

All final commands ran under Node 22.17.0 and exited 0:

| Command                    | Result                                                                                                                                                                                   |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run registry:build`  | Generated the new payloads and refreshed existing payloads to match current source. 63 published items: 18 components and 45 blocks.                                                     |
| `pnpm run check`           | TypeScript; 49 component tests; 8 registry tests; schema and source consistency. Lint has 741 existing warnings and no errors. Targeted lint on new source, examples and tests is clean. |
| `pnpm run build`           | Production build passed.                                                                                                                                                                 |
| `pnpm run consumer:verify` | Fresh baseline build, actual shadcn registry installation, installed TypeScript/build and production HTTP checks passed under the same runtime.                                          |

The independent consumer also passed browser editing, arrow-key radio selection,
object-valued multiple selection, native FormData submission, Reset and submission of
restored defaults. Its production console was clean. The fixture is
`scripts/consumer/next-forms.tsx`; it is copied into the disposable app only after
actual installation, never into registry payloads.

Browser checks sampled 360px, 768px, 1024px and 1440px layouts, both themes, focus,
keyboard selection, cards, validation, empty results, chip removal, collection scrolling
and actual isolated snapshots. Tablet toolbar wrapping was corrected. No horizontal
page overflow remained in those samples. Refresh showed edited iframe values; the
shell's controls were absent. An unsupported Animated Numbers preview returned an
honest empty snapshot in production Chrome with zero console messages. The in-app
browser emitted an observer error on a custom-preview navigation; native Chrome did
not reproduce it, so no unrelated observer code was changed.

Chrome DevTools emulation verified `prefers-reduced-motion: reduce` and computed `0s`
transitions for textarea, radio controls/indicators and open combobox content/selection
indicators. Keyboard interaction continued to work. Disabling the emulation restored
150ms combobox transitions. Temporary emulation and viewport overrides were reset.

Three deliberate mutations were caught by the tests: discarded textarea change
callbacks, discarded radio-group change callbacks and a lost combobox input ref.
All mutations were restored. Existing documentation tests were updated to target
`data-code-content` and the copy button's positioned wrapper, matching the recent
code-teaser design without changing it.

Physical touch/iOS, real screen readers and Windows forced-colors remain unverified.
Temporary validation servers were stopped. No block source or package pin changed;
nothing was pushed or deployed.

## Suggested next batch

Tooltip, Popover, Separator and Avatar would add broadly useful utility primitives
before menus and more advanced inputs. Follow the same SDK composition, neutral
styling, registry portability and isolated inspection checks.
