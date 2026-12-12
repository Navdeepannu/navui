import type { BlockCategoryId } from "@/registry/categories";
import type { BlockPreviewEstimate } from "@/components/blocks/block-preview-height";

const compact = { mobile: 380, tablet: 360, desktop: 360 };
const medium = { mobile: 680, tablet: 560, desktop: 520 };
const tall = { mobile: 840, tablet: 790, desktop: 760 };

const byCategory = {
  header: { mobile: 72, tablet: 72, desktop: 72 },
  announcement: { mobile: 120, tablet: 72, desktop: 72 },
  "logo-cloud": compact,
  stats: compact,
  "secondary-hero": medium,
  features: medium,
  testimonials: medium,
  pricing: { mobile: 1100, tablet: 740, desktop: 680 },
  hero: tall,
  "product-showcase": tall,
  blog: medium,
  contact: tall,
  content: medium,
  cta: compact,
  faqs: medium,
  footer: { mobile: 670, tablet: 450, desktop: 420 },
  "forgot-password": tall,
  login: tall,
  "sign-up": tall,
  teams: medium,
  "interactive-features": medium,
  "bento-grid": tall,
  "how-it-works": medium,
  integrations: medium,
  "code-demo": medium,
  "description-list": medium,
  "use-cases": medium,
  comparison: medium,
  security: medium,
  newsletter: medium,
  investors: medium,
  "open-roles": medium,
} satisfies Record<BlockCategoryId, BlockPreviewEstimate>;

export function getBlockPreviewEstimate(block: {
  category: BlockCategoryId;
  previewEstimate?: Partial<BlockPreviewEstimate>;
}) {
  return { ...byCategory[block.category], ...block.previewEstimate };
}
