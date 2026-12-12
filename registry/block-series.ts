import type { BlockCategoryId } from "./categories.ts";

export const blockPrefixes = {
  header: "header",
  hero: "hero-section",
  "logo-cloud": "logo-cloud",
  features: "feature-section",
  content: "content-section",
  stats: "stats",
  pricing: "pricing",
  testimonials: "testimonial",
  blog: "blog",
  teams: "team",
  cta: "call-to-action",
  faqs: "faq",
  contact: "contact",
  login: "login",
  "sign-up": "sign-up",
  "forgot-password": "forgot-password",
  footer: "footer",
  announcement: "announcement",
  "secondary-hero": "secondary-hero",
  "interactive-features": "interactive-feature",
  "bento-grid": "bento-grid",
  "product-showcase": "product-showcase",
  "how-it-works": "how-it-works",
  integrations: "integration",
  "code-demo": "code-demo",
  "description-list": "description-list",
  "use-cases": "use-case",
  comparison: "comparison",
  security: "security",
  newsletter: "newsletter",
  investors: "investor",
  "open-roles": "open-role",
} as const satisfies Record<BlockCategoryId, string>;

export const blockSeries = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
} as const;
export type BlockSeries = keyof typeof blockSeries;

// These first blocks moved from an earlier Series Two assignment.
const movedToSeriesOne = new Set([
  "release-notice",
  "release-archive-intro",
  "review-lens",
  "release-controls-grid",
  "deployment-inspector",
  "release-sequence",
  "webhook-payload",
  "release-specification",
  "release-use-cases",
  "release-handoff-story",
  "release-methods-table",
  "release-control-evidence",
  "release-dispatch",
  "feature-section-two",
]);

// Preserve published numeric identities. Assign the later editorial blocks to
// open category slots according to their existing composition and subject.
const editorialSeries: Readonly<Record<string, BlockSeries>> = {
  "toolchain-index": "six",
  "integration-handoff": "two",
  "release-metrics-ledger": "two",
  "release-practice-essay": "six",
  "engineering-field-notes": "two",
  "investor-index": "one",
  "open-role-index": "one",
};

export function getBlockIdentity(
  category: BlockCategoryId,
  sourceSlug: string,
  series?: BlockSeries,
) {
  const suffix = sourceSlug.split("-").at(-1);
  const inferred = Object.keys(blockSeries).find(
    (key): key is BlockSeries => key === suffix,
  );
  const moved = movedToSeriesOne.has(sourceSlug);
  const serial =
    series ?? (moved ? "one" : (editorialSeries[sourceSlug] ?? inferred));
  if (!serial) throw new Error(`Declare a series for block "${sourceSlug}".`);

  const prefix = blockPrefixes[category];
  return {
    series: serial,
    seriesNumber: blockSeries[serial],
    logicalId: `${prefix}-${serial}`,
    formerLogicalId: moved && serial === "one" ? `${prefix}-two` : undefined,
    title: `${prefix} ${serial}`
      .replace(/-/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase()),
  };
}

export function getBlockSlugs(block: {
  slug: string;
  canonicalSlug: string;
  formerCanonicalSlug?: string;
}) {
  const slugs = new Set([block.canonicalSlug, block.slug]);
  if (block.formerCanonicalSlug) slugs.add(block.formerCanonicalSlug);
  return [...slugs];
}
