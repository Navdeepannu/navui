import type { ComponentType } from "react";

import ReleaseNotice from "@/registry/blocks/base/announcement/announcement-one/announcement-one";
import ReleaseControlsGrid from "@/registry/blocks/base/bento-grid/bento-grid-one/bento-grid-one";
import BentoGridThree from "@/registry/blocks/base/bento-grid/bento-grid-three/bento-grid-three";
import BlogSectionOne from "@/registry/blocks/base/blog/blog-one/blog-one";
import EngineeringFieldNotes from "@/registry/blocks/base/blog/blog-two/blog-two";
import WebhookPayload from "@/registry/blocks/base/code-demo/code-demo-one/code-demo-one";
import ReleaseMethodsTable from "@/registry/blocks/base/comparison/comparison-one/comparison-one";
import ContactSectionFour from "@/registry/blocks/base/contact/contact-four/contact-four";
import ContactSectionFourSdk from "@/registry/blocks/base/contact/contact-four/contact-four-ui-sdk";
import ContactSectionOne from "@/registry/blocks/base/contact/contact-one/contact-one";
import ContactSectionThree from "@/registry/blocks/base/contact/contact-three/contact-three";
import ContactSectionTwo from "@/registry/blocks/base/contact/contact-two/contact-two";
import ReleasePracticeEssay from "@/registry/blocks/base/content/content-section-six/content-section-six";
import CtaSectionOne from "@/registry/blocks/base/cta/call-to-action-one/call-to-action-one";
import CtaSectionOneSdk from "@/registry/blocks/base/cta/call-to-action-one/call-to-action-one-ui-sdk";
import CtaSectionThree from "@/registry/blocks/base/cta/call-to-action-three/call-to-action-three";
import CtaSectionThreeSdk from "@/registry/blocks/base/cta/call-to-action-three/call-to-action-three-ui-sdk";
import CtaSectionTwo from "@/registry/blocks/base/cta/call-to-action-two/call-to-action-two";
import CtaSectionTwoSdk from "@/registry/blocks/base/cta/call-to-action-two/call-to-action-two-ui-sdk";
import ReleaseSpecification from "@/registry/blocks/base/description-list/description-list-one/description-list-one";
import FaqSectionOne from "@/registry/blocks/base/faqs/faq-one/faq-one";
import FaqSectionOneSdk from "@/registry/blocks/base/faqs/faq-one/faq-one-ui-sdk";
import FaqSectionThree from "@/registry/blocks/base/faqs/faq-three/faq-three";
import FaqSectionThreeSdk from "@/registry/blocks/base/faqs/faq-three/faq-three-ui-sdk";
import FaqsSectionTwo from "@/registry/blocks/base/faqs/faq-two/faq-two";
import FaqsSectionTwoSdk from "@/registry/blocks/base/faqs/faq-two/faq-two-ui-sdk";
import FeatureSectionTwo from "@/registry/blocks/base/features/feature-section-one/feature-section-one";
import FeatureSectionTwoUISDK from "@/registry/blocks/base/features/feature-section-one/feature-section-one-ui-sdk";
import FeatureSectionThree from "@/registry/blocks/base/features/feature-section-three/feature-section-three";
import FooterSectionOne from "@/registry/blocks/base/footer/footer-one/footer-one";
import FooterSectionOneSdk from "@/registry/blocks/base/footer/footer-one/footer-one-ui-sdk";
import FooterSectionTwo from "@/registry/blocks/base/footer/footer-two/footer-two";
import ForgotPasswordOne from "@/registry/blocks/base/forgot-password/forgot-password-one/forgot-password-one";
import ForgotPasswordOneSdk from "@/registry/blocks/base/forgot-password/forgot-password-one/forgot-password-one-ui-sdk";
import ForgotPasswordThree from "@/registry/blocks/base/forgot-password/forgot-password-three/forgot-password-three";
import ForgotPasswordThreeSdk from "@/registry/blocks/base/forgot-password/forgot-password-three/forgot-password-three-ui-sdk";
import ForgotPasswordTwo from "@/registry/blocks/base/forgot-password/forgot-password-two/forgot-password-two";
import ForgotPasswordTwoSdk from "@/registry/blocks/base/forgot-password/forgot-password-two/forgot-password-two-ui-sdk";
import HeaderFour from "@/registry/blocks/base/header/header-four/header-four";
import HeaderFourSdk from "@/registry/blocks/base/header/header-four/header-four-ui-sdk";
import HeaderOne from "@/registry/blocks/base/header/header-one/header-one";
import HeaderOneUISDK from "@/registry/blocks/base/header/header-one/header-one-ui-sdk";
import HeaderThree from "@/registry/blocks/base/header/header-three/header-three";
import HeaderThreeSdk from "@/registry/blocks/base/header/header-three/header-three-ui-sdk";
import HeaderTwo from "@/registry/blocks/base/header/header-two/header-two";
import HeaderTwoSdk from "@/registry/blocks/base/header/header-two/header-two-ui-sdk";
import HeroSectionFour from "@/registry/blocks/base/hero/hero-section-four/hero-section-four";
import HeroSectionFourSdk from "@/registry/blocks/base/hero/hero-section-four/hero-section-four-ui-sdk";
import HeroSectionOne from "@/registry/blocks/base/hero/hero-section-one/hero-section-one";
import HeroSectionThree from "@/registry/blocks/base/hero/hero-section-three/hero-section-three";
import HeroSectionThreeSdk from "@/registry/blocks/base/hero/hero-section-three/hero-section-three-ui-sdk";
import HeroSectionTwo from "@/registry/blocks/base/hero/hero-section-two/hero-section-two";
import HeroSectionTwoSdk from "@/registry/blocks/base/hero/hero-section-two/hero-section-two-ui-sdk";
import ReleaseSequence from "@/registry/blocks/base/how-it-works/how-it-works-one/how-it-works-one";
import HowItWorksThree from "@/registry/blocks/base/how-it-works/how-it-works-three/how-it-works-three";
import IntegrationHandoff from "@/registry/blocks/base/integrations/integration-two/integration-two";
import ReviewLens from "@/registry/blocks/base/interactive-features/interactive-feature-one/interactive-feature-one";
import InteractiveFeatureThree from "@/registry/blocks/base/interactive-features/interactive-feature-three/interactive-feature-three";
import InvestorIndex from "@/registry/blocks/base/investors/investor-one/investor-one";
import LogoCloudFive from "@/registry/blocks/base/logo-cloud/logo-cloud-five/logo-cloud-five";
import LogoCloudFour from "@/registry/blocks/base/logo-cloud/logo-cloud-four/logo-cloud-four";
import LogoCloudOne from "@/registry/blocks/base/logo-cloud/logo-cloud-one/logo-cloud-one";
import ToolchainIndex from "@/registry/blocks/base/logo-cloud/logo-cloud-six/logo-cloud-six";
import LogoCloudThree from "@/registry/blocks/base/logo-cloud/logo-cloud-three/logo-cloud-three";
import LogoCloudTwo from "@/registry/blocks/base/logo-cloud/logo-cloud-two/logo-cloud-two";
import ReleaseDispatch from "@/registry/blocks/base/newsletter/newsletter-one/newsletter-one";
import OpenRoleIndex from "@/registry/blocks/base/open-roles/open-role-one/open-role-one";
import PricingSectionOne from "@/registry/blocks/base/pricing/pricing-one/pricing-one";
import PricingSectionOneSdk from "@/registry/blocks/base/pricing/pricing-one/pricing-one-ui-sdk";
import DeploymentInspector from "@/registry/blocks/base/product-showcase/product-showcase-one/product-showcase-one";
import ProductShowcaseThree from "@/registry/blocks/base/product-showcase/product-showcase-three/product-showcase-three";
import ReleaseArchiveIntro from "@/registry/blocks/base/secondary-hero/secondary-hero-one/secondary-hero-one";
import ReleaseControlEvidence from "@/registry/blocks/base/security/security-one/security-one";
import SignUpOne from "@/registry/blocks/base/sign-up/sign-up-one/sign-up-one";
import SignUpOneSdk from "@/registry/blocks/base/sign-up/sign-up-one/sign-up-one-ui-sdk";
import SignUpTwo from "@/registry/blocks/base/sign-up/sign-up-two/sign-up-two";
import SignUpTwoSdk from "@/registry/blocks/base/sign-up/sign-up-two/sign-up-two-ui-sdk";
import StatsSectionOne from "@/registry/blocks/base/stats/stats-one/stats-one";
import StatsThree from "@/registry/blocks/base/stats/stats-three/stats-three";
import ReleaseMetricsLedger from "@/registry/blocks/base/stats/stats-two/stats-two";
import TeamsSectionFive from "@/registry/blocks/base/teams/team-five/team-five";
import TeamsSectionFiveSdk from "@/registry/blocks/base/teams/team-five/team-five-ui-sdk";
import TeamsSectionFour from "@/registry/blocks/base/teams/team-four/team-four";
import TeamsSectionFourSdk from "@/registry/blocks/base/teams/team-four/team-four-ui-sdk";
import TeamsSectionOne from "@/registry/blocks/base/teams/team-one/team-one";
import TeamsSectionThree from "@/registry/blocks/base/teams/team-three/team-three";
import TeamsSectionTwo from "@/registry/blocks/base/teams/team-two/team-two";
import TestimonialSectionOne from "@/registry/blocks/base/testimonials/testimonial-one/testimonial-one";
import TestimonialSectionOneSdk from "@/registry/blocks/base/testimonials/testimonial-one/testimonial-one-ui-sdk";
import ReleaseUseCases from "@/registry/blocks/base/use-cases/use-case-one/use-case-one";
import type { BlockId } from "@/registry/catalog";

import IntegrationOne from "./blocks/base/integrations/integration-one/integration-one";

export const blockComponents = {
  "base/release-notice": ReleaseNotice,
  "base/release-archive-intro": ReleaseArchiveIntro,
  "base/toolchain-index": ToolchainIndex,
  "base/review-lens": ReviewLens,
  "base/release-controls-grid": ReleaseControlsGrid,
  "base/deployment-inspector": DeploymentInspector,
  "base/release-sequence": ReleaseSequence,
  "base/integration-handoff": IntegrationHandoff,
  "base/integration-one": IntegrationOne,
  "base/webhook-payload": WebhookPayload,
  "base/release-specification": ReleaseSpecification,
  "base/release-use-cases": ReleaseUseCases,
  "base/release-metrics-ledger": ReleaseMetricsLedger,
  "base/release-methods-table": ReleaseMethodsTable,
  "base/release-control-evidence": ReleaseControlEvidence,
  "base/release-dispatch": ReleaseDispatch,
  "base/release-practice-essay": ReleasePracticeEssay,
  "base/engineering-field-notes": EngineeringFieldNotes,
  "base/investor-index": InvestorIndex,
  "base/open-role-index": OpenRoleIndex,
  "base/contact-section-four-ui-sdk": ContactSectionFourSdk,
  "base/cta-section-one-ui-sdk": CtaSectionOneSdk,
  "base/cta-section-two-ui-sdk": CtaSectionTwoSdk,
  "base/cta-section-three-ui-sdk": CtaSectionThreeSdk,
  "base/faq-section-one-ui-sdk": FaqSectionOneSdk,
  "base/faqs-section-two-ui-sdk": FaqsSectionTwoSdk,
  "base/faq-section-three-ui-sdk": FaqSectionThreeSdk,
  "base/footer-section-one-ui-sdk": FooterSectionOneSdk,
  "base/forgot-password-one-ui-sdk": ForgotPasswordOneSdk,
  "base/forgot-password-two-ui-sdk": ForgotPasswordTwoSdk,
  "base/forgot-password-three-ui-sdk": ForgotPasswordThreeSdk,
  "base/header-two-ui-sdk": HeaderTwoSdk,
  "base/header-three-ui-sdk": HeaderThreeSdk,
  "base/header-four-ui-sdk": HeaderFourSdk,
  "base/hero-section-two-ui-sdk": HeroSectionTwoSdk,
  "base/hero-section-three-ui-sdk": HeroSectionThreeSdk,
  "base/hero-section-four-ui-sdk": HeroSectionFourSdk,
  "base/pricing-section-one-ui-sdk": PricingSectionOneSdk,
  "base/sign-up-one-ui-sdk": SignUpOneSdk,
  "base/sign-up-two-ui-sdk": SignUpTwoSdk,
  "base/teams-section-four-ui-sdk": TeamsSectionFourSdk,
  "base/teams-section-five-ui-sdk": TeamsSectionFiveSdk,
  "base/testimonial-section-one-ui-sdk": TestimonialSectionOneSdk,
  "base/blog-section-one": BlogSectionOne,
  "base/contact-section-one": ContactSectionOne,
  "base/contact-section-two": ContactSectionTwo,
  "base/contact-section-three": ContactSectionThree,
  "base/contact-section-four": ContactSectionFour,
  "base/content-section-one": FeatureSectionThree,
  "base/content-section-two": ProductShowcaseThree,
  "base/content-section-three": InteractiveFeatureThree,
  "base/content-section-four": BentoGridThree,
  "base/content-section-five": HowItWorksThree,
  "base/cta-section-one": CtaSectionOne,
  "base/cta-section-two": CtaSectionTwo,
  "base/cta-section-three": CtaSectionThree,
  "base/faq-section-one": FaqSectionOne,
  "base/faqs-section-two": FaqsSectionTwo,
  "base/faq-section-three": FaqSectionThree,
  "base/feature-section-two": FeatureSectionTwo,
  "base/feature-section-two-ui-sdk": FeatureSectionTwoUISDK,
  "base/footer-section-one": FooterSectionOne,
  "base/footer-section-two": FooterSectionTwo,
  "base/forgot-password-one": ForgotPasswordOne,
  "base/forgot-password-two": ForgotPasswordTwo,
  "base/forgot-password-three": ForgotPasswordThree,
  "base/header-one": HeaderOne,
  "base/header-one-ui-sdk": HeaderOneUISDK,
  "base/header-two": HeaderTwo,
  "base/header-three": HeaderThree,
  "base/header-four": HeaderFour,
  "base/hero-section-one": HeroSectionOne,
  "base/hero-section-two": HeroSectionTwo,
  "base/hero-section-three": HeroSectionThree,
  "base/hero-section-four": HeroSectionFour,
  "base/logo-cloud-one": LogoCloudOne,
  "base/logo-cloud-two": LogoCloudTwo,
  "base/logo-cloud-three": LogoCloudThree,
  "base/logo-cloud-four": LogoCloudFour,
  "base/logo-cloud-five": LogoCloudFive,
  "base/pricing-section-one": PricingSectionOne,
  "base/sign-up-one": SignUpOne,
  "base/sign-up-two": SignUpTwo,
  "base/stats-section-one": StatsSectionOne,
  "base/stats-three": StatsThree,
  "base/teams-section-one": TeamsSectionOne,
  "base/teams-section-two": TeamsSectionTwo,
  "base/teams-section-three": TeamsSectionThree,
  "base/teams-section-four": TeamsSectionFour,
  "base/teams-section-five": TeamsSectionFive,
  "base/testimonial-section-one": TestimonialSectionOne,
} satisfies Record<BlockId, ComponentType>;
