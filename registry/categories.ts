export const blockCategories = [
  {
    id: "header",
    thumbnail: "header-three",
    name: "Headers",
    description: "Responsive site navigation and announcement headers.",
  },
  {
    id: "hero",
    thumbnail: "hero-section-two",
    name: "Hero section",
    description: "Clear opening sections for products, services, and launches.",
  },
  {
    id: "logo-cloud",
    thumbnail: "logo-cloud-one",
    name: "Logo clouds",
    description: "Partner, customer, and integration logo collections.",
  },
  {
    id: "features",
    thumbnail: "feature-section-two",
    name: "Features",
    description: "Product benefits, capabilities, and feature comparisons.",
  },
  {
    id: "content",
    thumbnail: "release-practice-essay",
    name: "Content",
    description: "Long-form product, company, and editorial sections.",
  },
  {
    id: "stats",
    thumbnail: "stats-section-one",
    name: "Stats",
    description: "Credible metrics and supporting performance summaries.",
  },
  {
    id: "pricing",
    thumbnail: "pricing-section-one",
    name: "Pricing",
    description: "Plans, billing options, and tier comparisons.",
  },
  {
    id: "testimonials",
    thumbnail: "testimonial-section-one",
    name: "Testimonials",
    description: "Customer quotes and proof presented with restraint.",
  },
  {
    id: "blog",
    thumbnail: "blog-section-one",
    name: "Blog",
    description: "Article lists, featured writing, and editorial archives.",
  },
  {
    id: "teams",
    thumbnail: "teams-section-four",
    name: "Teams",
    description: "People, roles, and leadership introductions.",
  },
  {
    id: "cta",
    thumbnail: "cta-section-one",
    name: "Calls to action",
    description: "Focused conversion sections with one clear next step.",
  },
  {
    id: "faqs",
    thumbnail: "faq-section-one",
    name: "FAQs",
    description: "Accessible answers for common product questions.",
  },
  {
    id: "contact",
    thumbnail: "contact-section-four",
    name: "Contact",
    description: "Contact, sales, and support entry points.",
  },
  {
    id: "login",
    thumbnail: "login-one",
    name: "Login",
    description: "Sign-in screens and authentication entry points.",
  },
  {
    id: "sign-up",
    thumbnail: "sign-up-one",
    name: "Sign up",
    description: "Account creation and onboarding forms.",
  },
  {
    id: "forgot-password",
    thumbnail: "forgot-password-one",
    name: "Password recovery",
    description: "Password reset and account recovery flows.",
  },
  {
    id: "footer",
    thumbnail: "footer-section-one",
    name: "Footers",
    description: "Site maps, legal links, and closing calls to action.",
  },
  {
    id: "announcement",
    thumbnail: "release-notice",
    name: "Announcement",
    description:
      "A compact release notice that pairs an editorial update with an optional destination.",
  },
  {
    id: "secondary-hero",
    thumbnail: "release-archive-intro",
    name: "Secondary heroes",
    description:
      "An editorial introduction for a release archive with a compact release index.",
  },
  {
    id: "interactive-features",
    thumbnail: "review-lens",
    name: "Interactive features",
    description:
      "An accessible walkthrough of the evidence, approval and rollout views of a release.",
  },
  {
    id: "bento-grid",
    thumbnail: "release-controls-grid",
    name: "Bento grids",
    description:
      "An asymmetric capability grid pairing release evidence with approval and recovery policies.",
  },
  {
    id: "product-showcase",
    thumbnail: "deployment-inspector",
    name: "Product showcases",
    description:
      "A deployment detail view that shows validation, review and rollout in one readable timeline.",
  },
  {
    id: "how-it-works",
    thumbnail: "release-sequence",
    name: "How it works",
    description:
      "A plain-language sequence that shows how a revision moves from proposal to rollout.",
  },
  {
    id: "integrations",
    thumbnail: "integration-handoff",
    name: "Integrations",
    description:
      "An integration map that shows what moves between source, build and incident tools.",
  },
  {
    id: "code-demo",
    thumbnail: "webhook-payload",
    name: "Code demos",
    description:
      "A webhook example that pairs a delivery envelope with a readable sample event.",
  },
  {
    id: "description-list",
    thumbnail: "release-specification",
    name: "Description lists",
    description:
      "A definition list that gives a release policy the clarity of a technical specification.",
  },
  {
    id: "use-cases",
    thumbnail: "release-use-cases",
    name: "Use cases",
    description:
      "A role-based guide to release workflows with concrete next actions.",
  },
  {
    id: "comparison",
    thumbnail: "release-methods-table",
    name: "Comparisons",
    description: "A criteria table for comparing manual and managed releases.",
  },
  {
    id: "security",
    thumbnail: "release-control-evidence",
    name: "Security and compliance",
    description:
      "A security overview that explains what each release control records and why it matters.",
  },
  {
    id: "newsletter",
    thumbnail: "release-dispatch",
    name: "Newsletter",
    description:
      "An editorial signup with native validation and explicit pending, success and error states.",
  },
  {
    id: "investors",
    thumbnail: "investor-index",
    name: "Investors",
    description:
      "A name-first roster for presenting investor relationships without relying on logo walls.",
  },
  {
    id: "open-roles",
    thumbnail: "open-role-index",
    name: "Open roles",
    description:
      "A compact job board that keeps team, location and the application path easy to scan.",
  },
] as const;

export type BlockCategoryId = (typeof blockCategories)[number]["id"];

export type BlockCategory = (typeof blockCategories)[number];

export function isBlockCategoryId(value: string): value is BlockCategoryId {
  return blockCategories.some((category) => category.id === value);
}

export function getBlockCategory(id: BlockCategoryId) {
  return blockCategories.find((category) => category.id === id);
}
