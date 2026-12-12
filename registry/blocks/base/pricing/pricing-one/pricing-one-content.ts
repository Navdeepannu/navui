import type { ComponentPropsWithoutRef } from "react";

export type PricingInterval = "monthly" | "yearly";

export type PricingValue = number | string;

// Defines the content and configuration for each pricing plan.
export type PricingPlan = {
  id: string;
  name: string;
  description: string;
  monthlyPrice: PricingValue;
  yearlyPrice: PricingValue;
  features: readonly string[];
  ctaLabel: string;
  ctaHref: string;
  prefix?: string;
  priceSuffix?: string;
  featured?: boolean;
  badge?: string;
};

// Controls the section heading content.
export type PricingSectionCopy = {
  eyebrow?: string;
  heading: string;
  description: string;
};

// Controls the billing toggle labels.
export type PricingBillingCopy = {
  ariaLabel: string;
  monthlyLabel: string;
  yearlyLabel: string;
  yearlyNote: string;
};

export type PricingSectionOneProps = ComponentPropsWithoutRef<"section"> & {
  plans?: readonly PricingPlan[];
  defaultInterval?: PricingInterval;
  copy?: Partial<PricingSectionCopy>;
  billing?: Partial<PricingBillingCopy>;
};

// Default section content.
export const defaultCopy: PricingSectionCopy = {
  heading: "Simple pricing for every stage",
  description:
    "Start for free, upgrade when you need more, or contact us for a plan tailored to your organization.",
};

// Default billing toggle content.
export const defaultBilling: PricingBillingCopy = {
  ariaLabel: "Choose billing interval",
  monthlyLabel: "Monthly",
  yearlyLabel: "Yearly",
  yearlyNote: "Save 20%",
};

// Default pricing plans used when no custom plans are provided.
export const defaultPlans: readonly PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    description: "For individuals getting started with the essential tools.",
    prefix: "$",
    monthlyPrice: 0,
    yearlyPrice: 0,
    priceSuffix: "/ month",
    features: [
      "1 workspace",
      "Up to 3 projects",
      "Basic analytics",
      "Community support",
    ],
    ctaLabel: "Start free",
    ctaHref: "#get-started",
  },
  {
    id: "pro",
    name: "Pro",
    description:
      "For professionals and growing teams that need more power and flexibility.",
    prefix: "$",
    monthlyPrice: 29,
    yearlyPrice: 23,
    priceSuffix: "/ month",
    features: [
      "Unlimited projects",
      "Advanced analytics",
      "Automations and integrations",
      "Custom branding",
      "Priority support",
    ],
    ctaLabel: "Start 7-day free trial",
    ctaHref: "#get-started",
    featured: true,
    badge: "Most popular",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description:
      "For organizations that need advanced security, support, and customization.",
    monthlyPrice: "Custom",
    yearlyPrice: "Custom",
    features: [
      "Everything in Pro",
      "Unlimited workspaces",
      "Advanced permissions",
      "Single sign-on",
      "Dedicated support",
      "Custom contracts",
    ],
    ctaLabel: "Talk to sales",
    ctaHref: "#contact-sales",
  },
];
