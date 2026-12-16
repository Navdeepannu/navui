import type { IllustrationCatalogEntry } from "./types.ts";

const entries = [
  [
    "ai-context-window",
    "AI Context Window",
    "AI",
    "PDF, Markdown and knowledge sources assemble into a token-budgeted context window.",
    "Hover to explore, or press to hold and release the illustrated state. Use className to size the figure; set --illustration-surface to its surrounding surface.",
  ],
  [
    "ai-semantic-search",
    "AI Semantic Search",
    "AI",
    "A query and embedding vector retrieve ranked documents with illustrative relevance scores.",
    "Hover to explore, or press to hold and release the illustrated state. Use className to size the figure; set --illustration-surface to its surrounding surface.",
  ],
  [
    "ai-model-routing",
    "AI Model Routing",
    "AI",
    "A task-aware router selects a model profile for a document summarization request.",
    "Hover to explore, or press to hold and release the illustrated state. Use className to size the figure; set --illustration-surface to its surrounding surface.",
  ],
  [
    "ai-document-processing",
    "AI Document Processing",
    "AI",
    "An invoice scan resolves into validated, structured fields with processing states.",
    "Hover to explore, or press to hold and release the illustrated state. Use className to size the figure; set --illustration-surface to its surrounding surface.",
  ],
  [
    "ai-token-stream",
    "AI Token Stream",
    "AI",
    "A grounded response reveals text, a source citation and illustrative token usage.",
    "Hover to explore, or press to hold and release the illustrated state. Use className to size the figure; set --illustration-surface to its surrounding surface.",
  ],
  [
    "ai-agent-handoff",
    "AI Agent Handoff",
    "AI",
    "A planner hands work to a coding agent with file, patch and verification tool states.",
    "Hover to explore, or press to hold and release the illustrated state. Use className to size the figure; set --illustration-surface to its surrounding surface.",
  ],

  [
    "layer-stack",
    "Layer Stack",
    "Abstract",
    "Rounded isometric sheets separate to reveal their construction.",
    "Move across the figure to separate its layers. Press to hold or release the open pose; intensity controls the separation.",
  ],
  [
    "contour-stack",
    "Contour Stack",
    "Abstract",
    "An off-centre contour model opens into floating terraces.",
    "Move across the figure to open its terraces. Press to hold or release the open pose; intensity controls the separation.",
  ],
  [
    "connection-knot",
    "Connection Knot",
    "Connectivity",
    "Three intertwined strands with theme-aware electrical light.",
    "Static by default. Customize SVG props, strokeWidth, className and an accessible title.",
  ],
  [
    "brand-connection",
    "Brand Connection",
    "Connectivity",
    "A connection between a product and its customer.",
    "Pass productLogo, customerLogo, productName and customerName. Set width, height, logoClassName or className to fit your layout.",
  ],
  [
    "uptime-tracker",
    "Uptime Tracker",
    "Data visualizations",
    "Availability intervals with healthy, degraded, unavailable, and unknown states.",
    "Pass states for observed intervals. Defaults are illustrative.",
  ],
  [
    "growth-sparkline",
    "Analytics Graph",
    "Data visualizations",
    "A smooth analytics curve with a spring-driven inspection line.",
    "Pass ordered values. Hover or focus the inspection control to explore the curve. Use area for its subtle fill.",
  ],
  [
    "radial-gauge",
    "Radial Gauge",
    "Data visualizations",
    "A segmented gauge for percentages and completion.",
    "Pass a value between 0 and 100. Set showValue to false when the number appears nearby.",
  ],
  [
    "activity-matrix",
    "Activity Matrix",
    "Data visualizations",
    "A flexible field of cells with five intensity levels.",
    "Pass levels from 0 to 4 and set columns to control the shape.",
  ],
  [
    "latency-visualization",
    "Latency Visualization",
    "Data visualizations",
    "A precise latency trace with sample stems, endpoints and a reference limit.",
    "Pass values and an optional threshold in milliseconds.",
  ],
  [
    "dotted-world-map",
    "Dotted World Map",
    "Geography",
    "A dotted world projection with optional markers and connections.",
    "Pass latitude and longitude for each marker. Connections reference marker indexes.",
  ],
  [
    "globe",
    "Globe",
    "Geography",
    "An orthographic view of the world with slow, optional rotation.",
    "Pass markers to highlight locations. Set animate to false for a static globe.",
  ],
  [
    "floating-logos",
    "Floating Logos",
    "Connectivity",
    "Staggered icon tiles on a softly masked dot field.",
    "Pass tools with names and icons or wordmarks. Set animate to false to keep the tiles still.",
  ],
  [
    "connected-nodes",
    "Connected Nodes",
    "Connectivity",
    "A set of nodes that converge on a central destination.",
    "Pass integrations with IDs and names. Logos, links, and the central product are optional.",
  ],
  [
    "designed-for-focus",
    "Designed for Focus",
    "Abstract",
    "Overlapping shapes reveal their alignment on hover.",
    "Render inside a sized container and hover to explore the pattern.",
  ],
  [
    "fast-by-default",
    "Fast by Default",
    "Abstract",
    "A field of lines that responds to pointer movement.",
    "Render inside a sized container. Reduced-motion settings are respected.",
  ],
  [
    "flexible-at-scale",
    "Flexible at Scale",
    "Abstract",
    "Parallel lines respond to nearby pointer movement.",
    "Render inside a sized container. Reduced-motion settings are respected.",
  ],
  [
    "release-workflow",
    "Release Workflow",
    "Interface illustrations",
    "An interactive sequence that reveals the details of a selected release.",
    "Supply a workflow with releases, or turn off autoPlay for manual selection.",
  ],
  [
    "revision-cycles",
    "Revision Cycles",
    "Data visualizations",
    "A comparison of revision cycles before and after a workflow change.",
    "Use as an illustrative comparison and provide separately sourced figures for measured claims.",
  ],
  [
    "spend-workflow",
    "Spend Workflow",
    "Interface illustrations",
    "A card and connected panels that illustrate expense processing.",
    "Use className to place the composition, or import one of its five separately exported graphics.",
  ],
  [
    "integration-workflow",
    "Integration Workflow",
    "Interface illustrations",
    "A connected workflow with progressively indented integration nodes.",
    "Customize integrations, logos, workflow labels, and execution states.",
  ],
] as const;

const packages: Partial<
  Record<(typeof entries)[number][0], readonly string[]>
> = {
  "ai-context-window": ["motion", "lucide-react"],
  "ai-semantic-search": ["motion", "lucide-react"],
  "ai-model-routing": ["motion", "lucide-react"],
  "ai-document-processing": ["motion", "lucide-react"],
  "ai-token-stream": ["motion", "lucide-react"],
  "ai-agent-handoff": ["motion", "lucide-react"],
  "growth-sparkline": ["motion"],
  "layer-stack": ["motion"],
  "contour-stack": ["motion"],
  "connection-knot": ["cn"],
  "brand-connection": ["cn"],
  "floating-logos": ["lucide-react"],
  "flexible-at-scale": ["motion"],
  "release-workflow": ["motion", "lucide-react", "cn"],
  "revision-cycles": ["motion", "cn"],
  "spend-workflow": ["lucide-react", "motion", "cn"],
  "integration-workflow": ["lucide-react", "cn"],
};

export const illustrationCatalog = entries.map(
  ([slug, title, category, description, usage]) =>
    ({
      id: `components/${slug}`,
      collection: "illustration",
      registryName: slug,
      slug,
      title,
      category,
      description,
      usage,
      status: "published",
      registry: {
        type: "registry:ui",
        dependencies: packages[slug] ?? [],
        registryDependencies:
          slug === "globe" ? ["@navui/dotted-world-map"] : [],
        files: [
          {
            source: `registry/illustrations/${slug}.tsx`,
            target: `@components/illustrations/${slug}.tsx`,
            type: "registry:ui",
          },
        ],
      },
    }) satisfies IllustrationCatalogEntry,
);

export type IllustrationSlug = (typeof illustrationCatalog)[number]["slug"];
