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
    name: "Hero sections",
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
    thumbnail: "content-section-one",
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
] as const;

export type BlockCategoryId = (typeof blockCategories)[number]["id"];

export type BlockCategory = (typeof blockCategories)[number];

export function isBlockCategoryId(value: string): value is BlockCategoryId {
  return blockCategories.some((category) => category.id === value);
}

export function getBlockCategory(id: BlockCategoryId) {
  return blockCategories.find((category) => category.id === id);
}
