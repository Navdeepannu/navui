import type { ReactNode } from "react";
import { siDiscord, siDocker, siGithub } from "simple-icons";

import { ConnectedNodes } from "@/registry/illustrations/connected-nodes";

type Integration = {
  id: string;
  name: string;
  logo?: ReactNode;
  href?: string;
  role?: string;
  payload?: string;
};

function BrandIcon({ path, className }: { path: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d={path} />
    </svg>
  );
}

const defaultIntegrations: readonly Integration[] = [
  {
    id: "github",
    name: "GitHub",
    logo: <BrandIcon path={siGithub.path} />,
  },
  {
    id: "docker",
    name: "Docker",
    logo: <BrandIcon path={siDocker.path} className="text-[#2496ED]" />,
  },
  {
    id: "discord",
    name: "Discord",
    logo: <BrandIcon path={siDiscord.path} className="text-[#5865F2]" />,
  },
];

export default function IntegrationHandoff({
  title = "Your entire stack, connected.",
  description = "Bring your favorite tools together in one seamless workflow. No complicated setup. No switching between platforms.",
  integrations = defaultIntegrations,
  productName = "Your workspace",
  productLogo,
}: {
  title?: string;
  description?: string;
  integrations?: readonly Integration[];
  productName?: string;
  productLogo?: ReactNode;
} = {}) {
  return (
    <section className="overflow-hidden bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Marketing content */}
        <div>
          <p className="mb-4 text-sm font-medium text-muted-foreground">
            Built to work together
          </p>

          <h2 className="max-w-[16ch] text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            {title}
          </h2>

          <p className="mt-5 max-w-sm text-base leading-relaxed text-pretty text-muted-foreground">
            {description}
          </p>
        </div>

        {/* Integration illustration */}
        <ConnectedNodes
          integrations={integrations}
          productName={productName}
          productLogo={productLogo}
        />
      </div>
    </section>
  );
}
