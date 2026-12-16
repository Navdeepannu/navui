# NavUI release roadmap

The December 31, 2026 release target prioritizes a verified Base Marketing
collection. See [project-scope.md](project-scope.md) for the three catalog dimensions.

## Original inventory audit (historical)

The repository retains 45 concepts, with 44 published across 16 populated categories.
The public catalog has 69 Base payloads. Nineteen published concepts share one provider-independent
payload across both families, and 25 have separate shadcn/Base UI and UI SDK
payloads. The hero identities in this original audit have since changed: the
workspace and shader designs were removed; former Five, Four, and Two are now
One, Two, and Three, respectively. The current catalog is authoritative. Login is reserved and empty.
Pro has no published entries. The inventory below counts published concepts.

| Category        | Collection | Concepts | Provider-independent | Separate implementations |
| --------------- | ---------- | -------: | -------------------: | -----------------------: |
| blog            | marketing  |        1 |                    1 |                        0 |
| contact         | marketing  |        4 |                    3 |                        1 |
| content         | marketing  |        5 |                    5 |                        0 |
| cta             | marketing  |        3 |                    0 |                        3 |
| faqs            | marketing  |        3 |                    0 |                        3 |
| features        | marketing  |        1 |                    0 |                        1 |
| footer          | marketing  |        2 |                    1 |                        1 |
| forgot-password | product    |        3 |                    0 |                        3 |
| header          | marketing  |        4 |                    0 |                        4 |
| hero            | marketing  |        3 |                    0 |                        3 |
| logo-cloud      | marketing  |        5 |                    5 |                        0 |
| pricing         | marketing  |        1 |                    0 |                        1 |
| sign-up         | product    |        2 |                    0 |                        2 |
| stats           | marketing  |        1 |                    1 |                        0 |
| teams           | marketing  |        5 |                    3 |                        2 |
| testimonials    | marketing  |        1 |                    0 |                        1 |

The static/editorial Blog, Content, Stats, and Logo Cloud sections are
usable starting points and need no alternate primitive implementation. Teams One
through Three and Footer Two are also independent. Install and review the existing
shadcn layouts with their declared upstream component dependencies. Treat illustrative
links and forms in the Contact, CTA, and Product authentication entries as layout
examples that need real destinations or submission handlers in consumer projects.

Keep the current layouts, example content, and motion treatments when migrating
providers. Before release, review shader and third-party media fallbacks in Heroes
Two and Three and test reduced motion on devices.

### Dependencies by concept

The table lists original install dependencies and the available families. The SDK
companions inherit the concept configuration and declare their own files and package
dependencies in the canonical catalog. Their IDs append `-ui-sdk`. Several legacy implementations use
Next.js Link or Image and assume a Next.js consumer. Provider-independent refers
to primitive dependencies, so it does not imply framework independence.

| Concept                        | Available families | Original npm packages                                  | Original registry items        | Audit disposition                                                    |
| ------------------------------ | ------------------ | ------------------------------------------------------ | ------------------------------ | -------------------------------------------------------------------- |
| `base-blog-section-one`        | Shared             | cn, lucide-react                                       | —                              | Usable starting point from source audit                              |
| `base-contact-section-one`     | Shared             | lucide-react                                           | —                              | Supply links or form handling                                        |
| `base-contact-section-two`     | Shared             | —                                                      | —                              | Supply links or form handling                                        |
| `base-contact-section-three`   | Shared             | —                                                      | —                              | Supply links or form handling                                        |
| `base-contact-section-four`    | Separate           | —                                                      | button, input, label, textarea | Supply links or form handling                                        |
| `base-content-section-one`     | Shared             | motion                                                 | —                              | Usable starting point from source audit                              |
| `base-content-section-two`     | Shared             | cn, lucide-react                                       | —                              | Usable starting point from source audit                              |
| `base-content-section-three`   | Shared             | cn, lucide-react, motion                               | —                              | Usable starting point from source audit                              |
| `base-content-section-four`    | Shared             | cn, lucide-react, motion                               | —                              | Usable starting point from source audit                              |
| `base-content-section-five`    | Shared             | cn, lucide-react                                       | —                              | Usable starting point from source audit                              |
| `base-cta-section-one`         | Separate           | cn, lucide-react                                       | button                         | Supply CTA destinations                                              |
| `base-cta-section-two`         | Separate           | cn                                                     | button                         | Supply CTA destinations                                              |
| `base-cta-section-three`       | Separate           | cn                                                     | button                         | Supply CTA destinations                                              |
| `base-faq-section-one`         | Separate           | —                                                      | accordion                      | Usable accordion layout. Verify provider behavior                    |
| `base-faqs-section-two`        | Separate           | —                                                      | accordion                      | Usable accordion layout. Verify provider behavior                    |
| `base-faq-section-three`       | Separate           | —                                                      | accordion                      | Usable accordion layout. Verify provider behavior                    |
| `base-feature-section-one`     | Separate           | @base-ui/react, cn, motion                             | —                              | Accessible workflow tabs with optional cycling; see refinement below |
| `base-footer-section-one`      | Separate           | lucide-react                                           | button                         | Usable layout. Verify upstream components and links                  |
| `base-footer-section-two`      | Shared             | lucide-react                                           | —                              | Usable starting point from source audit                              |
| `base-forgot-password-one`     | Separate           | lucide-react                                           | button, input, label           | UI example. Supply auth actions                                      |
| `base-forgot-password-two`     | Separate           | lucide-react                                           | button, input, label           | UI example. Supply auth actions                                      |
| `base-forgot-password-three`   | Separate           | lucide-react                                           | button, input, label           | UI example. Supply auth actions                                      |
| `base-header-one`              | Archived           | @base-ui/react, class-variance-authority, lucide-react | button                         | Unlisted compatibility payloads for both families                    |
| `base-header-two`              | Separate           | lucide-react, motion                                   | button                         | Refine mobile navigation and focus                                   |
| `base-header-three`            | Separate           | cn, lucide-react                                       | button, navigation-menu        | Refine mobile navigation and focus                                   |
| `base-header-four`             | Separate           | cn, lucide-react, motion                               | button, navigation-menu        | Refine mobile navigation and focus                                   |
| `base-hero-section-one`        | shadcn only        | cn, lucide-react, motion                               | button                         | Integration hero; formerly Five                                      |
| `base-hero-section-two`        | Separate           | cn, lucide-react, motion                               | button, label, navigation-menu | Expense-workflow hero; formerly Four                                 |
| `base-hero-section-three`      | Separate           | cn, lucide-react, motion                               | button                         | Wellness hero; formerly Two                                          |
| `base-logo-cloud-one`          | Shared             | —                                                      | —                              | Usable starting point from source audit                              |
| `base-logo-cloud-two`          | Shared             | lucide-react                                           | —                              | Usable starting point from source audit                              |
| `base-logo-cloud-three`        | Shared             | —                                                      | —                              | Usable starting point from source audit                              |
| `base-logo-cloud-four`         | Shared             | cn, motion                                             | —                              | Usable starting point from source audit                              |
| `base-logo-cloud-five`         | Shared             | motion                                                 | —                              | Usable starting point from source audit                              |
| `base-pricing-section-one`     | Separate           | cn, lucide-react, motion                               | badge, button, card            | Usable pricing layout. Supply plan actions                           |
| `base-sign-up-one`             | Separate           | cn, lucide-react                                       | button, input, label           | UI example. Supply auth actions                                      |
| `base-sign-up-two`             | Separate           | cn, lucide-react, shaders                              | button, input, label           | UI example. Supply auth actions                                      |
| `base-stats-section-one`       | Shared             | cn, motion                                             | —                              | Usable starting point from source audit                              |
| `base-teams-section-one`       | Shared             | —                                                      | —                              | Usable starting point from source audit                              |
| `base-teams-section-two`       | Shared             | —                                                      | —                              | Usable starting point from source audit                              |
| `base-teams-section-three`     | Shared             | —                                                      | —                              | Usable starting point from source audit                              |
| `base-teams-section-four`      | Separate           | —                                                      | badge                          | Usable layout. Verify upstream components and links                  |
| `base-teams-section-five`      | Separate           | —                                                      | badge                          | Usable layout. Verify upstream components and links                  |
| `base-testimonial-section-one` | Separate           | lucide-react                                           | badge, button                  | Usable layout. Verify upstream components and links                  |

## Reference decision

Header One keeps its existing Base install identifier, brand/navigation/action
hierarchy, and responsive intent. The shared shell uses consumer theme tokens and
native links. The shadcn variant uses the Base UI dialog anatomy and shadcn Button.
The SDK variant uses SDK Dialog parts with the same responsive layout and CSS
presence states. Both use labeled dialogs, Escape and outside dismissal, link
activation, focus return, and motion-safe transitions.

## Verification recorded December 6, 2026

- The production Blocks UI showed the selected Header One source and install
  command, scoped Product to the existing authentication concepts, and showed
  an empty Pro selection with no preview.
- Both header previews fit at 360, 768, 1024, and 1440 px and picked up light and
  dark tokens. At mobile width, Enter opened the named navigation dialog,
  initial focus moved to Close, Shift+Tab wrapped to the last action, Escape
  returned focus to the trigger, and Features closed the dialog and reached its
  anchor. The two previews exposed the same destinations.
- The shared transition utilities are gated on the no-preference media query.
  Compiled CSS was checked. Reduced motion was not toggled in the browser.
- The registry generated and validated 81 items, including 46 Base block payloads
  for 45 concepts. Both Header One variants installed, typechecked, built, and
  rendered in separate clean consumers. Installing them together preserved a
  customized consumer Button after declining the CLI's overwrite prompt.
- The final production Webpack build, type check, and all 12 registry tests
  passed. Lint reported 729 warnings and zero errors. Component tests passed 133 of 134, including both new header tests.
  The pre-existing Project Settings failure still expects the form in a playground
  that currently renders the editor demo. This task did not change that playground.

## Base dual implementation milestone

The preview toolbar inherits the collection family and allows a local choice per
block. The preview, source files, copy action, installation command and declared
dependencies follow the same choice. Each shared concept uses the original install
ID for both options. Each separate SDK entry installs its own entrypoint and
required files without overwriting the original entrypoint.

The migration uses the SDK navigation menu for grouped desktop navigation, SDK
Accordion for FAQs, and SDK Button and Input for interactive controls. Structural
labels, badges, cards, and textareas use native elements. Existing example forms
still need consumer-provided actions. The mobile menus in Headers Two through
Four and the matching Heroes now return focus to their triggers on Escape.

### Verification recorded December 7, 2026

- Registry generation and schema validation passed with 104 items. All 14
  registry tests passed. The new coverage resolves all 45 concepts in both
  families and checks each SDK payload and shared payload for portable import
  targets and declared dependencies. All 69 production preview routes and
  their registry URLs returned valid responses.
- A fresh shadcn/Base UI consumer and a separate UI SDK consumer each installed
  all 45 blocks through the CLI, passed TypeScript, completed a production
  Webpack build, and prerendered every installed block. The SDK consumer had no
  direct Base UI or Radix dependency.
- The production category galleries exposed 45 concepts across all 16 categories
  at 360 px in light mode and 1440 px in dark mode. The Header gallery also fit
  at 768 and 1024 px. Header Three's preview followed the theme, its SDK desktop
  menu opened with Enter and dismissed with Escape, and its mobile menu returned
  focus on Escape. The SDK FAQ responded to Enter and Space, pricing switched
  billing periods by keyboard, and an invalid email in the recovery form was
  rejected with focus on the labeled field.
- Switching Header Three's family updated the preview, source, install command,
  and dependencies. The production clipboard returned the SDK source and command.
  A component test also covered source copying after switching families on the
  Code tab and returning to Preview.
- Repository type checking and the production Webpack build passed. Lint reported
  zero errors and 742 warnings. The component suite passed 137 of 138 tests.
  The existing Project Settings test still expects a form where the playground
  currently renders its editor demo.
- Full per-preview visual comparison, reduced-motion behavior, and interaction
  coverage remain open across the collection. The gallery layout and representative
  keyboard checks above cover the verified browser behavior.

## Base Marketing Phase 01

The public filters are Base/Pro, Marketing/Product, and shadcn/ui or UI SDK,
with an all-families view. Provider independence is catalog metadata. A shared
block appears under both families with the same install ID. A published
family-specific implementation takes precedence over a shared default when
selected. Category cards and category navigation count concepts after applying
the same filters. Empty categories are omitted from discovery, and direct
category links still render an empty state. Header One remains the reference
for provider-specific behavior. It has flat links on desktop and a mobile
dialog in both implementations, with no nested desktop dropdowns by design.

### Hero audit

Reviewed the four preview routes at desktop and narrow widths and inspected
source, dependencies, and registry manifests. These are audit findings, not
individual release signoffs for all four blocks.

| Block      | Composition and content                                                                                                                                                                      | Accessibility, theme, and installation                                                                                                                                                                                                                                 |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero One   | Strong centered copy, one conversion path, and a product surface that explains the workspace. The initial heading began more than 240 px down and occupied four lines on mobile.             | The icon-only mobile submit had no accessible name. The form had no production submission contract. The preview depended on a remote Next Image and hardcoded gradients. Kept the copy-to-product composition and refined it as the shared reference.                  |
| Hero Two   | Clear wellness story and recognizable phone photography. Word reveals, animated actions, and the large spotlight compete with the headline and increase the time before the message settles. | Reduced-motion handling exists, but the animated text and headline accessibility need review. The Next Image hosts, Motion supporting files, and shadcn Button are consumer requirements. Validate the full media set and real download destinations before release.   |
| Hero Three | The split of headline, short description, and two actions is direct. The viewport-height layout pushes the headline down, and the shader dominates the palette.                              | Semantic section colors sit under fixed-color shaders. Reduced motion hides the canvas via CSS, which alone does not establish that shader work stops. Review WebGL fallback and action wrapping. The registry needs the shader package, shadcn Button, and Next Link. |
| Hero Four  | Specific expense-workflow copy and a useful process illustration. Navigation, lead capture, logos, and animated statistics increase density and push the heading down.                       | The email control has a visible label but needs production submission behavior. Review navigation focus and parity, theme-specific decoration, and motion costs. Consumer dependencies include Next Link, Motion, and three shadcn primitives.                         |

### Former workspace hero design decisions (historical)

The reference uses a short, balanced headline, restrained type scale, and
consistent centered alignment. The copy explains what the workspace contains.
A lightweight, semantic workspace example illustrates the promise using project
notes rather than a remote screenshot. It keeps the launch brief visible at
mobile widths. The default action leads to that preview with a native anchor.
Consumers can replace copy, supply one or two action destinations, replace or
hide the preview, and compose their own header above it. The same source and
the former `@navui/base-hero-section-one` install served both families (that
workspace implementation has now been deleted, and the ID reassigned). The payload has
no added package or primitive dependencies.

Use this review order on later blocks: check headline and action first, then
contrast and reading order at the smallest width. Align the copy and proof
surfaces to the same grid, keep the copy measure readable, and use spacing to
signal hierarchy. A visual should explain a product or task. Use motion where
it clarifies an interaction and check the reduced-motion path.

### Phase 01 verification

- Hero One fit 360, 768, 1024, and 1440 px with no horizontal overflow.
  The light and dark preview surfaces picked up the corresponding card token.
  Pressing Enter on the default action navigated to the workspace preview and
  moved focus to it.
- Both Header One variants again exposed the same desktop links and mobile
  destinations. At 360 px, Enter focused Close, Shift+Tab stayed within the
  dialog, Escape returned focus to the trigger, and Features closed the
  dialog and reached its anchor. Theme switching and desktop lockup worked.
- The Marketing + UI SDK selection showed one Hero concept and one Header
  concept in both the sidebar and category cards. The Hero link preserved the
  selection and used the original Hero One registry ID. The narrow preview
  command wraps onto its own row without clipping at 360 px.
- The shared Hero and the two Headers each installed independently,
  typechecked, built and rendered in disposable consumers. The registry test
  asserts that both family filters select the same single-file Hero payload.
- Type checking, production build, all 13 registry tests, and registry
  validation passed. Lint had zero errors. The full component suite passed
  136 of 137 tests, with the known Project Settings form fixture mismatch
  remaining. The new Hero and category-count tests passed.

### Feature Section Two refinement — December 7, 2026

Capture, Coordinate, and Release keep their existing artwork and illustrations.
The original install uses Base UI Tabs and the SDK companion uses SDK Tabs;
providers own keyboard navigation, selection, focus, and panel relationships.
Presentation, content, and cycling logic are shared without provider coupling.
All 45 block concepts remain; the extra implementation brings Base to 70 payloads.

The selected control no longer disappears on focus. Each panel has a readable
caption, and tab orientation follows the existing responsive arrangement.
Automatic cycling is opt-in with a visible pause control. Hover/focus and hidden
pages pause it; deliberate selection stops it until Play. A changing reduced-motion
preference disables cycling and fades. Default artwork remains externally hosted;
its dependency and image-free configuration are explicit in
[Feature Section One](feature-section-two.md).

The existing public types, named illustration exports, original identifier, and
consumer entrypoint are preserved. The deliberate behavior change is the
`autoPlay=false` default; set it explicitly to retain automatic cycling.

Verification:

- Both families were inspected across 360, 768, 1024, and 1440 px in light and
  dark themes using development and production previews. No horizontal overflow
  was observed. Desktop/mobile vertical arrows, tablet horizontal arrows,
  Home/End, pointer selection, visible focus, and tabbing into the selected panel
  were checked. The production SDK preview and category page logged no console
  warnings or errors. Actual touch devices and assistive technology remain untested.
- The production category page selected the SDK preview and SDK install command.
  Switching to shadcn updated the preview and command, and Code exposed the original
  entrypoint and shared presentation file.
- Seven focused component tests passed across both families, including dynamic
  reduced-motion preference changes, optional cycling, attention state,
  stopping after selection, custom image-free items, selection fallback, and
  test-only SDK agent selection. Reduced motion was tested in the DOM suite;
  the browser/OS preference was not changed.
- Both items installed through the shadcn CLI into separate fresh consumers,
  typechecked, built, and rendered. The SDK consumer installed no direct Base UI
  or Radix package.
- Type checking and the production Webpack build passed. Lint exited zero with
  742 warnings and no errors. The full component suite passed 144 of 145 tests;
  the unchanged Project Settings test still expects a form where the playground
  renders its editor demo. All 14 registry tests and registry schema/source checks
  passed. Generated registry sources include the new companion and shared file.

The next release work is focused per-block interaction, motion, and fallback
verification for the remaining Marketing inventory, starting with the already
flagged Heroes Two and Three. Do not treat the broad inventory checks above as
individual block signoffs.
