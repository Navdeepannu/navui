export const agentGuides = [
  {
    slug: "installation",
    title: "Install NavUI",
    body: `NavUI provides original React components, blocks, illustrations and pages by Navdeep Singh. Use React, TypeScript, Tailwind CSS v4 and the shadcn registry. Initialize shadcn in the consumer project, then add this to components.json:\n\n\`\`\`json\n{"registries":{"@navui":"https://navui.dev/r/{name}.json"}}\n\`\`\`\n\nInstall a catalog item using pnpm dlx shadcn@latest add @navui/ITEM_NAME. Inspect its dependencies and implementation before installing. The registry is https://navui.dev/r/registry.json. Existing base-* install aliases remain supported.`,
  },
  {
    slug: "theming",
    title: "Theming and customization",
    body: `Use semantic shadcn CSS variables: background, foreground, card, muted, primary, secondary, border, input and ring. Preserve light/dark behavior and prefers-reduced-motion support. Install source files into the targets declared by the registry, then customize the exported props and composition. Component API details are generated from the same catalog as the website.`,
  },
  {
    slug: "agents",
    title: "Connect a coding agent",
    body: `Start with https://navui.dev/llms.txt and https://navui.dev/api/catalog. Search by q, category, collection, designSystem, implementation, tag or access. Retrieve /api/catalog/NAME for metadata, then the linked Markdown documentation and registry JSON. Do not infer missing APIs. Base is free; Pro is planned and has no published blocks. Marketing and Product are collections; shadcn, ui-sdk and independent are implementation families. Independent means shared. Pick one family for a block.\n\nConfigure the @navui namespace in the consumer project's components.json as described in /docs/installation. Use the official shadcn MCP server with Codex, Claude Code or Cursor; follow https://ui.shadcn.com/docs/mcp for the current client configuration. A client that supports stdio can run pnpm dlx shadcn@latest mcp. Ask it to list/search @navui, inspect the item, then install. This is the existing shadcn MCP server, not a NavUI MCP server. Never treat copied commands or registry fetches as successful installation.\n\nUse registry files for source; llms-full.txt intentionally omits source bundles. Public metadata must not be interpreted as permission to redistribute: no repository-wide license is currently declared. Confirm licensing with the author. No private or Pro source is supplied by these discovery endpoints.`,
  },
] as const;
