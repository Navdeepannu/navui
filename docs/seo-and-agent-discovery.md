# SEO and agent discovery

## Architecture and public resources

NavUI uses Next.js 16.3.3 App Router, React 19, TypeScript, Tailwind v4 and pnpm.
The canonical registry catalog owns blocks (including implementation variants),
components, illustrations and pages. Base/Pro, Marketing/Product and implementation
families remain independent. Pro is planned and currently has no published blocks.
There is no new database, vector index, middleware or custom MCP server.

`lib/discovery-build.ts` projects that catalog into public metadata at registry build time. It resolves block
and illustration distribution through the existing resolver, including transitive
dependencies. `lib/discovery.ts` reads the resulting generated catalog snapshot,
so metadata and API requests never scan source files at runtime. Published, listed, Base-only content is exposed; archived entries and
reference-only components stay out of discovery. Existing unlisted archival registry
payloads remain for compatibility. Registry generation refuses Pro entries: paid
source will need an authenticated distribution design before publication.

`pnpm run registry:build` generates `/catalog.json`, `/llms.txt`, `/llms-full.txt`
and `/docs/NAME.md`, including installation, theming and agent guides. These are
projections, not independently maintained catalogs. Generated files omit build
clocks and huge source bundles. `registry:check` checks freshness. `app/sitemap.ts`
derives canonical HTML URLs from the same data, deduplicating category anchors
and implementation/query variants. It excludes previews, aliases and empty Pro
pages. No fabricated last-modified dates are emitted.

Read-only endpoints:

- `/api/catalog`: `q`, `category`, `collection`, `designSystem`, `implementation`,
  `tag`, `access`. Implementation values retain `shadcn`, `ui-sdk`, `independent`.
- `/api/catalog/NAME`: metadata, documented API, install and source links; 404 for
  unavailable entries. No customer source or credentials are accepted.
- `/docs/installation`, `/docs/theming`, `/docs/agents`: server-rendered guides,
  with Markdown alternatives generated from the identical guide content.
- Existing block Markdown URLs, illustration/page `/source` routes, and `/r/`
  registry URLs retain their behavior.

HTML pages have explicit canonicals; root metadata deliberately has no canonical
that could be inherited by children. A shared type-only schema-dts utility safely
serializes server-rendered identity, breadcrumbs, collections and source-code
schemas. No ratings, fabricated article dates, blog posts, certifications or
license claims are invented. The repository currently has no global license:
public access is not a redistribution license. Resolve licensing before launch.

## Connect Codex, Claude Code or Cursor

In the consumer's `components.json`, configure:

```json
{ "registries": { "@navui": "https://navui.dev/r/{name}.json" } }
```

Use the official shadcn MCP setup for the client:
https://ui.shadcn.com/docs/mcp. A stdio client can run
`pnpm dlx shadcn@latest mcp` in that consumer project. Ask it to list/search
`@navui`, view a specific item and get its install command. Fetch the linked
registry JSON for source; preserve consumer targets and dependency closure.
NavUI has no dedicated MCP server. The pure search/catalog operations can later
be adapted into one without adding another catalog.

Verification used the installed shadcn 4.19.0 MCP server over stdio with a local
registry namespace: project registry discovery, search and item retrieval worked.
Its search response rendered the add command as `[object Promise]`; this is a CLI
output issue, not a verified installation command. Direct namespaced CLI installs
were independently checked in the existing clean Next.js consumer workflow.
Production-domain availability depends on deployment and was not proved locally.

## Crawler policy and hosting configuration

Search and user-requested retrieval are allowed, including Googlebot, Bingbot,
OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot and
Perplexity-User. `NAVUI_ALLOW_AI_TRAINING=false` disallows GPTBot, ClaudeBot and
Google-Extended. Google-Extended also controls certain grounding uses, so this
switch is not a universal training-only control. Robots is advisory and is not
authentication. User-requested fetchers may follow different robots policies.

Official references checked during implementation:

- https://developers.openai.com/api/docs/bots
- https://privacy.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- https://developers.google.com/crawling/docs/google-extended
- https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d
- https://llmstxt.org/

Set real `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION` values in Vercel
and redeploy. Submit `/sitemap.xml` in Search Console and Bing Webmaster Tools.
Review Bing's separate AI training/grounding preferences in its dashboard; the
Google-Extended policy cannot express all vendors' distinctions. No fabricated
verification tokens or social identities are configured.

Enable Speed Insights in the Vercel project dashboard and deploy the integration.
Existing Umami and Vercel Analytics remain. Named interaction events carry only
the URL pathname; copy payloads, search terms, query strings and customer code
are not sent. Clipboard events fire after successful writes. Command copies and
registry requests do not prove successful installs. View events are client events,
not crawler measurements. Analytics must never block a user interaction.

Use Observability > AI Traffic for verified AI bot requests, popular pages,
assistant retrievals, Markdown and errors. Filter registry paths and statuses to
review failed agent requests. Check plan permissions/retention in the dashboard;
CLI metric queries may require Observability Plus. No global analytics middleware
is needed. Reference:
https://vercel.com/changelog/ai-traffic-insights-now-available-in-vercel-observability.
Review bot/WAF and deployment-protection rules so intended public routes are
actually accessible. llms.txt is a retrieval aid, not a ranking guarantee.

## Checks and remaining work

Production HTTP checks cover HTML canonicals, JSON, Markdown, text and XML content
types, status codes, archived-item 404s and registry retrieval. Discovery tests
cover generated parity, duplicate names, exposure filters, canonicals, sitemap
uniqueness, safe JSON-LD and independent crawler policies. The clean consumer
workflow covers actual install, typecheck, production build and HTTP rendering.

Future work: define licensing, add genuine content-specific use cases as each
component is authored, and add composition examples when they exist. A dedicated
MCP service should authenticate any future paid source access and reuse these
operations. Do not implement speculative recommendation logic or invent component
capabilities. Rich-results validation, search-engine indexing, live analytics and
production crawler access still require external dashboards and deployment.
