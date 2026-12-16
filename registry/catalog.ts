import type { DesignSystemId } from "@/config/design-systems";

import type { BlockCategoryId } from "@/registry/categories";
import type {
  BlockCatalogEntry,
  ComponentCatalogEntry,
  RegistryCatalogEntry,
  RegistryFile,
} from "@/registry/types";

import { getBlockIdentity, type BlockSeries } from "./block-series.ts";
import { illustrationCatalog } from "./illustration-catalog.ts";
import { pageCatalog } from "./page-catalog.ts";

type BlockInput<Slug extends string> = {
  slug: Slug;
  series?: BlockSeries;
  previewEstimate?: BlockCatalogEntry["previewEstimate"];
  title: string;
  description: string;
  category: BlockCategoryId;
  previousCategory?: BlockCategoryId;
  dependencies?: readonly string[];
  registryDependencies?: readonly string[];
  supportingFiles?: readonly string[];
  fileLayout?: "flat";
  sharedFiles?: readonly string[];
  assets?: readonly RegistryFile[];
  implementation?: BlockCatalogEntry["implementation"];
  collection?: BlockCatalogEntry["collection"];
  concept?: string;
  status?: BlockCatalogEntry["status"];
  unlisted?: boolean;
};

function defineBlock<
  const System extends DesignSystemId,
  const Slug extends string,
>(system: System, input: BlockInput<Slug>) {
  const identity = getBlockIdentity(
    input.category,
    input.concept ?? input.slug,
    input.series,
  );
  const implementation =
    input.implementation ??
    (input.registryDependencies?.length ? "shadcn" : "independent");
  const canonicalSlug =
    implementation === "ui-sdk"
      ? `${identity.logicalId}-ui-sdk`
      : identity.logicalId;
  const sourceRoot = `registry/blocks/${system}/${input.category}/${identity.logicalId}`;
  const oldConcept = input.concept ?? input.slug;
  const sourceFilename = (filename: string) =>
    filename.startsWith(`${oldConcept}-`)
      ? identity.logicalId + filename.slice(oldConcept.length)
      : filename;
  const targetRoot = `components/blocks/${system}/${input.category}`;
  const files: [RegistryFile, ...RegistryFile[]] = [
    {
      source: `${sourceRoot}/${canonicalSlug}.tsx`,
      target: `${targetRoot}/${input.slug}.tsx`,
      type: "registry:component",
    },
    ...(input.supportingFiles ?? []).map((filename) => ({
      source: `${sourceRoot}/${sourceFilename(filename)}`,
      target: `${targetRoot}/${filename}`,
      type: "registry:component" as const,
    })),
    ...(input.sharedFiles ?? []).map((filename) => ({
      source: `${sourceRoot}/${sourceFilename(filename)}`,
      target: `${targetRoot}/${filename}`,
      type: "registry:component" as const,
      shared: true,
    })),
    ...(input.assets ?? []),
  ];

  return {
    concept: input.concept ?? input.slug,
    collection:
      input.collection ??
      (["login", "sign-up", "forgot-password"].includes(input.category)
        ? "product"
        : "marketing"),
    implementation,
    series: identity.series,
    seriesNumber: identity.seriesNumber,
    previewEstimate: input.previewEstimate,
    logicalId: identity.logicalId,
    formerLogicalId: identity.formerLogicalId,
    formerCanonicalSlug:
      identity.formerLogicalId &&
      (implementation === "ui-sdk"
        ? `${identity.formerLogicalId}-ui-sdk`
        : identity.formerLogicalId),
    canonicalSlug,
    canonicalTitle: identity.title,
    canonicalRegistryName: `${system}-${canonicalSlug}`,
    id: `${system}/${input.slug}` as const,
    registryName: `${system}-${input.slug}` as const,
    designSystem: system,
    slug: input.slug,
    title: input.title,
    description: input.description,
    category: input.category,
    previousCategory: input.previousCategory,
    status: input.status ?? "published",
    registry: {
      type: "registry:block" as const,
      ...(input.fileLayout && { fileLayout: input.fileLayout }),
      ...(input.unlisted ? { unlisted: true } : {}),
      dependencies: input.dependencies ?? [],
      registryDependencies: input.registryDependencies ?? [],
      files,
    },
  } satisfies BlockCatalogEntry;
}

function defineBaseBlock<const Slug extends string>(input: BlockInput<Slug>) {
  return defineBlock("base", input);
}

const headerOneConcept = {
  title: "Header One",
  description:
    "A responsive marketing header with account actions and an accessible mobile navigation dialog.",
  category: "header",
} as const;

const sharedBlockLogo = {
  source: "components/blocks/logo.tsx",
  target: "@components/blocks/logo.tsx",
  type: "registry:component",
  shared: true,
} satisfies RegistryFile;

const sharedBlockCodeViewer = {
  source: "components/code-block.tsx",
  target: "@components/blocks/code-block.tsx",
  type: "registry:component",
  shared: true,
} satisfies RegistryFile;

function legacyContentIllustrations(
  block: string,
  illustrations: readonly string[],
): RegistryFile[] {
  return illustrations.map((name) => ({
    source: `registry/illustrations/${name}.tsx`,
    target: `components/blocks/base/content/${block}-${name}-illustration.tsx`,
    type: "registry:component",
    legacyOnly: true,
  }));
}

export const blockCatalog = [
  defineBaseBlock({
    slug: "blog-section-one",
    title: "Blog Section One",
    description:
      "A semantic blog archive grouped by year, with aligned dates, useful metadata, and accessible row links.",
    category: "blog",
    dependencies: ["cn", "lucide-react"],
  }),
  defineBaseBlock({
    slug: "contact-section-one",
    title: "Contact Section One",
    description:
      "A contact directory that routes visitors to sales, support, community, documentation, and developer resources.",
    category: "contact",
    dependencies: ["lucide-react"],
  }),
  defineBaseBlock({
    slug: "contact-section-two",
    title: "Contact Section Two",
    description:
      "A split contact section with a consultation summary and detailed project inquiry form.",
    category: "contact",
  }),
  defineBaseBlock({
    slug: "contact-section-three",
    title: "Contact Section Three",
    description:
      "A compact project contact form paired with a concise service introduction.",
    category: "contact",
  }),
  defineBaseBlock({
    slug: "contact-section-four",
    title: "Contact Section Four",
    description:
      "A focused project-inquiry form with contact details and a large editorial heading.",
    category: "contact",
    registryDependencies: ["button", "input", "label", "textarea"],
  }),
  defineBaseBlock({
    slug: "content-section-one",
    title: "Content Section One",
    description:
      "A restrained principles section with a clear introduction and a responsive set of supporting ideas.",
    category: "features",
    previousCategory: "content",
    series: "three",
    dependencies: ["motion"],
    assets: legacyContentIllustrations("content-section-one", [
      "designed-for-focus",
      "fast-by-default",
      "flexible-at-scale",
    ]),
  }),
  defineBaseBlock({
    slug: "content-section-two",
    title: "Content Section Two",
    description:
      "An editorial product story with balanced copy, configurable local media, and optional caption metadata.",
    category: "product-showcase",
    previousCategory: "content",
    series: "three",
    dependencies: ["cn", "lucide-react"],
  }),
  defineBaseBlock({
    slug: "content-section-three",
    title: "Content Section Three",
    description:
      "A structured feature grid with one dominant narrative and two focused supporting ideas.",
    category: "interactive-features",
    previousCategory: "content",
    series: "three",
    dependencies: ["cn", "lucide-react", "motion"],
    assets: legacyContentIllustrations("content-section-three", [
      "release-workflow",
    ]),
  }),
  defineBaseBlock({
    slug: "content-section-four",
    title: "Content Section Four",
    description:
      "A workflow bento with a revision comparison, latency bars, and an activity matrix.",
    category: "bento-grid",
    previousCategory: "content",
    series: "three",
    dependencies: ["cn"],
    assets: legacyContentIllustrations("content-section-four", [
      "revision-cycles",
    ]),
  }),
  defineBaseBlock({
    slug: "content-section-five",
    title: "Content Section Five",
    description:
      "A sticky editorial narrative with a normal mobile flow and a sequence of image-led content panels.",
    category: "how-it-works",
    previousCategory: "content",
    series: "three",
    dependencies: ["cn", "lucide-react"],
  }),
  defineBaseBlock({
    slug: "cta-section-one",
    title: "CTA Section One",
    description:
      "A polished call to action with primary and secondary links for clear next steps.",
    category: "cta",
    dependencies: ["cn", "lucide-react"],
    registryDependencies: ["button"],
  }),
  defineBaseBlock({
    slug: "cta-section-two",
    title: "CTA Section Two",
    description:
      "A split call to action with primary and secondary actions over a signal-line field.",
    category: "cta",
    dependencies: ["cn"],
    registryDependencies: ["button"],
  }),
  defineBaseBlock({
    slug: "cta-section-three",
    title: "CTA Section Three",
    description:
      "A centered product call to action over a restrained fading dot field.",
    category: "cta",
    dependencies: ["cn"],
    registryDependencies: ["button"],
  }),
  defineBaseBlock({
    slug: "faq-section-one",
    title: "FAQ Section One",
    description:
      "A two-column FAQ layout with accessible accordion answers and a support prompt.",
    category: "faqs",
    registryDependencies: ["accordion"],
    sharedFiles: ["faq-section-one-questions.ts"],
  }),
  defineBaseBlock({
    slug: "faqs-section-two",
    title: "FAQs Section Two",
    description:
      "A centered FAQ section with accessible accordions and a follow-up contact link.",
    category: "faqs",
    registryDependencies: ["accordion"],
    sharedFiles: ["faqs-section-two-questions.ts"],
  }),
  defineBaseBlock({
    slug: "faq-section-three",
    title: "FAQ Section Three",
    description:
      "An editorial FAQ section with a large introduction and accessible accordion rows.",
    category: "faqs",
    registryDependencies: ["accordion"],
    sharedFiles: ["faq-section-three-questions.ts"],
  }),
  defineBaseBlock({
    slug: "feature-section-two",
    title: "Feature Section Two",
    description:
      "A keyboard-accessible workflow feature section with optional cycling and three interactive illustrations.",
    category: "features",
    implementation: "shadcn",
    dependencies: ["cn", "motion", "@base-ui/react"],
    sharedFiles: ["feature-section-two-shared.tsx"],
  }),
  defineBaseBlock({
    slug: "footer-section-one",
    title: "Footer Section One",
    description:
      "A multi-column product footer with social links and an email newsletter form.",
    category: "footer",
    dependencies: ["lucide-react"],
    registryDependencies: ["button"],
    sharedFiles: ["footer-section-one-logo.tsx"],
  }),
  defineBaseBlock({
    slug: "footer-section-two",
    title: "Footer Section Two",
    description:
      "A compact navigation footer with product links, social actions, and legal copy.",
    category: "footer",
    dependencies: ["lucide-react"],
    supportingFiles: ["footer-section-two-logo.tsx"],
  }),
  defineBaseBlock({
    slug: "forgot-password-one",
    title: "Forgot Password One",
    description:
      "A compact password-recovery card with email input, submit action, and return link.",
    category: "forgot-password",
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "input", "label"],
  }),
  defineBaseBlock({
    slug: "forgot-password-two",
    title: "Forgot Password Two",
    description:
      "A centered password-recovery form with a prominent heading and return action.",
    category: "forgot-password",
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "input", "label"],
  }),
  defineBaseBlock({
    slug: "forgot-password-three",
    title: "Forgot Password Three",
    description:
      "A left-aligned password-recovery form with concise guidance and navigation back.",
    category: "forgot-password",
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "input", "label"],
  }),
  defineBaseBlock({
    slug: "header-one",
    ...headerOneConcept,
    dependencies: ["lucide-react"],
    registryDependencies: ["button", "sheet"],
    implementation: "shadcn",
    assets: [sharedBlockLogo],
  }),
  defineBaseBlock({
    slug: "header-two",
    previewEstimate: { mobile: 66, tablet: 66, desktop: 66 },
    title: "Header Two",
    description:
      "A responsive marketing header with a bordered shell and animated mobile menu.",
    category: "header",
    dependencies: ["lucide-react", "motion"],
    registryDependencies: ["button"],
    assets: [sharedBlockLogo],
  }),
  defineBaseBlock({
    slug: "header-three",
    previewEstimate: { desktop: 322 },
    title: "Header Three",
    description:
      "A payment-product header with grouped navigation menus and a responsive mobile drawer.",
    category: "header",
    dependencies: ["cn", "lucide-react"],
    registryDependencies: ["button", "navigation-menu"],
    assets: [sharedBlockLogo],
  }),
  defineBaseBlock({
    slug: "header-four",
    previewEstimate: { desktop: 322 },
    title: "Header Four",
    description:
      "A responsive header with animated multi-level desktop and mobile navigation menus.",
    category: "header",
    dependencies: ["cn", "lucide-react", "motion"],
    registryDependencies: ["button", "navigation-menu"],
    sharedFiles: ["header-four-content.tsx"],
    assets: [sharedBlockLogo],
  }),
  defineBaseBlock({
    slug: "hero-section-one",
    series: "one",
    previewEstimate: {
      mobile: 740,
      tablet: 800,
      desktop: 920,
    },
    title: "Hero Section One",
    description:
      "A centered integration hero with responsive navigation, directional gradient borders, radial masking, and staggered blur-and-scale entrance animations.",
    category: "hero",
    collection: "marketing",
    implementation: "shadcn",
    dependencies: ["lucide-react", "motion"],
    registryDependencies: ["button"],
    fileLayout: "flat",
    supportingFiles: ["hero-section-one-header.tsx"],
  }),
  defineBaseBlock({
    slug: "hero-section-two",
    previewEstimate: { mobile: 1660, tablet: 1540, desktop: 1300 },
    title: "Hero Section Two",
    description:
      "A complete expense-workflow hero with responsive header, lead form, logo cloud, and supporting illustrations.",
    category: "hero",
    dependencies: ["cn", "lucide-react", "motion"],
    registryDependencies: ["button", "label", "navigation-menu"],
    supportingFiles: ["hero-section-two-header.tsx"],
    fileLayout: "flat",
    sharedFiles: ["hero-section-two-logo-cloud.tsx"],
  }),
  defineBaseBlock({
    slug: "hero-section-three",
    previewEstimate: { mobile: 990, tablet: 1420, desktop: 1440 },
    title: "Hero Section Three",
    description:
      "A motion-led hero with animated copy, grouped reveals, and its matching header.",
    category: "hero",
    dependencies: ["cn", "lucide-react", "motion"],
    registryDependencies: ["button"],
    supportingFiles: ["hero-section-three-header.tsx"],
    fileLayout: "flat",
    sharedFiles: ["hero-section-three-logo.tsx"],
  }),
  defineBaseBlock({
    slug: "logo-cloud-one",
    previewEstimate: { mobile: 702, tablet: 722, desktop: 762 },
    title: "Logo Cloud One",
    description:
      "A compact monochrome logo strip for customer or partner proof.",
    category: "logo-cloud",
  }),
  defineBaseBlock({
    slug: "logo-cloud-two",
    previewEstimate: { mobile: 702, tablet: 722, desktop: 762 },
    title: "Logo Cloud Two",
    description:
      "A compact partner logo strip using a mixed icon and wordmark collection.",
    category: "logo-cloud",
    dependencies: ["lucide-react"],
  }),
  defineBaseBlock({
    slug: "logo-cloud-three",
    title: "Logo Cloud Three",
    description:
      "A horizontally framed customer logo strip with restrained typography.",
    category: "logo-cloud",
  }),
  defineBaseBlock({
    slug: "logo-cloud-four",
    title: "Logo Cloud Four",
    description:
      "A large animated company grid with a prominent trust statement.",
    category: "logo-cloud",
    dependencies: ["cn", "motion"],
  }),
  defineBaseBlock({
    slug: "logo-cloud-five",
    title: "Logo Cloud Five",
    description:
      "A headline-led animated logo cloud with responsive brand cards.",
    category: "logo-cloud",
    dependencies: ["motion"],
  }),
  defineBaseBlock({
    slug: "pricing-section-one",
    previewEstimate: { mobile: 2060, tablet: 1570, desktop: 1035 },
    title: "Pricing Section One",
    description:
      "A responsive three-tier pricing section with a monthly and yearly billing switcher.",
    category: "pricing",
    dependencies: ["cn", "lucide-react", "motion"],
    registryDependencies: ["badge", "button", "card"],
    sharedFiles: [
      "pricing-section-one-content.ts",
      "pricing-section-one-animated-number.tsx",
    ],
  }),
  defineBaseBlock({
    slug: "sign-up-one",
    title: "Sign Up One",
    description:
      "A detailed account creation form with identity, password, consent, and sign-in actions.",
    category: "sign-up",
    dependencies: ["cn", "lucide-react"],
    registryDependencies: ["button", "input", "label"],
    sharedFiles: ["sign-up-one-logo.tsx"],
  }),
  defineBaseBlock({
    slug: "sign-up-two",
    title: "Sign Up Two",
    description:
      "A split-screen account creation flow with social sign-in, product benefits, and an animated visual.",
    category: "sign-up",
    dependencies: ["cn", "lucide-react", "shaders"],
    registryDependencies: ["button", "input", "label"],
    sharedFiles: ["sign-up-two-logo.tsx"],
  }),
  defineBaseBlock({
    slug: "stats-section-one",
    title: "Stats Section One",
    description:
      "An editorial row of adaptable example metrics with large animated numbers.",
    category: "stats",
    dependencies: ["cn", "motion"],
  }),
  defineBaseBlock({
    slug: "teams-section-one",
    title: "Teams Section One",
    description:
      "A grouped leadership and team directory with social links and empty-state handling.",
    category: "teams",
  }),
  defineBaseBlock({
    slug: "teams-section-two",
    title: "Teams Section Two",
    description:
      "A simple responsive team grid with names, roles, and portrait imagery.",
    category: "teams",
  }),
  defineBaseBlock({
    slug: "teams-section-three",
    title: "Teams Section Three",
    description:
      "A centered team directory with portrait cards, roles, and profile links.",
    category: "teams",
  }),
  defineBaseBlock({
    slug: "teams-section-four",
    title: "Teams Section Four",
    description:
      "A global-team recruiting section with portrait cards and role badges.",
    category: "teams",
    registryDependencies: ["badge"],
  }),
  defineBaseBlock({
    slug: "teams-section-five",
    title: "Teams Section Five",
    description:
      "A dark editorial team grid with role badges and portrait-led member cards.",
    category: "teams",
    registryDependencies: ["badge"],
  }),
  defineBaseBlock({
    slug: "testimonial-section-one",
    title: "Testimonial Section One",
    description:
      "A customer-story hero with proof badges, a featured quote, and success-story action.",
    category: "testimonials",
    dependencies: ["lucide-react"],
    registryDependencies: ["badge", "button"],
  }),
  defineBaseBlock({
    slug: "release-notice",
    title: "Release Notice",
    description:
      "A compact release notice that pairs an editorial update with an optional destination.",
    category: "announcement",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["button"],
  }),
  defineBaseBlock({
    slug: "release-archive-intro",
    title: "Release Archive Intro",
    description:
      "An editorial introduction for a release archive with a compact release index.",
    category: "secondary-hero",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["badge"],
  }),
  defineBaseBlock({
    slug: "toolchain-index",
    title: "Toolchain Index",
    description:
      "A wordmark index that groups compatible tools by their place in a release.",
    category: "logo-cloud",
    collection: "marketing",
    implementation: "shadcn",
  }),
  defineBaseBlock({
    slug: "review-lens",
    title: "Review Lens",
    description:
      "An accessible walkthrough of the evidence, approval and rollout views of a release.",
    category: "interactive-features",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["tabs"],
  }),
  defineBaseBlock({
    slug: "release-controls-grid",
    title: "Release Controls Grid",
    description:
      "An asymmetric grid featuring global reach, availability, connectivity, and growth.",
    category: "bento-grid",
    collection: "marketing",
    implementation: "independent",
  }),
  defineBaseBlock({
    slug: "deployment-inspector",
    title: "Deployment Inspector",
    description:
      "A deployment detail view that shows validation, review and rollout in one readable timeline.",
    category: "product-showcase",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["badge"],
  }),
  defineBaseBlock({
    slug: "release-sequence",
    title: "Release Sequence",
    description:
      "A plain-language sequence that shows how a revision moves from proposal to rollout.",
    category: "how-it-works",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["badge"],
  }),
  defineBaseBlock({
    slug: "integration-two",
    title: "Integration Two",
    description:
      "An integration map that shows what moves between source, build and incident tools.",
    category: "integrations",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["button"],
  }),
  defineBaseBlock({
    slug: "integration-one",
    title: "Integration One",
    description:
      "An integration map that shows what moves between source, build and incident tools.",
    category: "integrations",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["button"],
  }),
  defineBaseBlock({
    slug: "integration-three",
    title: "Integration Three",
    description:
      "A centered workspace preview with animated orbiting integration logos and a three-column feature layout.",
    category: "integrations",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: [],
  }),
  defineBaseBlock({
    slug: "code-demo-one",
    title: "Code Demo One",
    description:
      "A tabbed code example with syntax highlighting, line numbers and a copy control.",
    category: "code-demo",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["button", "tabs"],
    assets: [sharedBlockCodeViewer],
  }),
  defineBaseBlock({
    slug: "code-demo-two",
    title: "Code Demo Two",
    description:
      "A tabbed code example in a window-style viewer with syntax highlighting and a copy control.",
    category: "code-demo",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["button", "tabs"],
    assets: [sharedBlockCodeViewer],
  }),
  defineBaseBlock({
    slug: "release-metrics-ledger",
    title: "Release Metrics Ledger",
    description:
      "Three metrics paired with a segmented tracker, dotted map, and growth sparkline.",
    category: "stats",
    collection: "marketing",
    implementation: "independent",
  }),
  defineBaseBlock({
    slug: "stats-three",
    title: "Stats Three",
    description:
      "A globe-led layout with one prominent reach metric and supporting figures.",
    category: "stats",
    implementation: "independent",
  }),
  defineBaseBlock({
    slug: "release-methods-table",
    title: "Release Methods Table",
    description: "A criteria table for comparing manual and managed releases.",
    category: "comparison",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["badge"],
  }),
  defineBaseBlock({
    slug: "release-control-evidence",
    title: "Release Control Evidence",
    description:
      "A security overview that explains what each release control records and why it matters.",
    category: "security",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["button"],
  }),
  defineBaseBlock({
    slug: "release-dispatch",
    title: "Release Dispatch",
    description:
      "An editorial signup with native validation and explicit pending, success and error states.",
    category: "newsletter",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["button", "input", "label"],
  }),
  defineBaseBlock({
    slug: "release-practice-essay",
    title: "Release Practice Essay",
    description:
      "A readable editorial section with a separate margin note for the practical takeaway.",
    category: "content",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["button"],
  }),
  defineBaseBlock({
    slug: "engineering-field-notes",
    title: "Engineering Field Notes",
    description:
      "An editorial article index with a featured story and a compact reading list.",
    category: "blog",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["badge"],
  }),
  defineBaseBlock({
    slug: "investor-index",
    title: "Investor Index",
    description:
      "A roster for investor names, logo marks, relationships and optional links.",
    category: "investors",
    collection: "marketing",
    implementation: "shadcn",
    registryDependencies: ["button"],
  }),
  defineBaseBlock({
    slug: "open-role-index",
    title: "Open Role Index",
    description:
      "A compact job board that keeps team, location and the application path easy to scan.",
    category: "open-roles",
    collection: "marketing",
    implementation: "shadcn",
  }),
] as const satisfies readonly BlockCatalogEntry[];

type SdkBlockPart =
  | "accordion"
  | "badge"
  | "button"
  | "input"
  | "label"
  | "navigation-menu"
  | "pricing-card"
  | "textarea";

type SdkBlockCompanion = {
  parts: readonly SdkBlockPart[];
  files?: readonly string[];
};

const sdkBlockDependencies = [
  "@ui-sdk/core@0.1.0-beta.17",
  "@ui-sdk/react@0.1.0-beta.17",
];

function defineSdkBlock<
  const Slug extends (typeof blockCatalog)[number]["slug"],
>(slug: Slug, companion: SdkBlockCompanion) {
  const block = blockCatalog.find((entry) => entry.slug === slug);
  if (!block) throw new Error(`Unknown Base block: ${slug}`);

  const usesSdk = companion.parts.some(
    (part) =>
      part === "accordion" ||
      part === "button" ||
      part === "input" ||
      part === "navigation-menu",
  );
  const usesRecipes = companion.parts.some(
    (part) => part === "button" || part === "badge",
  );
  const dependencies = [
    ...new Set([
      ...block.registry.dependencies,
      "cn",
      ...(usesSdk ? sdkBlockDependencies : []),
      ...(companion.parts.includes("accordion") ? ["lucide-react"] : []),
      ...(usesRecipes ? ["class-variance-authority"] : []),
    ]),
  ];

  const variant = defineBaseBlock({
    slug: `${slug}-ui-sdk`,
    concept: slug,
    category: block.category,
    title: block.title,
    description: block.description,
    collection: block.collection,
    previewEstimate: block.previewEstimate,
    dependencies,
    implementation: "ui-sdk",
    supportingFiles: companion.files,
    fileLayout:
      "fileLayout" in block.registry ? block.registry.fileLayout : undefined,
  });

  variant.registry.files.push(
    ...block.registry.files.filter((file) => file.shared),
    ...companion.parts.map((part): RegistryFile => ({
      source: `registry/blocks/base/sdk/${part}.tsx`,
      target: `components/blocks/sdk/${part}.tsx`,
      type: "registry:component",
      shared: true,
    })),
  );
  return variant;
}

const sdkBlockVariants = [
  defineSdkBlock("header-one", { parts: ["button"] }),
  defineBaseBlock({
    slug: "feature-section-two-ui-sdk",
    concept: "feature-section-two",
    title: "Feature Section Two",
    description:
      "A keyboard-accessible workflow feature section with optional cycling and three interactive illustrations.",
    category: "features",
    implementation: "ui-sdk",
    dependencies: ["cn", "motion", ...sdkBlockDependencies],
    sharedFiles: ["feature-section-two-shared.tsx"],
  }),
  defineSdkBlock("contact-section-four", {
    parts: ["button", "input", "label", "textarea"],
  }),
  defineSdkBlock("cta-section-one", { parts: ["button"] }),
  defineSdkBlock("cta-section-two", { parts: ["button"] }),
  defineSdkBlock("cta-section-three", { parts: ["button"] }),
  defineSdkBlock("faq-section-one", { parts: ["accordion"] }),
  defineSdkBlock("faqs-section-two", { parts: ["accordion"] }),
  defineSdkBlock("faq-section-three", { parts: ["accordion"] }),
  defineSdkBlock("footer-section-one", { parts: ["button"] }),
  defineSdkBlock("forgot-password-one", {
    parts: ["button", "input", "label"],
  }),
  defineSdkBlock("forgot-password-two", {
    parts: ["button", "input", "label"],
  }),
  defineSdkBlock("forgot-password-three", {
    parts: ["button", "input", "label"],
  }),
  defineSdkBlock("header-two", { parts: ["button"] }),
  defineSdkBlock("header-three", { parts: ["button", "navigation-menu"] }),
  defineSdkBlock("header-four", { parts: ["button", "navigation-menu"] }),
  defineSdkBlock("hero-section-two", {
    parts: ["button", "label", "navigation-menu"],
    files: ["hero-section-two-header-ui-sdk.tsx"],
  }),
  defineSdkBlock("hero-section-three", {
    parts: ["button"],
    files: ["hero-section-three-header-ui-sdk.tsx"],
  }),
  defineSdkBlock("pricing-section-one", {
    parts: ["badge", "button", "pricing-card"],
  }),
  defineSdkBlock("sign-up-one", { parts: ["button", "input", "label"] }),
  defineSdkBlock("sign-up-two", { parts: ["button", "input", "label"] }),
  defineSdkBlock("teams-section-four", { parts: ["badge"] }),
  defineSdkBlock("teams-section-five", { parts: ["badge"] }),
  defineSdkBlock("testimonial-section-one", { parts: ["badge", "button"] }),
] as const;

export const blockImplementations = [
  ...blockCatalog,
  ...sdkBlockVariants,
] as const satisfies readonly BlockCatalogEntry[];

export type BlockId = (typeof blockImplementations)[number]["id"];

export const componentCatalog = [
  {
    id: "components/animated-numbers",
    collection: "custom",
    registryName: "animated-numbers",
    slug: "animated-numbers",
    gallery: { size: "compact" },
    title: "Animated Numbers",
    description:
      "An accessible number counter that animates into view with locale-aware formatting, prefixes, suffixes, decimals, delays, and reduced-motion support.",
    category: "interactive",
    status: "published",
    tags: ["animation", "motion", "numbers", "statistics", "accessibility"],
    usageExample:
      'import { AnimatedNumber } from \'@/components/navui/animated-numbers\'\n\nexport function Example() {\n  return (\n    <div className="flex gap-8 text-4xl font-semibold">\n      <AnimatedNumber value={38} suffix="%" />\n      <AnimatedNumber value={3.2} suffix="\u00d7" decimalPlaces={1} />\n      <AnimatedNumber value={125000} prefix="$" duration={1.4} />\n    </div>\n  )\n}',
    api: [
      {
        prop: "value",
        type: "number",
        default: "-",
        description:
          "The final numeric value displayed when the animation completes.",
      },
      {
        prop: "from",
        type: "number",
        default: "0",
        description:
          "The starting value used before the component enters the viewport.",
      },
      {
        prop: "prefix / suffix",
        type: "string / string",
        default: '"" / ""',
        description:
          "Text rendered immediately before or after the formatted number.",
      },
      {
        prop: "decimalPlaces",
        type: "number",
        default: "0",
        description: "The fixed minimum and maximum number of fraction digits.",
      },
      {
        prop: "duration / delay",
        type: "number / number",
        default: "1 / 0",
        description: "Animation duration and start delay in seconds.",
      },
      {
        prop: "locale",
        type: "string",
        default: '"en-US"',
        description:
          "Locale passed to Intl.NumberFormat for separators and decimal formatting.",
      },
      {
        prop: "...props",
        type: 'React.ComponentPropsWithoutRef<"span">',
        default: "-",
        description:
          "Native span attributes and className. Children are omitted because the formatted value is managed by the component.",
      },
    ],
    notes: [
      "The final formatted value is exposed to screen readers; intermediate animation frames are decorative. Respects reduced motion.",
    ],
    preview: "components/examples/animated-numbers.tsx",
    examples: [],
    provenance: {
      repository: "https://github.com/Navdeepannu/Portfolio",
      commit: "c4fcc26d0fb10293cf549398e331cb5cc7ec350c",
      path: "src/registry/components/animated-numbers/animated-numbers.tsx",
    },
    registry: {
      type: "registry:ui",
      dependencies: ["cn", "motion"],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/animated-numbers.tsx",
          target: "components/navui/animated-numbers.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/button",
    registryName: "button",
    slug: "button",
    category: "foundations",
    status: "published",
    tags: ["ui-sdk", "button", "accessibility"],
    preview: "components/examples/button.tsx",
    examples: [
      {
        id: "appearance",
        title: "Action hierarchy",
        description: "Give publishing and deleting their own action groups.",
        source: "components/examples/button-appearance.tsx",
        presentation: "compact",
      },
      {
        id: "sizes",
        title: "Sizes",
        source: "components/examples/button-sizes.tsx",
        presentation: "compact",
      },
      {
        id: "icons",
        title: "Icons",
        description:
          "Use a leading icon for a familiar action. Give icon-only buttons an accessible name with aria-label.",
        source: "components/examples/button-icons.tsx",
        presentation: "compact",
      },
      {
        id: "rounded",
        title: "Rounded",
        description: "Use rounded-full to give a specific action a pill shape.",
        source: "components/examples/button-rounded.tsx",
        presentation: "compact",
      },
      {
        id: "disabled",
        title: "Disabled",
        description: "Explain why an action is unavailable near the button.",
        source: "components/examples/button-disabled.tsx",
        presentation: "compact",
      },
      {
        id: "pending",
        title: "Pending action",
        description:
          "Return a Promise from onClick. UI SDK keeps focus on the button and ignores repeat presses while the save runs.",
        source: "components/examples/button-pending.tsx",
      },
      {
        id: "async",
        title: "Save and retry",
        description:
          "The first save simulates a connection error. Select Save changes again to retry.",
        source: "components/examples/button-async.tsx",
      },
      {
        id: "form",
        title: "Form actions",
        description:
          "This example uses NavUI Field and Input alongside native submit and reset actions.",
        source: "components/examples/button-form.tsx",
        presentation: "compact",
      },
      {
        id: "link",
        title: "Button as a link",
        description:
          "Pass an anchor to render for native link behavior. A trailing arrow signals navigation.",
        source: "components/examples/button-link.tsx",
        presentation: "compact",
      },
    ],
    title: "Button",
    description:
      "A neutral UI SDK action with native form behavior, pending feedback, and composable rendering.",
    usageExample:
      "import { Button } from '@/components/navui/button'\n\nexport function Example() {\n  return <Button>Save changes</Button>\n}",
    api: [
      {
        prop: "variant",
        type: '"default" | "secondary" | "outline" | "ghost" | "destructive" | "link"',
        description: "Semantic appearance.",
        default: '"default"',
      },
      {
        prop: "size",
        type: '"xs" | "sm" | "default" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon" | "icon-lg"',
        description:
          "Text buttons and square icon buttons use 24, 28, 32, or 40 pixels. The minimum target is 44 pixels on touch-first devices.",
        default: '"default"',
      },
    ],
    notes: [
      "UI SDK owns press, native form, pending, disabled, and render behavior. Icon-only controls require an accessible name.",
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/button.tsx",
          target: "components/navui/button.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/contribution-graph",
    collection: "custom",
    registryName: "contribution-graph",
    slug: "contribution-graph",
    gallery: { size: "wide" },
    title: "Contribution Graph",
    description:
      "A clean, accessible contribution calendar with built-in data normalization, keyboard navigation, day tooltips, and responsive latest-day visibility.",
    category: "data-display",
    status: "published",
    tags: [
      "data display",
      "analytics",
      "github",
      "accessibility",
      "responsive",
    ],
    usageExample:
      "import { ContributionGraph } from '@/components/navui/contribution-graph'\n\nexport function Example() {\n  return (\n    <ContributionGraph\n      aria-label=\"Project activity\"\n      data={{ days: [{ date: '2026-11-01', count: 3 }, { date: '2026-11-03', count: 7 }] }}\n    />\n  )\n}",
    api: [
      {
        prop: "data",
        type: "ContributionGraphData",
        default: "-",
        description:
          "Daily { date, count } values. Intensity, total, and date range are calculated when omitted.",
      },
      {
        prop: "emptyMessage",
        type: "string",
        default: "Contextual fallback message",
        description: "Message rendered when the daily data array is empty.",
      },
      {
        prop: "title / description",
        type: "string / string",
        default: "Contribution activity / -",
        description: "Visible heading with optional supporting context.",
      },
      {
        prop: "showHeader",
        type: "boolean",
        default: "true",
        description:
          "Hides the visible heading and total for compact embeds while preserving an accessible summary.",
      },
      {
        prop: "className / figure props",
        type: 'string / ComponentPropsWithoutRef<"figure">',
        default: "-",
        description:
          "Classes and native figure attributes, including aria-label, forwarded to the root.",
      },
    ],
    notes: [
      "Pass { date, count }; missing days and intensity are filled automatically.",
      "Use arrow keys, Home, and End to review individual days. Counts are named in text as well as shown by intensity. Empty data renders a fallback.",
    ],
    preview: "components/examples/contribution-graph.tsx",
    examples: [],
    provenance: {
      repository: "https://github.com/Navdeepannu/Portfolio",
      commit: "c4fcc26d0fb10293cf549398e331cb5cc7ec350c",
      path: "src/registry/components/contribution-graph/contribution-graph.tsx",
    },
    registry: {
      type: "registry:ui",
      dependencies: ["cn"],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/contribution-graph.tsx",
          target: "components/navui/contribution-graph.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/dialog",
    registryName: "dialog",
    slug: "dialog",
    category: "foundations",
    status: "published",
    tags: ["ui-sdk", "dialog", "accessibility"],
    preview: "components/examples/dialog.tsx",
    examples: [
      {
        id: "default",
        title: "Project details",
        source: "components/examples/dialog.tsx",
        presentation: "compact",
      },
      {
        id: "confirmation",
        title: "Confirm member removal",
        description:
          "Use UI SDK Alert Dialog to require a deliberate decision.",
        source: "components/examples/dialog-confirmation.tsx",
        presentation: "compact",
      },
      {
        id: "form",
        title: "Rename project",
        description: "Uses NavUI Field and Input with native form validation.",
        source: "components/examples/dialog-form.tsx",
        presentation: "compact",
      },
      {
        id: "async",
        title: "Generate a report",
        description:
          "The first attempt simulates a connection error. Retry to complete the report.",
        source: "components/examples/dialog-async.tsx",
        presentation: "compact",
      },
      {
        id: "scrollable",
        title: "Scrollable release checklist",
        description:
          "Keep the header and actions visible while the checklist scrolls.",
        source: "components/examples/dialog-scrollable.tsx",
        presentation: "compact",
      },
      {
        id: "controlled",
        title: "Controlled dialog",
        source: "components/examples/dialog-controlled.tsx",
        presentation: "compact",
      },
    ],
    title: "Dialog",
    description:
      "A focused modal for reviewing details, editing information, and confirming actions.",
    usageExample: `import { Button } from "@/components/navui/button";
import {
  Dialog, DialogBackdrop, DialogClose, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/navui/dialog";

export function ProjectDetails() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>View project</DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="grid gap-4">
        <DialogHeader>
          <DialogTitle>Launch dashboard</DialogTitle>
          <DialogDescription>The project is ready for release review.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
    api: [
      {
        prop: "DialogHeader / DialogFooter",
        type: "Native div props",
        default: "—",
        description:
          "Lay out the title and description together, and group footer actions with consistent spacing.",
      },
    ],
    notes: [
      "Give the dialog a clear title and include a visible close action. Icon-only close buttons need an accessible name.",
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/dialog.tsx",
          target: "components/navui/dialog.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/expandable-card",
    builtWith: ["dialog"],
    collection: "custom",
    registryName: "expandable-card",
    slug: "expandable-card",
    gallery: { size: "tall" },
    title: "Expandable Card",
    description:
      "A compound card-dialog component for composing a compact trigger and a fully custom expanded experience with shared-layout motion.",
    category: "interactive",
    status: "archived",
    tags: ["interactive", "motion", "animation", "card", "accessibility"],
    usageExample:
      'import {\n  ExpandableCard,\n  ExpandableCardBody,\n  ExpandableCardContent,\n  ExpandableCardDescription,\n  ExpandableCardHeader,\n  ExpandableCardTitle,\n  ExpandableCardTrigger,\n} from \'@/components/navui/expandable-card\'\n\nexport function Example() {\n  return (\n    <ExpandableCard>\n      <ExpandableCardTrigger>\n        <span className="block p-4">\n          <span className="font-medium">Smart automation</span>\n          <span className="mt-1 block text-sm text-muted-foreground">View workflow details</span>\n        </span>\n      </ExpandableCardTrigger>\n\n      <ExpandableCardContent>\n        <ExpandableCardHeader>\n          <ExpandableCardTitle>Smart automation</ExpandableCardTitle>\n          <ExpandableCardDescription>\n            Automate repetitive tasks without limiting the expanded layout.\n          </ExpandableCardDescription>\n        </ExpandableCardHeader>\n        <ExpandableCardBody>Your charts, forms, links, or any React content.</ExpandableCardBody>\n      </ExpandableCardContent>\n    </ExpandableCard>\n  )\n}',
    api: [
      {
        prop: "ExpandableCard",
        type: "UI SDK Dialog props",
        description:
          "Controlled/uncontrolled open state and cancelable onOpenChange(open, details).",
        default: "\u2014",
      },
      {
        prop: "ExpandableCardTrigger / Content",
        type: "UI SDK trigger/content props",
        description:
          "Card styling and shared-layout motion with SDK-owned dialog lifecycle. Content also takes showCloseButton, closeLabel, overlayClassName.",
        default: "\u2014",
      },
      {
        prop: "ExpandableCardMedia",
        type: "Motion span props",
        description:
          "Optional shared media paired by the root, disabled under reduced motion.",
        default: "\u2014",
      },
      {
        prop: "Header / Title / Description / Body / Footer / Close",
        type: "Composable part props",
        description:
          "Name and describe every dialog. Close uses SDK render and action.",
        default: "\u2014",
      },
    ],
    notes: [
      "SDK Dialog owns modal behavior, focus return, Escape, and presence. Motion only provides the paired card/media layout effect; reduced motion removes that effect.",
      "Breaking change: use SDK render, container and inline instead of Radix asChild, portalContainer and contained. Open callbacks receive SDK cancellation details.",
    ],
    preview: "components/examples/expandable-card.tsx",
    examples: [],
    provenance: {
      repository: "https://github.com/Navdeepannu/Portfolio",
      commit: "c4fcc26d0fb10293cf549398e331cb5cc7ec350c",
      path: "src/registry/components/expandable-card/expandable-card.tsx",
    },
    registry: {
      unlisted: true,
      type: "registry:ui",
      dependencies: [
        "cn",
        "lucide-react",
        "motion",
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
      ],
      registryDependencies: ["@navui/dialog"],
      files: [
        {
          source: "registry/components/expandable-card.tsx",
          target: "components/navui/expandable-card.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/keyboard-shortcut",
    collection: "custom",
    registryName: "keyboard-shortcut",
    slug: "keyboard-shortcut",
    gallery: { size: "compact" },
    title: "Keyboard Shortcut",
    description:
      "A keyboard shortcut display that reacts to each pressed key, triggers a callback when the full chord is held, and optionally plays key sounds.",
    category: "interactive",
    status: "archived",
    tags: [
      "keyboard",
      "shortcut",
      "command menu",
      "interaction",
      "accessibility",
    ],
    usageExample:
      "'use client'\n\nimport { KeyboardShortcut } from '@/components/navui/keyboard-shortcut'\n\nconst commandKeys = [\n  { key: 'Meta', label: '\u2318' },\n  { key: 'k', label: 'K' },\n]\n\nexport function NavbarShortcut({ onOpenCommand }: { onOpenCommand: () => void }) {\n  return (\n    <button onClick={onOpenCommand} className=\"flex items-center gap-3 rounded-lg border px-3 py-2\">\n      Open command menu\n      <KeyboardShortcut keys={commandKeys} onTrigger={onOpenCommand} />\n    </button>\n  )\n}\n\nexport function RaisedShortcut() {\n  return (\n    <KeyboardShortcut\n      keys={[\n        { key: 'Shift', label: '\u21e7' },\n        { key: 'p', label: 'P' },\n      ]}\n      sound=\"/sounds/key-press.mp3\"\n      keyClassName=\"size-10 rounded-md shadow-sm\"\n    />\n  )\n}",
    api: [
      {
        prop: "keys",
        type: "readonly KeyboardShortcutKey[]",
        default: "-",
        description:
          "The event.key values to match, with optional React labels for the visible Kbd keys.",
      },
      {
        prop: "onTrigger",
        type: "(event: KeyboardEvent) => void",
        default: "-",
        description:
          "Called once when every configured key is held; it can open a command menu or run any shortcut action.",
      },
      {
        prop: "sound / soundVolume",
        type: "string / number",
        default: "- / 0.5",
        description:
          "Optional audio URL and volume from 0 to 1. The sound plays as each matching key is pressed.",
      },
      {
        prop: "preventDefault",
        type: "boolean",
        default: "true",
        description:
          "Prevents the browser default only after the full shortcut is matched.",
      },
      {
        prop: "disabled",
        type: "boolean",
        default: "false",
        description:
          "Stops listening for the shortcut while preserving its visual presentation.",
      },
      {
        prop: "className",
        type: "string",
        default: "-",
        description: "Classes merged onto the Kbd group, such as a custom gap.",
      },
      {
        prop: "keyClassName / pressedKeyClassName",
        type: "string / string",
        default: "- / focus-ring treatment",
        description:
          "Classes applied to every key and to its active state. Use keyClassName for size-10 or raised shadows.",
      },
      {
        prop: "aria-label",
        type: "string",
        default: "Generated from keys",
        description: "Accessible name for the displayed shortcut group.",
      },
      {
        prop: "allowInEditable",
        type: "boolean",
        description:
          "Allow shortcuts inside inputs, textareas, selects and contenteditable.",
        default: "false",
      },
    ],
    notes: [
      "Uses the public SDK matchesShortcut helper for exact modifier chords. Editable fields and IME composition are ignored by default; allowInEditable is an explicit opt-in. Listeners are removed on unmount.",
    ],
    preview: "components/examples/keyboard-shortcut.tsx",
    examples: [
      {
        id: "with-sound",
        title: "With sound",
        description:
          "Optional key feedback using a local demonstration audio asset.",
        source: "components/examples/keyboard-shortcut-with-sound.tsx",
      },
    ],
    provenance: {
      repository: "https://github.com/Navdeepannu/Portfolio",
      commit: "c4fcc26d0fb10293cf549398e331cb5cc7ec350c",
      path: "src/registry/components/keyboard-shortcut/keyboard-shortcut.tsx",
    },
    registry: {
      unlisted: true,
      type: "registry:ui",
      dependencies: ["cn", "@ui-sdk/core@0.1.0-beta.17"],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/keyboard-shortcut.tsx",
          target: "components/navui/keyboard-shortcut.tsx",
          type: "registry:ui",
        },
        {
          source: "components/ui/kbd.tsx",
          target: "components/ui/kbd.tsx",
          type: "registry:ui",
          shared: true,
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/magnetic-button",
    builtWith: ["button"],
    collection: "custom",
    registryName: "magnetic-button",
    slug: "magnetic-button",
    gallery: { size: "compact" },
    title: "Magnetic Button",
    description:
      "A shadcn-compatible button that subtly follows the cursor using spring-based motion.",
    category: "buttons",
    status: "published",
    tags: ["interactive", "motion", "cursor", "animation"],
    usageExample:
      'import { MagneticButton } from \'@/components/navui/magnetic-button\'\n\nexport function Example() {\n  return <MagneticButton movement={8} variant="outline" render={<a href="/docs" />}>Documentation</MagneticButton>\n}',
    api: [
      {
        prop: "movement",
        type: "number",
        default: "6",
        description:
          "How far (in px) the button drifts toward the cursor on hover.",
      },
      {
        prop: "wrapperClassName",
        type: "string",
        default: "-",
        description:
          "Classes applied to the animated wrapper without changing button styles.",
      },
      {
        prop: "springOptions",
        type: "SpringOptions",
        default: "{ stiffness: 180, damping: 10, mass: 0.5 }",
        description:
          "Custom Motion spring configuration for cursor movement and settling.",
      },
      {
        prop: "...props",
        type: "React.ComponentProps<typeof Button>",
        default: "-",
        description:
          "The complete shadcn Button API, including variant, size, render, refs, event handlers, disabled, and native button props.",
      },
    ],
    notes: [
      "Pointer enhancement over canonical NavUI Button. Disabled and reduced-motion states return the wrapper to its origin.",
      "Breaking change: use render instead of asChild. Button callbacks, refs, form props, pending, and disabled semantics use the installed SDK.",
    ],
    preview: "components/examples/magnetic-button.tsx",
    examples: [],
    provenance: {
      repository: "https://github.com/Navdeepannu/Portfolio",
      commit: "c4fcc26d0fb10293cf549398e331cb5cc7ec350c",
      path: "src/registry/components/magnetic-button/magnetic-button.tsx",
    },
    registry: {
      type: "registry:ui",
      dependencies: [
        "cn",
        "motion",
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
      ],
      registryDependencies: ["@navui/button"],
      files: [
        {
          source: "registry/components/magnetic-button.tsx",
          target: "components/navui/magnetic-button.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/proximity-nav",
    collection: "custom",
    registryName: "proximity-nav",
    slug: "proximity-nav",
    gallery: { size: "tall" },
    title: "Proximity Nav",
    description:
      "A route-aware sidebar navigation whose guide lines stretch toward the pointer, with controlled active state and a navigation-free preview mode.",
    category: "interactive",
    status: "published",
    tags: ["interactive", "navigation", "docs", "motion", "accessibility"],
    usageExample:
      "import { ProximityNav } from '@/components/navui/proximity-nav'\n\nconst items = [\n  { title: 'Introduction', href: '/docs/introduction' },\n  { title: 'Installation', href: '/docs/installation' },\n  { title: 'Components', href: '/docs/components' },\n]\n\nexport function DocsSidebar() {\n  return <ProximityNav items={items} label=\"Documentation\" />\n}",
    api: [
      {
        prop: "items",
        type: "readonly ProximityNavItem[]",
        default: "-",
        description:
          "Navigation entries containing a title and destination href.",
      },
      {
        prop: "activeHref",
        type: "string",
        default: "defaultActiveHref / first item",
        description:
          "Controlled active destination. When omitted, selection starts at defaultActiveHref or the first item.",
      },
      {
        prop: "defaultActiveHref",
        type: "string",
        default: "First item href",
        description:
          "Initial active destination for the navigation-free, uncontrolled preview mode.",
      },
      {
        prop: "preventNavigation",
        type: "boolean",
        default: "false",
        description:
          "Prevents route changes and prefetching so clicks can demonstrate active state in an embedded preview.",
      },
      {
        prop: "onActiveHrefChange",
        type: "(href: string) => void",
        default: "-",
        description:
          "Called when an item is selected, for controlled state, analytics, or custom navigation behavior.",
      },
      {
        prop: "label",
        type: "string",
        default: '"Navigation"',
        description: "Accessible label for the nav landmark.",
      },
      {
        prop: "className",
        type: "string",
        default: "-",
        description: "Classes merged onto the navigation container.",
      },
    ],
    notes: [
      "Framework-independent native links. Pass activeHref from your router for route tracking. preventNavigation demonstrates local selection. Pointer and focus effects respect reduced motion.",
    ],
    preview: "components/examples/proximity-nav.tsx",
    examples: [],
    provenance: {
      repository: "https://github.com/Navdeepannu/Portfolio",
      commit: "c4fcc26d0fb10293cf549398e331cb5cc7ec350c",
      path: "src/registry/components/proximity-nav/proximity-nav.tsx",
    },
    registry: {
      type: "registry:ui",
      dependencies: ["cn", "motion"],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/proximity-nav.tsx",
          target: "components/navui/proximity-nav.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/rail-nav",
    collection: "custom",
    registryName: "rail-nav",
    slug: "rail-nav",
    gallery: { size: "tall" },
    title: "Rail Nav",
    description:
      "A compact motion rail that preserves its line-to-link reveal while supporting anchors, application routes, custom observer targets, and controlled state.",
    category: "interactive",
    status: "published",
    tags: ["interactive", "navigation", "docs", "motion", "accessibility"],
    usageExample:
      "import { RailNav } from '@/components/navui/rail-nav'\n\nconst items = [\n  { label: 'Introduction', href: '#introduction' },\n  { label: 'Installation', href: '#installation' },\n  { label: 'Usage', href: '#usage' },\n]\n\nexport function Example() {\n  return (\n    <RailNav\n      items={items}\n      label=\"On this page\"\n      className=\"fixed top-28 right-8\"\n    />\n  )\n}",
    api: [
      {
        prop: "RailNav",
        type: 'React.ComponentProps<"aside"> & RailNavProps',
        default: "trackActive: true; defaultExpanded: false",
        description:
          "Responsive rail with native aside props, the original reveal motion, and controlled active/expanded state.",
      },
      {
        prop: "items",
        type: "readonly RailNavItem[]",
        default: "-",
        description:
          "Navigation entries with React labels, any link href, optional heading depth, tracking targets, classes, and click handlers.",
      },
      {
        prop: "value / defaultValue / onValueChange",
        type: "string / string / (value: string) => void",
        default: "First item href",
        description:
          "Controlled or uncontrolled active navigation value for anchors and application routes.",
      },
      {
        prop: "expanded / defaultExpanded / onExpandedChange",
        type: "boolean / boolean / (expanded: boolean) => void",
        default: "false",
        description:
          "Controlled or uncontrolled expansion without changing the original hover and focus animation.",
      },
      {
        prop: "trackActive / observerOptions",
        type: "boolean / IntersectionObserverInit",
        default: "true / tuned viewport margins",
        description:
          "Optional section tracking with configurable IntersectionObserver behavior and per-item selectors.",
      },
      {
        prop: "preventNavigation",
        type: "boolean",
        default: "false",
        description:
          "Keeps selection local for embedded previews while preserving controlled active state.",
      },
      {
        prop: "touchToggle",
        type: "boolean",
        default: "false",
        description:
          "Adds a compact explicit disclosure control for touch-first layouts.",
      },
    ],
    notes: [
      "Hover or keyboard focus expands the rail. Native anchors, controlled selection, optional scroll tracking, and reduced motion are preserved. Items without depth keep the original indicator lengths. Responsive visibility is left to the consumer.",
    ],
    preview: "components/examples/rail-nav-compact.tsx",
    examples: [
      {
        id: "scroll-tracking",
        title: "Scroll tracking",
        description:
          "A longer document with native anchor links and observed sections.",
        source: "components/examples/rail-nav.tsx",
      },
    ],
    provenance: {
      repository: "https://github.com/Navdeepannu/Portfolio",
      commit: "c4fcc26d0fb10293cf549398e331cb5cc7ec350c",
      path: "src/registry/components/rail-nav/rail-nav.tsx",
    },
    registry: {
      type: "registry:ui",
      dependencies: ["@radix-ui/react-use-controllable-state", "cn", "motion"],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/rail-nav.tsx",
          target: "components/navui/rail-nav.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/tabs",
    registryName: "tabs",
    slug: "tabs",
    category: "foundations",
    status: "published",
    tags: ["ui-sdk", "tabs", "accessibility"],
    preview: "components/examples/tabs.tsx",
    examples: [
      {
        id: "default",
        title: "Project sections",
        source: "components/examples/tabs.tsx",
        presentation: "compact",
      },
      {
        id: "underline",
        title: "Underline tabs",
        source: "components/examples/tabs-underline.tsx",
        presentation: "compact",
      },
      {
        id: "icons",
        title: "Inbox folders with icons",
        description: "This example uses Lucide icons.",
        source: "components/examples/tabs-icons.tsx",
        presentation: "compact",
      },
      {
        id: "variants",
        title: "Vertical workspace settings",
        source: "components/examples/tabs-variants.tsx",
        presentation: "compact",
      },
      {
        id: "disabled",
        title: "Disabled billing tab",
        source: "components/examples/tabs-disabled.tsx",
        presentation: "compact",
      },
      {
        id: "controlled",
        title: "Controlled review queue",
        description:
          "Use NavUI Button to select a view from outside the tab list.",
        source: "components/examples/tabs-controlled.tsx",
        presentation: "compact",
      },
      {
        id: "settings",
        title: "Interactive project settings",
        description:
          "This example uses NavUI Field, Input, Switch, and Button.",
        source: "components/examples/tabs-settings.tsx",
        presentation: "compact",
      },
    ],
    title: "Tabs",
    description:
      "Switch between related views with filled or underline tabs in either orientation.",
    usageExample: `import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@/components/navui/tabs";

export function ProjectTabs() {
  return (
    <Tabs defaultValue="overview">
      <TabsList variant="underline" aria-label="Project">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="activity">Activity</TabsTab>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="overview">The dashboard is ready for review.</TabsPanel>
      <TabsPanel value="activity">The staging build passed its checks.</TabsPanel>
    </Tabs>
  );
}`,
    api: [
      {
        prop: "TabsList variant",
        type: '"filled" | "underline"',
        default: '"filled"',
        description:
          "Sets the tab list’s visual treatment. An optional TabsIndicator follows the selected tab in either orientation.",
      },
    ],
    notes: [
      "Give the list an accessible name and mark decorative tab icons aria-hidden.",
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/tabs.tsx",
          target: "components/navui/tabs.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/field",
    registryName: "field",
    slug: "field",
    title: "Field",
    description:
      "Connect form controls to labels, supporting text, and validation feedback.",
    category: "forms",
    status: "published",
    tags: ["ui-sdk", "forms", "field", "accessibility"],
    usageExample: `import { Field, FieldDescription, FieldLabel } from "@/components/navui/field";
import { Input } from "@/components/navui/input";

export function ReportEmail() {
  return (
    <Field name="email">
      <FieldLabel>Report email</FieldLabel>
      <Input type="email" autoComplete="email" />
      <FieldDescription>Weekly activity reports go to this address.</FieldDescription>
    </Field>
  );
}`,
    api: [],
    notes: [
      "Use one control per Field so the label, description, and errors describe the same input.",
      "Group related controls with FieldSet and a FieldLegend that names the group.",
    ],
    preview: "components/examples/field.tsx",
    examples: [
      {
        id: "label",
        title: "With a label",
        description: "Click the label to focus the input.",
        source: "components/examples/field-label.tsx",
        presentation: "compact",
      },
      {
        id: "description",
        title: "With supporting text",
        description:
          "FieldDescription tells people how their email address will be used.",
        source: "components/examples/field.tsx",
        presentation: "compact",
      },
      {
        id: "required",
        title: "Required field",
        description:
          "Set required on the input and call it out in the visible label.",
        source: "components/examples/field-required.tsx",
        presentation: "compact",
      },
      {
        id: "states",
        title: "Validation feedback",
        description:
          "Select Validate to see FieldError respond to the browser’s email constraint. This example also uses NavUI Button.",
        source: "components/examples/field-states.tsx",
        presentation: "compact",
      },
      {
        id: "report-settings",
        title: "Report settings form",
        description:
          "Set a delivery schedule, choose what to include, and save or reset the form. This example uses NavUI Input, Select, Checkbox, Switch, Button, and Lucide icons.",
        source: "components/examples/field-form.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/field.tsx",
          target: "components/navui/field.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/input",
    registryName: "input",
    slug: "input",
    title: "Input",
    description:
      "A native input that pairs with Field and matches Button’s four control sizes.",
    category: "forms",
    status: "published",
    tags: ["ui-sdk", "forms", "input", "accessibility"],
    usageExample: `import { Input } from "@/components/navui/input";

export function WorkEmail() {
  return (
    <Input
      name="email"
      aria-label="Work email"
      type="email"
      autoComplete="email"
      placeholder="you@example.com"
    />
  );
}`,
    api: [
      {
        prop: "controlSize",
        type: '"xs" | "sm" | "default" | "lg" | "icon"',
        default: '"default"',
        description:
          "Sets the input height to 24, 28, 32, or 40 pixels. Match Button and SelectTrigger’s size prop to align them. The native numeric size attribute remains available.",
      },
    ],
    notes: [
      "Give each input a visible label where possible. A placeholder is only a hint.",
      "Use readOnly for values people may need to focus, copy, or submit. Use disabled to exclude a control from keyboard navigation and form submission.",
    ],
    preview: "components/examples/input.tsx",
    examples: [
      {
        id: "default",
        title: "Default input",
        source: "components/examples/input.tsx",
        presentation: "compact",
      },
      {
        id: "sizes",
        title: "Sizes",
        description:
          "Pair Input’s controlSize with NavUI Button’s size to align both controls.",
        source: "components/examples/input-sizes.tsx",
        presentation: "compact",
      },
      {
        id: "types",
        title: "Native input types",
        description:
          "Email, URL, telephone, and number inputs keep their native keyboards and controls. This example uses NavUI Field for labels.",
        source: "components/examples/input-types.tsx",
        presentation: "compact",
      },
      {
        id: "states",
        title: "Disabled and read-only",
        description:
          "Tab to the read-only value to select and copy it. Both inputs use NavUI Field for their labels.",
        source: "components/examples/input-states.tsx",
        presentation: "compact",
      },
      {
        id: "action",
        title: "With an action button",
        description:
          "Rename the project by pressing Enter or selecting Rename. The example uses NavUI Field and Button.",
        source: "components/examples/input-action.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/input.tsx",
          target: "components/navui/input.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/select",
    registryName: "select",
    slug: "select",
    title: "Select",
    description:
      "Composable typed single and multiple selection with SDK keyboard and form behavior.",
    category: "forms",
    status: "published",
    tags: ["ui-sdk", "forms", "select", "accessibility"],
    usageExample:
      '"use client";\nimport {\n  Select,\n  SelectTrigger,\n  SelectValue,\n  SelectContent,\n  SelectGroup,\n  SelectItem,\n  SelectItemIndicator,\n} from "@/components/navui/select";\nimport {\n  Field,\n  FieldLabel,\n} from "@/components/navui/field";\nimport { CheckIcon, ChevronDownIcon } from "lucide-react";\nconst regions = ["Canada", "Europe", "United States"];\nexport default function Example() {\n  return (\n    <Field className="w-full max-w-sm p-6">\n      <FieldLabel>Region</FieldLabel>\n      <Select items={regions} defaultValue="Canada">\n        <SelectTrigger>\n          <SelectValue />\n          <ChevronDownIcon aria-hidden="true" />\n        </SelectTrigger>\n        <SelectContent sideOffset={6}>\n          <SelectGroup>\n            {regions.map((value) => (\n              <SelectItem key={value} value={value}>\n                {value}\n                <SelectItemIndicator>\n                  <CheckIcon aria-hidden="true" />\n                </SelectItemIndicator>\n              </SelectItem>\n            ))}\n          </SelectGroup>\n        </SelectContent>\n      </Select>\n    </Field>\n  );\n}\n',
    api: [
      {
        prop: "size",
        type: '"xs" | "sm" | "default" | "lg" | "icon"',
        default: '"default"',
        description:
          "Set on SelectTrigger to match Button and Input at 24, 28, 32, or 40 pixels.",
      },
    ],
    notes: [
      "Use a visible associated label. Field wires labels, descriptions and visible errors without manual IDs.",
      "Validation policy belongs to the consuming form. Reset is native; controlled controls reset their state in the consuming form.",
      "Styles use neutral semantic tokens. Motion is CSS only and gated by prefers-reduced-motion.",
    ],
    preview: "components/examples/select.tsx",
    examples: [
      {
        id: "states",
        title: "Report export options",
        description:
          "Choose a workspace and multiple export formats. Reset restores the original selection. This example uses NavUI Field and Button.",
        source: "components/examples/select-states.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/select.tsx",
          target: "components/navui/select.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/checkbox",
    registryName: "checkbox",
    slug: "checkbox",
    title: "Checkbox",
    description:
      "A styled checkbox with checked, mixed, required and native form states.",
    category: "forms",
    status: "published",
    tags: ["ui-sdk", "forms", "checkbox", "accessibility"],
    usageExample: `import { Checkbox } from "@/components/navui/checkbox";
import { Field, FieldLabel } from "@/components/navui/field";

export function DeploymentNotifications() {
  return (
    <Field name="deployments" className="min-h-8 flex-row items-center gap-3 pointer-coarse:min-h-11">
      <Checkbox value="enabled" />
      <FieldLabel>Deployment notifications</FieldLabel>
    </Field>
  );
}`,
    api: [],
    notes: [
      "Use a visible label and place supporting text in FieldDescription.",
      "Use UI SDK’s parent checkbox to expose mixed state and select the group with one action.",
    ],
    preview: "components/examples/checkbox.tsx",
    examples: [
      {
        id: "default",
        title: "Default",
        source: "components/examples/checkbox.tsx",
        presentation: "compact",
      },
      {
        id: "description",
        title: "With a description",
        source: "components/examples/checkbox-description.tsx",
        presentation: "compact",
      },
      {
        id: "disabled",
        title: "Disabled",
        source: "components/examples/checkbox-disabled.tsx",
        presentation: "compact",
      },
      {
        id: "indeterminate",
        title: "Select all and mixed state",
        description:
          "Click Select all sections or change an individual selection.",
        source: "components/examples/checkbox-indeterminate.tsx",
        presentation: "compact",
      },
      {
        id: "multiple",
        title: "Notification channels",
        source: "components/examples/checkbox-multiple.tsx",
        presentation: "compact",
      },
      {
        id: "states",
        title: "Required checkbox in a form",
        description: "Uses NavUI Button to submit or reset the form.",
        source: "components/examples/checkbox-states.tsx",
        presentation: "compact",
      },
      {
        id: "card",
        title: "Selectable cards",
        description: "Click anywhere on a card to select an export format.",
        source: "components/examples/checkbox-card.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
        "lucide-react",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/checkbox.tsx",
          target: "components/navui/checkbox.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/switch",
    registryName: "switch",
    slug: "switch",
    title: "Switch",
    description:
      "A compact on/off setting with labelled, disabled and native form behavior.",
    category: "forms",
    status: "published",
    tags: ["ui-sdk", "forms", "switch", "accessibility"],
    usageExample: `import { Switch } from "@/components/navui/switch";
import { Field, FieldLabel } from "@/components/navui/field";

export function EmailNotifications() {
  return (
    <Field name="notifications" className="min-h-8 flex-row items-center gap-3 pointer-coarse:min-h-11">
      <FieldLabel>Email notifications</FieldLabel>
      <Switch value="enabled" />
    </Field>
  );
}`,
    api: [],
    notes: ["Use a visible label that describes the setting in both states."],
    preview: "components/examples/switch.tsx",
    examples: [
      {
        id: "default",
        title: "Default",
        source: "components/examples/switch.tsx",
        presentation: "compact",
      },
      {
        id: "description",
        title: "With a description",
        source: "components/examples/switch-description.tsx",
        presentation: "compact",
      },
      {
        id: "states",
        title: "Disabled",
        source: "components/examples/switch-states.tsx",
        presentation: "compact",
      },
      {
        id: "controlled",
        title: "Controlled setting",
        source: "components/examples/switch-controlled.tsx",
        presentation: "compact",
      },
      {
        id: "settings",
        title: "Workspace preferences",
        source: "components/examples/switch-settings.tsx",
        presentation: "compact",
      },
      {
        id: "async",
        title: "Saving a preference",
        description:
          "The first attempt simulates a connection error. Toggle again to retry.",
        source: "components/examples/switch-async.tsx",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/switch.tsx",
          target: "components/navui/switch.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/textarea",
    registryName: "textarea",
    slug: "textarea",
    title: "Textarea",
    description:
      "A native multiline control for messages, notes, and descriptions.",
    category: "forms",
    status: "published",
    tags: ["ui-sdk", "forms", "accessibility"],
    usageExample:
      'import { Textarea } from "@/components/navui/textarea";\n\nexport default function Example() {\n  return (\n    <Textarea\n      aria-label="Message"\n      placeholder="Write a message…"\n      className="w-full max-w-sm"\n    />\n  );\n}\n',
    api: [],
    notes: [
      "Name the textarea with FieldLabel or aria-label. Install NavUI Field and Button for the composed examples.",
      "Native rows, maxLength, required, autoResize, render, and change cancellation use the inherited SDK API.",
    ],
    preview: "components/examples/textarea.tsx",
    examples: [
      {
        id: "default",
        title: "Default",
        source: "components/examples/textarea.tsx",
        presentation: "compact",
      },
      {
        id: "field",
        title: "Label and auto resize",
        source: "components/examples/textarea-field.tsx",
        presentation: "compact",
      },
      {
        id: "validation",
        title: "Validation, disabled, and read-only",
        source: "components/examples/textarea-validation.tsx",
        presentation: "compact",
      },
      {
        id: "count",
        title: "Character count",
        source: "components/examples/textarea-count.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/textarea.tsx",
          target: "components/navui/textarea.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/radio-group",
    registryName: "radio-group",
    slug: "radio-group",
    title: "Radio Group",
    description:
      "Visible single-choice options with keyboard navigation and native form participation.",
    category: "forms",
    status: "published",
    tags: ["ui-sdk", "forms", "accessibility"],
    usageExample:
      '"use client";\nimport { Radio, RadioGroup } from "@/components/navui/radio-group";\nimport { FieldSet, FieldLegend } from "@/components/navui/field";\nimport { useId } from "react";\n\nexport default function Example() {\n  const id = useId();\n  return (\n    <FieldSet className="w-full max-w-sm">\n      <FieldLegend id={id}>Notification frequency</FieldLegend>\n      <RadioGroup name="frequency" aria-labelledby={id} defaultValue="Daily">\n        {["Instant", "Daily", "Weekly"].map((value) => (\n          <label\n            key={value}\n            className="flex min-h-11 w-fit items-center gap-3 text-[13px]"\n          >\n            <Radio value={value} />\n            {value}\n          </label>\n        ))}\n      </RadioGroup>\n    </FieldSet>\n  );\n}\n',
    api: [],
    notes: [
      "Use FieldSet and FieldLegend to name related choices. Each radio needs its own accessible label. Install NavUI Field for these examples.",
      "Arrow keys select enabled options. Read-only groups keep their value submitted; disabled groups submit nothing.",
    ],
    preview: "components/examples/radio-group.tsx",
    examples: [
      {
        id: "default",
        title: "Default",
        source: "components/examples/radio-group.tsx",
        presentation: "compact",
      },
      {
        id: "horizontal",
        title: "Horizontal layout",
        source: "components/examples/radio-group-horizontal.tsx",
        presentation: "compact",
      },
      {
        id: "description",
        title: "Descriptive options",
        source: "components/examples/radio-group-description.tsx",
        presentation: "compact",
      },
      {
        id: "cards",
        title: "Selectable cards",
        source: "components/examples/radio-group-cards.tsx",
        presentation: "compact",
      },
      {
        id: "states",
        title: "Invalid, disabled, and read-only",
        source: "components/examples/radio-group-states.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/radio-group.tsx",
          target: "components/navui/radio-group.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/combobox",
    registryName: "combobox",
    slug: "combobox",
    title: "Combobox",
    description:
      "Search an option collection and select one or several values.",
    category: "forms",
    status: "published",
    tags: ["ui-sdk", "forms", "accessibility"],
    usageExample:
      '"use client";\nimport {\n  Combobox,\n  ComboboxLabel,\n  ComboboxInput,\n  ComboboxTrigger,\n  ComboboxContent,\n  ComboboxEmpty,\n  ComboboxList,\n  ComboboxItem,\n  ComboboxItemIndicator,\n} from "@/components/navui/combobox";\nimport { CheckIcon, ChevronDownIcon } from "lucide-react";\n\nconst frameworks = [\n  "Next.js",\n  "Astro",\n  "SvelteKit",\n  "Nuxt",\n  "React Router",\n  "SolidStart",\n];\nexport default function Example() {\n  return (\n    <div className="flex w-full max-w-sm flex-col gap-1.5">\n      <Combobox items={frameworks} name="framework">\n        <ComboboxLabel>Framework</ComboboxLabel>\n        <div className="flex gap-2">\n          <ComboboxInput placeholder="Search frameworks…" />\n          <ComboboxTrigger aria-label="Show frameworks">\n            <ChevronDownIcon aria-hidden="true" />\n          </ComboboxTrigger>\n        </div>\n        <ComboboxContent sideOffset={6}>\n          <ComboboxEmpty>No frameworks found.</ComboboxEmpty>\n          <ComboboxList>\n            {(state) =>\n              state.items\n                .filter((entry) => typeof entry === "string")\n                .map((value) => (\n                  <ComboboxItem key={value} value={value}>\n                    {value}\n                    <ComboboxItemIndicator keepMounted>\n                      <CheckIcon aria-hidden="true" />\n                    </ComboboxItemIndicator>\n                  </ComboboxItem>\n                ))\n            }\n          </ComboboxList>\n        </ComboboxContent>\n      </Combobox>\n    </div>\n  );\n}\n',
    api: [],
    notes: [
      "Name the input with ComboboxLabel or FieldLabel. Install NavUI Field and Lucide icons for the composed examples.",
      "Pass items to the root for server-rendered labels, then render styled ComboboxItem parts from the list’s filtered state.items. Items, filtering, focus, selection, and popup presence belong to UI SDK.",
      "Arrow keys move through enabled options; Enter selects and Escape closes. Multiple selection supports chips and keyboard removal.",
    ],
    preview: "components/examples/combobox.tsx",
    examples: [
      {
        id: "default",
        title: "Searchable selection",
        source: "components/examples/combobox.tsx",
        presentation: "compact",
      },
      {
        id: "multiple",
        title: "Multiple selection",
        source: "components/examples/combobox-multiple.tsx",
        presentation: "compact",
      },
      {
        id: "states",
        title: "Empty results, disabled options, and validation",
        source: "components/examples/combobox-states.tsx",
        presentation: "compact",
      },
      {
        id: "collection",
        title: "Larger option collection",
        source: "components/examples/combobox-collection.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/combobox.tsx",
          target: "components/navui/combobox.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/popover",
    registryName: "popover",
    slug: "popover",
    title: "Popover",
    description:
      "A compact floating surface for focused settings and contextual editing.",
    category: "overlays",
    status: "published",
    tags: ["ui-sdk", "overlay", "accessibility", "popover"],
    usageExample:
      'import { Button } from "@/components/navui/button";\nimport { Popover, PopoverTrigger, PopoverContent, PopoverTitle, PopoverDescription } from "@/components/navui/popover";\n\nexport function Preferences() {\n  return <Popover>\n    <PopoverTrigger render={<Button variant="outline" />}>Preferences</PopoverTrigger>\n    <PopoverContent><PopoverTitle>Preferences</PopoverTitle><PopoverDescription>Choose how your workspace looks.</PopoverDescription></PopoverContent>\n  </Popover>;\n}',
    api: [],
    notes: [
      "Name interactive content with PopoverTitle and keep its description concise. SDK owns focus entry, Escape, positioning and focus return.",
      "Compose triggers and close controls with Button using render. All examples use NavUI Button; preferences also use Field and Switch.",
      "Content defaults to a 6px gap and start alignment. Its origin-aware transition follows SDK presence and is disabled under reduced motion.",
    ],
    preview: "components/examples/popover.tsx",
    examples: [
      {
        id: "settings",
        title: "Edit a project name",
        source: "components/examples/popover-settings.tsx",
        description:
          "Save a small form and close through controlled SDK state. Uses NavUI Button, Field and Input.",
        presentation: "compact",
      },
      {
        id: "icon",
        title: "Context from an icon button",
        source: "components/examples/popover-icon.tsx",
        description:
          "An explicitly named icon trigger opens project details. Uses NavUI Button and Lucide icons.",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/popover.tsx",
          target: "components/navui/popover.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/tooltip",
    registryName: "tooltip",
    slug: "tooltip",
    title: "Tooltip",
    description:
      "A concise hint for pointer and keyboard users, with subtle directional feedback.",
    category: "overlays",
    status: "published",
    tags: ["ui-sdk", "overlay", "accessibility", "tooltip"],
    usageExample:
      'import { Button } from "@/components/navui/button";\nimport { Tooltip, TooltipTrigger, TooltipContent } from "@/components/navui/tooltip";\n\nexport function Hint() {\n  return <Tooltip>\n    <TooltipTrigger render={<Button variant="outline" />}>Export</TooltipTrigger>\n    <TooltipContent>Download the current view</TooltipContent>\n  </Tooltip>;\n}',
    api: [],
    notes: [
      "Keep tooltip text brief and non-interactive. Use a Popover for links, forms or longer content.",
      "Name icon-only triggers explicitly. For disabled-action explanations, compose a focusableWhenDisabled Button; native disabled buttons cannot receive keyboard focus.",
      "Tooltip shortcuts are hints; the consuming application binds the action. The shortcut example does both.",
      "Content fades and moves four pixels toward its positioned side; reduced motion removes the transition.",
    ],
    preview: "components/examples/tooltip.tsx",
    examples: [
      {
        id: "shortcut",
        title: "A working save shortcut",
        source: "components/examples/tooltip-shortcut.tsx",
        description:
          "TooltipShortcut formats the hint; useShortcut binds the keys. Uses NavUI Button and Lucide icons.",
        presentation: "compact",
      },
      {
        id: "disabled",
        title: "Explain an unavailable action",
        source: "components/examples/tooltip-disabled.tsx",
        description:
          "The disabled Button remains focusable so its tooltip explains the missing requirement. Uses NavUI Button, Field and Input.",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/tooltip.tsx",
          target: "components/navui/tooltip.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/menu",
    registryName: "menu",
    slug: "menu",
    title: "Menu",
    description:
      "Action menus with grouped commands, selectable settings and nested navigation.",
    category: "overlays",
    status: "published",
    tags: ["ui-sdk", "overlay", "accessibility", "menu"],
    usageExample:
      '"use client";\nimport { Button } from "@/components/navui/button";\nimport { Menu, MenuTrigger, MenuContent, MenuGroup, MenuItem } from "@/components/navui/menu";\n\nexport function Actions() {\n  return <Menu onAction={value => console.log(value)}>\n    <MenuTrigger render={<Button variant="outline" />}>Actions</MenuTrigger>\n    <MenuContent><MenuGroup><MenuItem value="rename">Rename</MenuItem><MenuItem value="duplicate">Duplicate</MenuItem></MenuGroup></MenuContent>\n  </Menu>;\n}',
    api: [],
    notes: [
      "Use MenuItem for actions, MenuCheckboxItem for independent settings, and MenuRadioGroup for one choice. Disabled items remain focusable for discovery but cannot run. SDK owns keyboard movement, typeahead, selection and focus return.",
      "Compose triggers with NavUI Button through render. Icons in the examples use Lucide.",
      "Return a Promise from onAction or onSelect for SDK pending/error behavior. Keep destructive confirmation in the consuming application.",
      "Use the styled parts for NavUI appearance. A data-only SDK menu renders bare parts. Presence transitions and item highlighting respect reduced motion.",
    ],
    preview: "components/examples/menu.tsx",
    examples: [
      {
        id: "shortcuts",
        title: "Grouped document actions",
        source: "components/examples/menu-shortcuts.tsx",
        description:
          "Groups, icons, shortcut hints and an unavailable item. Shortcuts here are hints, not global key bindings. Uses NavUI Button and Lucide icons.",
        presentation: "compact",
      },
      {
        id: "preferences",
        title: "Nested project-list options",
        source: "components/examples/menu-preferences.tsx",
        description:
          "A checkbox keeps the menu open; a submenu offers a single sort order. Uses NavUI Button and Lucide icons.",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/menu.tsx",
          target: "components/navui/menu.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/accordion",
    registryName: "accordion",
    slug: "accordion",
    title: "Accordion",
    description:
      "Expandable sections for product questions, setup guides and grouped settings.",
    category: "layout",
    status: "published",
    tags: ["ui-sdk", "accessibility", "accordion"],
    usageExample:
      'import { Accordion, AccordionItem, AccordionHeader, AccordionTrigger, AccordionPanel } from "@/components/navui/accordion";\n\nexport function Questions() {\n  return <Accordion defaultValue={["project"]}>\n    <AccordionItem value="project">\n      <AccordionHeader><AccordionTrigger>What belongs in a project?</AccordionTrigger></AccordionHeader>\n      <AccordionPanel>Keep related work and handoff notes together.</AccordionPanel>\n    </AccordionItem>\n  </Accordion>;\n}',
    api: [],
    notes: [
      "The SDK value is always an array, including single expansion. Use multiple for independent panels, and collapsible=false when one panel must remain open.",
      "AccordionHeader renders h3; use render to choose a heading level appropriate to your document. Triggers support Tab, Enter and Space. The installed SDK deliberately does not implement Arrow/Home/End navigation for Accordion.",
      "Root, item and trigger disabled states remain focusable for discovery. onValueChange and item onOpenChange supply details.cancel(); controlled state stays in the consuming application.",
      "Panel height uses --accordion-panel-height with SDK starting/ending presence attributes. keepMounted preserves fields while closed; reduced motion removes transitions. The chevron is decorative.",
    ],
    preview: "components/examples/accordion.tsx",
    examples: [
      {
        id: "multiple",
        title: "Grouped settings with multiple open panels",
        description:
          "Each item can open independently; billing demonstrates a disabled item.",
        source: "components/examples/accordion-multiple.tsx",
        presentation: "compact",
      },
      {
        id: "controlled",
        title: "Controlled selection and disabled states",
        description:
          "One topic stays open with collapsible=false. Uses NavUI Button to return to the overview; the organization accordion is disabled.",
        source: "components/examples/accordion-controlled.tsx",
        presentation: "compact",
      },
      {
        id: "guide",
        title: "A guided project setup",
        description:
          "Numbered steps pair measured panel expansion with a short fade and translation to orient the reader. All movement respects reduced motion.",
        source: "components/examples/accordion-guide.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
        "lucide-react",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/accordion.tsx",
          target: "components/navui/accordion.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/collapsible",
    registryName: "collapsible",
    slug: "collapsible",
    discovery: "reference",
    title: "Collapsible",
    description:
      "An accessible disclosure for advanced settings and optional technical information.",
    category: "layout",
    status: "published",
    tags: ["ui-sdk", "accessibility", "collapsible"],
    usageExample:
      'import { Collapsible, CollapsibleTrigger, CollapsiblePanel } from "@/components/navui/collapsible";\n\nexport function AdvancedSettings() {\n  return <Collapsible>\n    <CollapsibleTrigger>Advanced settings</CollapsibleTrigger>\n    <CollapsiblePanel>Additional project configuration.</CollapsiblePanel>\n  </Collapsible>;\n}',
    api: [],
    notes: [
      "Use defaultOpen for uncontrolled state, or open with onOpenChange for controlled state. details.cancel() can prevent a requested change.",
      "Use render for a custom button or heading structure. Do not nest a button inside the trigger; the custom-trigger example uses NavUI Button.",
      "A disabled disclosure stays focusable and reports aria-disabled. SDK owns the trigger/panel association, presence, and keyboard activation.",
      "The panel uses --collapsible-panel-height. keepMounted retains form drafts; hiddenUntilFound makes hidden text discoverable where the browser supports it. Height and chevron transitions respect reduced motion.",
    ],
    preview: "components/examples/collapsible.tsx",
    examples: [
      {
        id: "controlled",
        title: "Controlled settings with a persistent draft",
        description:
          "keepMounted retains the build command while closed. The second disclosure is disabled. Uses NavUI Button and Input.",
        source: "components/examples/collapsible-controlled.tsx",
        presentation: "compact",
      },
      {
        id: "custom-trigger",
        title: "Compose a custom trigger",
        description:
          "The SDK render prop composes a single NavUI Button with disclosure semantics.",
        source: "components/examples/collapsible-custom-trigger.tsx",
        presentation: "compact",
      },
      {
        id: "diagnostics",
        title: "Progressive build diagnostics",
        description:
          "A short fade and translation accompany measured expansion so optional diagnostic steps appear as one group. Reduced motion removes movement.",
        source: "components/examples/collapsible-diagnostics.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
        "lucide-react",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/collapsible.tsx",
          target: "components/navui/collapsible.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/scroll-area",
    registryName: "scroll-area",
    slug: "scroll-area",
    discovery: "reference",
    title: "Scroll Area",
    description:
      "Native scrolling with measured custom scrollbars for activity feeds and wide collections.",
    category: "layout",
    status: "published",
    tags: ["ui-sdk", "accessibility", "scroll-area"],
    usageExample:
      'import { ScrollArea, ScrollAreaViewport, ScrollAreaContent, ScrollAreaScrollbar, ScrollAreaThumb } from "@/components/navui/scroll-area";\n\nexport function Activity() {\n  return <ScrollArea className="h-64 w-full" type="auto">\n    <ScrollAreaViewport role="region" aria-label="Project activity">\n      <ScrollAreaContent>Scrollable project activity</ScrollAreaContent>\n    </ScrollAreaViewport>\n    <ScrollAreaScrollbar><ScrollAreaThumb /></ScrollAreaScrollbar>\n  </ScrollArea>;\n}',
    api: [],
    notes: [
      "Give ScrollArea a bounded height and, for horizontal content, a bounded width. The viewport is the native scroller; content and thumb measurement belong to the SDK.",
      "Render one ScrollAreaScrollbar per custom axis and add ScrollAreaCorner when both axes are present. Without custom bars, native scrollbars remain available.",
      "Name important viewports with role=region and aria-label. SDK supplies a tab stop when overflowing content has no focusable descendants; native keyboard scrolling stays intact.",
      "type controls visibility: auto, always, scroll or hover. Use controller/createScrollAreaController for navigation and stickToEnd for following growing content. Smooth controller scrolling respects prefers-reduced-motion.",
      "Touch scrolling remains native on the viewport; only custom scrollbar tracks disable touch gestures for dragging. Nested containment is opt-in through viewport className, as shown in the matrix.",
    ],
    preview: "components/examples/scroll-area.tsx",
    examples: [
      {
        id: "horizontal",
        title: "A horizontal component collection",
        description:
          "Render a horizontal scrollbar and a content-width row. Native touch and trackpad scrolling stay available.",
        source: "components/examples/scroll-area-horizontal.tsx",
        presentation: "compact",
      },
      {
        id: "both-axes",
        title: "A workspace dependency matrix",
        description:
          "Two scrollbars and the SDK corner share measured geometry. This bounded matrix opts into overscroll containment.",
        source: "components/examples/scroll-area-both-axes.tsx",
        presentation: "compact",
      },
      {
        id: "latest",
        title: "Navigate long activity with smooth scrolling",
        description:
          "The SDK controller moves to either end without a parallel scroll store. Uses NavUI Button; smooth movement becomes instant with reduced motion.",
        source: "components/examples/scroll-area-latest.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/scroll-area.tsx",
          target: "components/navui/scroll-area.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/slider",
    registryName: "slider",
    slug: "slider",
    title: "Slider",
    description:
      "Adjust a number or range with accessible thumbs, keyboard controls and native form values.",
    category: "forms",
    status: "published",
    tags: ["ui-sdk", "accessibility", "slider"],
    usageExample:
      'import { Slider, SliderControl, SliderTrack, SliderIndicator, SliderThumb, SliderValue } from "@/components/navui/slider";\n\nexport function Volume() {\n  return <Slider defaultValue={60} aria-label="Volume">\n    <SliderValue />\n    <SliderControl><SliderTrack>\n      <SliderIndicator /><SliderThumb aria-label="Volume" />\n    </SliderTrack></SliderControl>\n  </Slider>;\n}',
    api: [],
    notes: [
      "Name a single thumb through FieldLabel or aria-label. For ranges, name the group and each indexed thumb separately. Field-based examples use NavUI Field.",
      "Scalar values stay numbers and ranges stay arrays. Use value/onValueChange for controlled state or defaultValue for uncontrolled state. details.cancel() can veto a change; onValueCommit reports the end of an interaction.",
      "The native range input inside each thumb owns focus. Arrow keys, Shift/largeStep, Page Up/Down and Home/End are SDK-owned, including RTL and vertical behavior. The thumb uses a rounded 2px has-focus-visible ring.",
      "Disabled sliders are not focusable or submitted. Read-only sliders remain focusable and submitted. Named scalar values submit as numbers and ranges as start/end strings; uncontrolled defaults reset through SDK.",
      "The thin track and 16px thumb remain visually compact. The shared control is 32px high, or 44px on coarse pointers, with reserved endpoint space. SDK nearest-thumb handling stays intact without overlapping pseudo-element thumb targets. Thumb positions never transition during dragging; only the optional hint animates.",
    ],
    preview: "components/examples/slider.tsx",
    examples: [
      {
        id: "range",
        title: "A budget range",
        description:
          "Two named thumbs preserve their order and a minimum distance. Uses NavUI Field.",
        source: "components/examples/slider-range.tsx",
        presentation: "compact",
      },
      {
        id: "states",
        title: "Controlled, disabled and read-only settings",
        description:
          "Live values and commit callbacks stay separate. Uses NavUI Field and Button.",
        source: "components/examples/slider-states.tsx",
        presentation: "compact",
      },
      {
        id: "vertical",
        title: "Vertical channel levels",
        description:
          "Two independent sliders use the SDK vertical orientation and native keyboard controls.",
        source: "components/examples/slider-vertical.tsx",
        presentation: "compact",
      },
      {
        id: "scrub",
        title: "A position hint beside the active thumb",
        description:
          "The SDK thumb state supplies the reading. A small focus/drag hint follows the thumb, with reduced-motion-aware appearance. Uses NavUI Field.",
        source: "components/examples/slider-scrub.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/slider.tsx",
          target: "components/navui/slider.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/progress",
    registryName: "progress",
    slug: "progress",
    discovery: "reference",
    title: "Progress",
    description:
      "Task completion with determinate, indeterminate and completed readings.",
    category: "feedback",
    status: "published",
    tags: ["ui-sdk", "accessibility", "progress"],
    usageExample:
      'import { Progress, ProgressLabel, ProgressValue, ProgressTrack, ProgressIndicator } from "@/components/navui/progress";\n\nexport function ExportStatus() {\n  return <Progress value={40}>\n    <ProgressLabel>Preparing export</ProgressLabel><ProgressValue />\n    <ProgressTrack><ProgressIndicator /></ProgressTrack>\n  </Progress>;\n}',
    api: [],
    notes: [
      "Use Progress for work moving toward completion. These read-only parts do not add disabled, editable, cancellation or form-submission APIs.",
      "ProgressLabel names the progressbar. Use min/max and getValueLabel for counts or descriptive spoken values. ProgressValue is hidden from screen readers to avoid repeating the same value.",
      "Pass null, or omit value, while the amount of work is unknown. SDK omits aria-valuenow. The visible value says Working\u2026; the short neutral indicator pulses only when motion is allowed and remains static under reduced motion.",
      "The consuming application supplies value changes. The primary preview and workflow examples use NavUI Button for local demonstration controls; no network task or timer is simulated.",
      "Determinate width changes ease over 180ms under motion-safe. Do not add competing live announcements for every progress update.",
    ],
    preview: "components/examples/progress.tsx",
    examples: [
      {
        id: "states",
        title: "Queued, indeterminate and complete",
        description:
          "Unknown work uses null and is never presented as a made-up percentage.",
        source: "components/examples/progress-states.tsx",
        presentation: "compact",
      },
      {
        id: "files",
        title: "A bounded file-preparation task",
        description:
          "A 0\u201312 range supplies both the fill and a descriptive spoken value. Uses NavUI Button.",
        source: "components/examples/progress-files.tsx",
        presentation: "compact",
      },
      {
        id: "workflow",
        title: "A staged project export",
        description:
          "A short fill transition connects discrete workflow stages; reduced motion makes updates immediate. Uses NavUI Button.",
        source: "components/examples/progress-workflow.tsx",
        presentation: "compact",
      },
    ],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/progress.tsx",
          target: "components/navui/progress.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/segment-spotlight",
    collection: "custom",
    registryName: "segment-spotlight",
    slug: "segment-spotlight",
    title: "Segment Spotlight",
    description:
      "A spatial canvas that connects toolbar actions to related interface fragments through focus and motion.",
    category: "interaction",
    status: "archived",
    tags: ["canvas", "motion", "toolbar", "experiment"],
    usageExample:
      'import { SegmentSpotlight, SegmentSpotlightViewport, SegmentSpotlightSegment, SegmentSpotlightToolbar, SegmentSpotlightTrigger } from "@/components/navui/segment-spotlight";\n\nexport function Example() {\n  return (\n    <SegmentSpotlight activationMode="click">\n      <SegmentSpotlightViewport>\n        <SegmentSpotlightSegment value="draft" className="left-8 top-8">Draft</SegmentSpotlightSegment>\n      </SegmentSpotlightViewport>\n      <SegmentSpotlightToolbar aria-label="Highlight fragments">\n        <SegmentSpotlightTrigger value="draft">Highlight draft</SegmentSpotlightTrigger>\n      </SegmentSpotlightToolbar>\n    </SegmentSpotlight>\n  );\n}',
    api: [
      {
        prop: "value / defaultValue",
        type: "string | null",
        default: "null",
        description: "The active toolbar value, controlled or uncontrolled.",
      },
      {
        prop: "onValueChange",
        type: "(value: string | null) => void",
        default: "\u2014",
        description: "Receives the highlighted group.",
      },
      {
        prop: "activationMode",
        type: '"hover" | "click"',
        default: '"hover"',
        description:
          "Highlight on pointer hover and keyboard focus, or explicit activation.",
      },
      {
        prop: "targets",
        type: "string[]",
        default: "[value]",
        description: "Segment values highlighted by a trigger.",
      },
    ],
    notes: [
      "Explores how an action can reveal relationships across a spatial interface without moving the underlying content.",
      "UI SDK Toolbar owns the single tab stop and arrow-key navigation. Every icon-only trigger requires an accessible name.",
      "Hover mode also responds to keyboard focus; touch activates through a press. Click mode waits for explicit activation.",
      "Reduced motion removes the default entrance, translation, scale, and blur effects. Highlight borders and pressed state remain available.",
      "Canvas positions are authored per composition. Adapt them for content length and narrow viewports before embedding.",
    ],
    preview: "components/examples/segment-spotlight.tsx",
    examples: [],
    registry: {
      unlisted: true,
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "@radix-ui/react-use-controllable-state",
        "motion",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/segment-spotlight.tsx",
          target: "components/navui/segment-spotlight.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/toolbar",
    registryName: "toolbar",
    slug: "toolbar",
    title: "Toolbar",
    description:
      "A shared keyboard focus order for grouped actions, toggles, and fields.",
    category: "foundations",
    status: "published",
    tags: ["ui-sdk", "keyboard", "css-motion"],
    usageExample:
      'import { Toolbar, ToolbarButton } from "@/components/navui/toolbar";\nexport function Example() {\n  return <Toolbar aria-label="Document"><ToolbarButton onClick={() => {}}>Save draft</ToolbarButton></Toolbar>;\n}',
    api: [],
    notes: [
      "UI SDK owns one tab stop, arrow navigation, orientation, disabled discovery, and cancellation. Render inputs and links through the appropriate toolbar parts.",
      "Compose Tooltip with icon-only controls and keep accessible names explicit.",
    ],
    preview: "components/examples/toolbar.tsx",
    examples: [],
    registry: {
      type: "registry:ui",
      dependencies: [
        "cn",
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
      ],
      registryDependencies: ["@navui/button"],
      files: [
        {
          source: "registry/components/toolbar.tsx",
          target: "components/navui/toolbar.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
    builtWith: ["button"],
  },
  {
    id: "components/toggle",
    registryName: "toggle",
    slug: "toggle",
    title: "Toggle",
    description:
      "Pressed-state actions with consistent geometry, grouped selection, and quiet tactile feedback.",
    category: "foundations",
    status: "published",
    tags: ["ui-sdk", "keyboard", "css-motion"],
    usageExample:
      'import { ToggleGroup, Toggle } from "@/components/navui/toggle";\nexport function Example() {\n  return <ToggleGroup multiple aria-label="Text style"><Toggle value="bold">Bold</Toggle><Toggle value="italic">Italic</Toggle></ToggleGroup>;\n}',
    api: [
      {
        prop: "size",
        type: '"xs" | "sm" | "default" | "lg" | "icon"',
        default: '"default"',
        description:
          "Shared 24/28/32/40px visuals and a 32px icon control; coarse-pointer hit areas reserve surrounding space.",
      },
    ],
    notes: [
      "Arrow keys move focus; Enter or Space changes the pressed state. SDK owns selection and cancelable changes.",
      "The default CSS press and state transitions respect reduced motion. Coarse-pointer targets reserve space for 44px hit areas while preserving the visible geometry.",
    ],
    preview: "components/examples/toggle.tsx",
    examples: [],
    registry: {
      type: "registry:ui",
      dependencies: [
        "cn",
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/toggle.tsx",
          target: "components/navui/toggle.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/rich-text-editor",
    registryName: "rich-text-editor",
    slug: "rich-text-editor",
    gallery: {
      size: "standard",
    },
    title: "Rich Text Editor",
    description:
      "A single editable surface with selection-aware formatting, safe links, and undo and redo.",
    category: "composition",
    status: "published",
    tags: ["contenteditable", "formatting", "text", "keyboard", "links"],
    usageExample:
      '"use client";\n\nimport { useId } from "react";\nimport { RichTextEditor } from "@/components/navui/rich-text-editor";\n\nexport default function Example() {\n  const labelId = useId();\n  return (\n    <div className="w-full max-w-lg space-y-2">\n      <p className="text-sm font-medium" id={labelId}>Issue description</p>\n      <RichTextEditor\n        aria-labelledby={labelId}\n        defaultValue={[\n          { text: "Improve the onboarding experience.\\n" },\n          { text: "Select any text", marks: ["bold"] },\n          { text: " to format it, or add a link to the design reference." },\n        ]}\n        placeholder="Write a description…"\n      />\n      <p className="text-xs text-muted-foreground">\n        Select text to format it. With the keyboard, select text and press Alt+F10.\n      </p>\n    </div>\n  );\n}',
    api: [
      {
        prop: "defaultValue",
        type: "string | readonly TextRun[]",
        default: '""',
        description:
          "Initial plain text or runs with optional marks and links.",
      },
      {
        prop: "onValueChange",
        type: "(value: RichTextValue) => void",
        default: "—",
        description:
          "Receives plain text, normalized runs, and sanitized HTML.",
      },
      {
        prop: "readOnly / disabled",
        type: "boolean",
        default: "false",
        description:
          "Read-only keeps the text focusable. Disabled removes it from the tab order.",
      },
      {
        prop: "placeholder",
        type: "string",
        default: '"Write something…"',
        description: "Hint shown when the editor is empty.",
      },
      {
        prop: "id / className",
        type: "string",
        default: "—",
        description: "Identify the text field or style its wrapper.",
      },
      {
        prop: "aria-label / aria-labelledby",
        type: "string",
        default: '"Rich text editor"',
        description: "Provide an accessible name or reference a visible label.",
      },
    ],
    notes: [
      "Select text with a pointer or press Alt+F10 after selecting with the keyboard. Escape returns to the editor.",
      "Use Cmd/Ctrl+B, I, U or Shift+X on selected text. Cmd/Ctrl+Z undoes and Cmd/Ctrl+Shift+Z redoes. Cmd/Ctrl+K stays available to the host app.",
      "Paste inserts plain text. The link control accepts absolute HTTP and HTTPS URLs and can edit or remove a selected link.",
    ],
    preview: "components/examples/rich-text-editor.tsx",
    examples: [],
    registry: {
      type: "registry:ui",
      dependencies: ["lucide-react", "react-dom"],
      registryDependencies: [
        "@navui/toolbar",
        "@navui/toggle",
        "@navui/tooltip",
        "@navui/input",
        "@navui/button",
      ],
      files: [
        {
          source: "registry/components/rich-text-editor.tsx",
          target: "components/navui/rich-text-editor.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/rich-text-editor-engine.ts",
          target: "components/navui/rich-text-editor-engine.ts",
          type: "registry:lib",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
    collection: "custom",
    builtWith: ["toolbar", "toggle", "tooltip", "input", "button"],
  },
  {
    id: "components/search-filter-builder",
    registryName: "search-filter-builder",
    slug: "search-filter-builder",
    title: "Search Filter Builder",
    description:
      "Build readable AND conditions from searchable choices, then remove or clear them without losing context.",
    category: "composition",
    status: "archived",
    tags: ["composition", "keyboard", "css-motion"],
    usageExample:
      'import { useState } from "react";\nimport { SearchFilterBuilder, type SearchFilter } from "@/components/navui/search-filter-builder";\nconst fields = [{ value: "status", label: "Status", options: ["Open", "Done"] }];\nexport function Example() {\n  const [value, setValue] = useState<SearchFilter[]>([]);\n  return <SearchFilterBuilder fields={fields} value={value} onValueChange={setValue} />;\n}',
    api: [
      {
        prop: "fields",
        type: "readonly SearchFilterField[]",
        default: "\u2014",
        description: "Unique field keys, labels, and available string options.",
      },
      {
        prop: "value",
        type: "readonly SearchFilter[]",
        default: "\u2014",
        description: "Unique AND conditions with field and value.",
      },
      {
        prop: "onValueChange",
        type: "(value: SearchFilter[]) => void",
        default: "\u2014",
        description: "Receives the next complete condition list.",
      },
      {
        prop: "disabled",
        type: "boolean",
        default: "false",
        description: "Disable adding, removing, and clearing conditions.",
      },
    ],
    notes: [
      "Provide unique field keys, unique option strings per field, and unique field/value pairs. The controlled value is an AND query; the consuming application performs filtering.",
      "SDK Select and Combobox own selection, typeahead, popup dismissal, and focus. Duplicate conditions cannot be added.",
      "Removing a filter returns keyboard focus to Add filter. Popup transitions respect reduced motion.",
    ],
    preview: "components/examples/search-filter-builder.tsx",
    examples: [],
    registry: {
      unlisted: true,
      type: "registry:ui",
      dependencies: ["cn", "lucide-react"],
      registryDependencies: [
        "@navui/button",
        "@navui/field",
        "@navui/popover",
        "@navui/select",
        "@navui/combobox",
      ],
      files: [
        {
          source: "registry/components/search-filter-builder.tsx",
          target: "components/navui/search-filter-builder.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
    collection: "custom",
    builtWith: ["button", "field", "popover", "select", "combobox"],
  },
  {
    id: "components/reasoning-trail",
    registryName: "reasoning-trail",
    slug: "reasoning-trail",
    title: "Reasoning Trail",
    description:
      "An inspectable task trail with progress, concise explanations, and explicit queued, running, complete, and failure states.",
    category: "composition",
    status: "archived",
    tags: ["composition", "keyboard", "css-motion"],
    usageExample:
      'import { ReasoningTrail } from "@/components/navui/reasoning-trail";\nexport function Example() {\n  return <ReasoningTrail steps={[\n    { id: "sources", title: "Compare sources", status: "complete", detail: "Compared the supplied project notes." },\n    { id: "draft", title: "Prepare draft", status: "running", detail: "Preparing a summary for review." },\n  ]} />;\n}',
    api: [
      {
        prop: "variant",
        type: '"default" | "plain"',
        default: '"default"',
        description:
          "Use plain for an embedded workspace without a nested card surface.",
      },
      {
        prop: "headingLevel",
        type: "2 | 3 | 4",
        default: "2",
        description:
          "Choose the semantic heading level for the surrounding document hierarchy.",
      },

      {
        prop: "steps",
        type: "readonly ReasoningStep[]",
        default: "\u2014",
        description:
          "Stable id, title, status and ReactNode detail for each step.",
      },
      {
        prop: "label",
        type: "string",
        default: '"Reasoning trail"',
        description: "Visible section heading and accessible name.",
      },
      {
        prop: "actions",
        type: "ReactNode",
        default: "\u2014",
        description:
          "Optional task controls owned by the consuming application.",
      },
    ],
    notes: [
      "The application supplies stable step ids, statuses, and user-facing explanations. This UI makes no model requests and does not reveal private model reasoning.",
      "Each step is a named disclosure with SDK keyboard, focus, and measured presence behavior. Status text accompanies every icon.",
      "Progress counts completed steps. The loading icon and default transitions respect reduced motion. Empty steps render an explicit waiting state.",
    ],
    preview: "components/examples/reasoning-trail.tsx",
    examples: [],
    registry: {
      unlisted: true,
      type: "registry:ui",
      dependencies: ["cn", "lucide-react"],
      registryDependencies: ["@navui/collapsible", "@navui/progress"],
      files: [
        {
          source: "registry/components/reasoning-trail.tsx",
          target: "components/navui/reasoning-trail.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
    collection: "custom",
    builtWith: ["collapsible", "progress"],
  },
  {
    id: "components/resizable",
    registryName: "resizable",
    slug: "resizable",
    discovery: "reference",
    title: "Resizable",
    description:
      "Adjustable panels with discoverable dividers, keyboard sizing, collapse, and controller-driven restoration.",
    category: "foundations",
    status: "published",
    tags: ["review", "ui-sdk", "keyboard"],
    usageExample:
      'import { Resizable, ResizablePanel, ResizableHandle } from "@/components/navui/resizable";\nexport function Example() {\n  return <Resizable className="min-h-64">\n    <ResizablePanel defaultSize={35} minSize={20} collapsible>Queue</ResizablePanel>\n    <ResizableHandle aria-label="Resize queue" />\n    <ResizablePanel defaultSize={65} minSize={35}>Document</ResizablePanel>\n  </Resizable>;\n}',
    api: [],
    notes: [
      "Focus the handle to resize with arrows, Shift plus arrows, Home, and End. Enter collapses or restores a collapsible adjacent panel.",
      "SDK owns pointer capture, size bounds, RTL, collapse, and accessible separator values. No CSS size transition is added during dragging.",
      "Provide a label on each handle. Pixel and percentage minimums must fit the available container; choose a single-panel alternative for narrow interfaces.",
    ],
    preview: "components/examples/resizable.tsx",
    examples: [],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/resizable.tsx",
          target: "components/navui/resizable.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/command",
    registryName: "command",
    slug: "command",
    title: "Command",
    description:
      "Searchable actions with SDK filtering, highlight navigation, disabled states, and asynchronous action feedback.",
    category: "foundations",
    status: "published",
    tags: ["review", "ui-sdk", "keyboard"],
    usageExample:
      'import { Command, CommandInput, CommandList, CommandGroup, CommandItem, CommandEmpty } from "@/components/navui/command";\nexport function Example() {\n  return <Command onAction={(value) => console.log(value)}>\n    <CommandInput aria-label="Find actions" />\n    <CommandEmpty>No matching actions.</CommandEmpty>\n    <CommandList><CommandGroup aria-label="Document actions"><CommandItem value="draft">Create draft</CommandItem></CommandGroup></CommandList>\n  </Command>;\n}',
    api: [],
    notes: [
      "The input keeps focus while arrows move the active command; Enter activates it. SDK owns search, disabled skipping, pending actions, cancellation, and accessible state.",
      "Compose with Dialog for a command palette. Give both dialog and input accessible names. Scope shortcuts to the consuming interface rather than registering page-wide shortcuts by default.",
    ],
    preview: "components/examples/command.tsx",
    examples: [],
    registry: {
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
      ],
      registryDependencies: [],
      files: [
        {
          source: "registry/components/command.tsx",
          target: "components/navui/command.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
  {
    id: "components/ai-review-workspace",
    registryName: "ai-review-workspace",
    slug: "ai-review-workspace",
    title: "AI Review Workspace",
    description:
      "A focused queue-to-decision workspace with resizable panes, inspectable explanations, contextual commands, and recoverable review actions.",
    category: "composition",
    status: "archived",
    collection: "custom",
    builtWith: [
      "resizable",
      "command",
      "tabs",
      "button",
      "input",
      "field",
      "textarea",
      "dialog",
      "reasoning-trail",
    ],
    tags: ["review", "composition", "keyboard"],
    usageExample:
      'import { useState } from "react";\nimport { AIReviewWorkspace, type AIReviewItem } from "@/components/navui/ai-review-workspace";\nexport function Example() {\n  const [items, setItems] = useState<AIReviewItem[]>([{\n    id: "review-1", title: "Review a release draft", category: "Release note",\n    summary: "Check accuracy before approving.", status: "pending",\n    output: "Workspace owners can export completed reviews.",\n    reasoning: [{ id: "brief", title: "Read the brief", status: "complete", detail: "Compared the draft with the supplied brief." }],\n    details: [{ label: "Source", value: "Local release brief" }],\n  }]);\n  return <AIReviewWorkspace items={items} onDecision={(id, decision) => {\n    setItems(current => current.map(item => item.id === id ? { ...item, status: decision.status } : item));\n  }} />;\n}',
    api: [
      {
        prop: "items",
        type: "readonly AIReviewItem[]",
        default: "\u2014",
        description:
          "Unique stable ids, title, category, summary, controlled review status, ReactNode output, reasoning steps and details.",
      },
      {
        prop: "onDecision",
        type: "(id: string, decision: ReviewDecision) => void | Promise<void>",
        default: "\u2014",
        description:
          "Commit the updated items before resolving. Throw to keep the decision pending and expose retry feedback. No persistence is supplied.",
      },
      {
        prop: "label",
        type: "string",
        default: '"AI Review Workspace"',
        description: "Visible workspace heading and accessible name.",
      },
    ],
    notes: [
      "At containers narrower than 46rem, selecting an item opens its detail and focuses the heading. Back to queue and the persistent Queue action restore navigation.",
      "Resizable handles support arrows, Shift plus arrows, Home/End and Enter collapse. Queue and Restore default layout provide button alternatives. Dragging has no delayed size animation.",
      "Ctrl/Command+Shift+K opens commands only while focus is within this instance. SDK scopes isolate separate workspaces and documentation controls.",
      "SDK Tabs, Command and Dialog own keyboard selection, filtering, modality and focus recovery. Status text and live messages explain decisions without depending on color.",
      "Review statuses are controlled by items. Provide user-facing task explanations, not private model reasoning. This component does not connect to AI, publish output, or persist decisions.",
      "Save failures preserve requested-change feedback. Concurrent saves are blocked; navigating the queue during a save does not change the action's target.",
      "CSS motion is limited to selection, focus, SDK popup presence and the measured tab indicator, with reduced-motion guards.",
    ],
    preview: "components/examples/ai-review-workspace.tsx",
    examples: [
      {
        id: "recovery",
        title: "Save failure and retry",
        description:
          "The first local save fails. Feedback stays available for the next attempt.",
        source: "components/examples/ai-review-workspace-recovery.tsx",
      },
      {
        id: "empty",
        title: "An empty queue",
        description:
          "No placeholder decision actions appear when there is nothing to review.",
        source: "components/examples/ai-review-workspace-empty.tsx",
      },
    ],
    registry: {
      unlisted: true,
      type: "registry:ui",
      dependencies: [
        "@ui-sdk/core@0.1.0-beta.17",
        "@ui-sdk/react@0.1.0-beta.17",
        "cn",
        "lucide-react",
      ],
      registryDependencies: [
        "@navui/resizable",
        "@navui/command",
        "@navui/tabs",
        "@navui/button",
        "@navui/input",
        "@navui/field",
        "@navui/textarea",
        "@navui/dialog",
        "@navui/reasoning-trail",
      ],
      files: [
        {
          source: "registry/components/ai-review-workspace.tsx",
          target: "components/navui/ai-review-workspace.tsx",
          type: "registry:ui",
        },
        {
          source: "registry/components/LICENSE",
          target: "components/navui/LICENSE",
          type: "registry:file",
          shared: true,
        },
      ],
    },
  },
] as const satisfies readonly ComponentCatalogEntry[];

export type ComponentSlug = (typeof componentCatalog)[number]["slug"];

export const registryCatalog = [
  ...blockImplementations,
  ...componentCatalog,
  ...illustrationCatalog,
  ...pageCatalog,
];

export const retiredComponents = [
  { slug: "animated-tabs", replacement: "tabs" },
  { slug: "package-manager-command" },
  { slug: "meter" },
  { slug: "ai-review-workspace" },
  { slug: "reasoning-trail" },
  { slug: "search-filter-builder" },
  { slug: "formatting-toolbar", replacement: "rich-text-editor" },
  { slug: "segment-spotlight" },
  { slug: "expandable-card" },
  { slug: "keyboard-shortcut" },
] as const;

export function isCustomComponent(item: ComponentCatalogEntry) {
  return item.collection === "custom";
}

export function isDiscoverableComponent(item: ComponentCatalogEntry) {
  return item.status === "published" && item.discovery !== "reference";
}

export function isRegistryItemAvailable(item: RegistryCatalogEntry) {
  return (
    item.status === "published" ||
    ("unlisted" in item.registry && item.registry.unlisted === true)
  );
}

export function getComponentRelationships(item: ComponentCatalogEntry) {
  const published: readonly ComponentCatalogEntry[] = componentCatalog.filter(
    (item) => item.status === "published",
  );
  return {
    foundations: published.filter((candidate) =>
      item.builtWith?.includes(candidate.slug),
    ),
    compositions: published.filter((candidate) =>
      candidate.builtWith?.includes(item.slug),
    ),
  };
}
