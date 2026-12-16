import type { IllustrationCatalogEntry } from "./types.ts";

const entries = [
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
    "Growth Sparkline",
    "Data visualizations",
    "A compact trend line with an optional area fill.",
    "Pass ordered values. Use area or animate to show the fill or draw the line.",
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
    "comparison-bars",
    "Comparison Bars",
    "Data visualizations",
    "Proportional bars for comparing values in the same unit.",
    "Pass items with a label and a nonnegative value for each bar.",
  ],
  [
    "latency-visualization",
    "Latency Visualization",
    "Data visualizations",
    "Ordered latency samples with an optional reference line.",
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
  "connection-knot": ["cn"],
  "brand-connection": ["cn"],
  "floating-logos": ["lucide-react"],
  "designed-for-focus": ["motion"],
  "fast-by-default": ["motion"],
  "flexible-at-scale": ["motion"],
  "release-workflow": ["motion", "lucide-react", "cn"],
  "revision-cycles": ["motion", "cn"],
  "spend-workflow": ["lucide-react", "motion", "cn"],
  "integration-workflow": ["luicde-react", "cn"],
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
