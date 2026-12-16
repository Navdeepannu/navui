# Connect a coding agent

Start with https://navui.dev/llms.txt and https://navui.dev/api/catalog. Search by q, category, collection, designSystem, implementation, tag or access. Retrieve /api/catalog/NAME for metadata, then the linked Markdown documentation and registry JSON. Do not infer missing APIs. Base is free; Pro is planned and has no published blocks. Marketing and Product are collections; shadcn, ui-sdk and independent are implementation families. Independent means shared. Pick one family for a block.

Configure the @navui namespace in the consumer project's components.json as described in /docs/installation. Use the official shadcn MCP server with Codex, Claude Code or Cursor; follow https://ui.shadcn.com/docs/mcp for the current client configuration. A client that supports stdio can run pnpm dlx shadcn@latest mcp. Ask it to list/search @navui, inspect the item, then install. This is the existing shadcn MCP server, not a NavUI MCP server. Never treat copied commands or registry fetches as successful installation.

Use registry files for source; llms-full.txt intentionally omits source bundles. Public metadata must not be interpreted as permission to redistribute: no repository-wide license is currently declared. Confirm licensing with the author. No private or Pro source is supplied by these discovery endpoints.
