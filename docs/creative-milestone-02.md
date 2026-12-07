# Creative Component Milestone 02

Historical implementation record. The current direction and future work policy are
in [Creative component system](creative-component-system.md). Earlier next-batch
or workspace plans below are superseded; they do not authorize new work.


## Scope and design decision

One AI Review Workspace, plus generic Resizable and Command primitives. Components
and Blocks navigation, preview/code tools, Agent View, existing URLs and all 45
blocks are preserved. No dependency or package pin changed.

Three arrangements were considered: a stacked queue and output, a three-pane
source/output/explanation view, and a queue beside a document. The split view gives
the output a readable measure without burying the queue; the three-pane approach
is too cramped inside portfolio embeds. Narrow containers use true queue/detail
navigation rather than two small panels. No alternative workspaces were built.

## Previous milestone review

- Formatting Toolbar accepted vertical orientation but left its groups horizontal.
  Orientation now reaches both toggle groups, with keyboard coverage.
- Search Filter Builder contained a form, preventing safe nesting in a consuming
  form. Its apply action now uses a button and does not create a nested form.
- Installation tabs duplicated shape, spacing and selection styling already
  supplied by Tabs. They now use the existing underline variant and plain content
  wrappers. The navbar's redundant Button radius override was removed.
- Reasoning Trail now supports a plain embedded surface and heading level, retaining
  its existing default appearance and API behavior. This avoids nested cards and
  incorrect heading hierarchy inside the review pane.
- Catalog relationships and registry closures were retained. Workspace links
  derive from actual imported dependencies, including the embedded Reasoning Trail.

## Workspace architecture

The application supplies stable unique item ids, output, explanation, details and
controlled review status. The async onDecision callback must commit updated items
before resolving; a rejection exposes retry feedback. The component supplies no
AI connection, publishing, authentication, storage or backend.

The workspace owns selection, filtering, active view, requested-change drafts and
transient save feedback. A synchronous pending guard prevents rapid duplicate
actions. Each save captures its original item; changing queue selection does not
redirect the in-flight decision. Errors preserve feedback. Error messages are not
announced twice when the request dialog is open.

Resizable owns pointer capture, bounds, keyboard sizing, collapse and panel state.
The queue has a 224px minimum and 42% maximum; the document has a 384px minimum.
The container switches to split view at 736px using ResizeObserver. A fresh
controller is attached when split view mounts; returning from a narrow view
restores the default layout. Content is rendered once in the active layout.

An early CSS-only prototype exposed a real accessibility problem: a panel could
look visible while SDK collapse state hid its contents from keyboard/assistive
technology. That approach was removed. Narrow mode uses native layout, with
selection focusing the detail heading and Back returning to queue search.

Tabs owns view selection and the measured sliding indicator. Command owns search,
highlighting, disabled choices and activation. Dialog owns modality and focus.
Command-to-request-dialog transitions wait for the first dialog to close.
Ctrl/Command+Shift+K is registered in a unique SDK scope activated by focus inside
this workspace, so it does not intercept documentation controls or other instances.

## Motion and feedback

Selection surfaces, divider hover/focus, popup presence, and the measured tab
indicator provide the default feedback. Panel sizing is immediate during dragging
and keyboard resizing. Collapse/restoration is also immediate rather than animating
against the SDK's measurements. Decision text and live messages carry state without
depending on motion or color. CSS transitions retain motion-safe guards.

## SDK opportunities

Installed beta.17 docs and public types were reviewed. Resizable and Command are
new styled foundations; existing Tabs, Dialog and Reasoning Trail are reused.

- Drawer is deferred: true queue/detail navigation solves this workspace's narrow
  layout without another modal surface. SDK snapping and drag physics remain useful
  for a future mobile review tray.
- Token Input is deferred until inline context editing needs codecs, token selection
  and editing history; it is a good fit for a future context composer.
- Time Input remains appropriate for a scheduling control once date/time-zone scope
  is clear.
- Timeline remains useful for chronological decision history, distinct from a task
  explanation's disclosure list.
- A focused next opportunity is improving review comparison and evidence annotations
  within the existing component, rather than adding another workspace or Pro system.

## Lint investigation

See [the rule/file/frequency report](lint-audit-m02.md). Baseline: 729 warnings,
459 no-restyle and 270 no-raw-colors; no errors or Hooks-rule findings. This pass
removes 25 restyling warnings. New workspace and primitive code must remain warning
free. Existing block and custom-asset palette decisions are documented rather than
rewritten to improve a count; no rule was globally disabled.

## Verification

Final command results are recorded after execution. Browser-level reduced-motion
emulation, physical touch and actual screen-reader testing remain unverified:
the in-app browser exposes no media-emulation control, and the native Chrome
control attempt failed. Source guards and automated focus/state checks are separate
from those unperformed checks.
