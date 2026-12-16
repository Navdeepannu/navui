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
The registry and Blocks site read the same canonical catalog. The hero category
contains three designs numbered One–Three in newest-first order; the former
workspace and shader heroes have been removed. Availability is limited to published,
implemented entries.

Base blocks support both families. A provider-independent concept uses one install
payload for both. When primitives differ, preserve the stable shadcn/Base UI item
and publish a separate `-ui-sdk` item. Use the same visual design, content,
semantic tokens and user-facing behavior. Verify each family in a clean consumer
and record interaction and responsive verification in the roadmap.

Header One remains the reference for provider-specific behavior. Hero One is the
integration hero; Hero Two is the expense-workflow hero and Hero Three is the
wellness hero. Hero Two and Three retain both implementation families. Pro and expansion of the Product inventory
belong to later milestones.
See [roadmap.md](roadmap.md) and [block-authoring.md](block-authoring.md).
