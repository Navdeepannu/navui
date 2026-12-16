# Install NavUI

NavUI provides original React components, blocks, illustrations and pages by Navdeep Singh. Use React, TypeScript, Tailwind CSS v4 and the shadcn registry. Initialize shadcn in the consumer project, then add this to components.json:

```json
{"registries":{"@navui":"https://navui.dev/r/{name}.json"}}
```

Install a catalog item using pnpm dlx shadcn@latest add @navui/ITEM_NAME. Inspect its dependencies and implementation before installing. The registry is https://navui.dev/r/registry.json. Existing base-* install aliases remain supported.
