# NavUI project scope

The release target is December 31, 2026. NavUI publishes a curated collection of
original React components and production-oriented website and application blocks.

Blocks have three independent dimensions:

| Dimension      | Options                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| Design system  | Base (Free), Pro (Paid)                                                                                       |
| Implementation | shadcn/ui with Base UI as the reference, UI SDK, or provider-independent when no primitive provider is needed |
| Collection     | Marketing and Product                                                                                         |

Base consumes the installing project's semantic shadcn tokens and light and dark
theme configuration. Pro is a planned design system with no published inventory.
Marketing covers public website sections. Product covers task and application UI,
including the retained authentication screens.

A concept has a stable identifier and one collection/category. Each implementation
has a design system, family, status, preview, source manifest, and registry item.
The existing 45 concepts and Base identifiers remain the starting inventory;
44 are published and Hero Section One is archived. The
registry and Blocks site read the same catalog. Availability is limited to published,
implemented entries.

Base blocks support both families. A provider-independent concept uses one install
payload for both. When primitives differ, preserve the stable shadcn/Base UI item
and publish a separate `-ui-sdk` item. Use the same visual design, content,
semantic tokens and user-facing behavior. Verify each family in a clean consumer
and record interaction and responsive verification in the roadmap.

Header One remains the reference for provider-specific behavior. Hero One's source
and direct install payload remain archived for existing consumers; it is omitted
from public discovery and its preview returns 404. Pro and expansion of the Product inventory
belong to later milestones.
See [roadmap.md](roadmap.md) and [block-authoring.md](block-authoring.md).
