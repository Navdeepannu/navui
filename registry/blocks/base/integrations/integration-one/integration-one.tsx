import type { ReactNode } from "react";
import {
  siDocker,
  siFlydotio,
  siGithub,
  siGitlab,
  siNpm,
  siVercel,
} from "simple-icons";

import { FloatingLogos } from "@/registry/illustrations/floating-logos";

type ToolGroup = {
  label: string;
  tools: readonly {
    id: string;
    name: string;
    wordmark?: ReactNode;
    icon?: ReactNode;
  }[];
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

const defaultGroups: readonly ToolGroup[] = [
  {
    label: "Source",
    tools: [
      {
        id: "github",
        name: "GitHub",
        icon: <BrandIcon path={siGithub.path} />,
      },
      {
        id: "gitlab",
        name: "GitLab",
        icon: <BrandIcon path={siGitlab.path} className="text-[#FC6D26]" />,
      },
    ],
  },
  {
    label: "Build",
    tools: [
      {
        id: "docker",
        name: "Docker",
        icon: <BrandIcon path={siDocker.path} className="text-[#2496ED]" />,
      },
      {
        id: "npm",
        name: "npm",
        icon: <BrandIcon path={siNpm.path} className="text-[#CB3837]" />,
      },
    ],
  },
  {
    label: "Deploy",
    tools: [
      {
        id: "vercel",
        name: "Vercel",
        icon: <BrandIcon path={siVercel.path} />,
      },
      {
        id: "fly",
        name: "Fly.io",
        icon: (
          <BrandIcon
            path={siFlydotio.path}
            className="text-[#6945B9] dark:text-[#B9A3FF]"
          />
        ),
      },
    ],
  },
];

export default function IntegrationOne({
  title = "Works with the tools you already love",
  description = "Connect your existing stack and keep building without changing the way you work.",
  groups = defaultGroups,
}: {
  title?: string;
  description?: string;
  groups?: readonly ToolGroup[];
} = {}) {
  const tools = groups.flatMap(({ label, tools }) =>
    tools.map((tool) => ({
      ...tool,
      group: label,
    })),
  );

  return (
    <section className="overflow-hidden bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-4 text-sm font-medium text-muted-foreground">
            Seamless integrations
          </p>

          <h2 className="text-4xl tracking-tight text-balance sm:text-5xl">
            {title}
          </h2>

          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-pretty text-muted-foreground">
            {description}
          </p>
        </div>

        <FloatingLogos tools={tools} className="mt-6" />
      </div>
    </section>
  );
}
