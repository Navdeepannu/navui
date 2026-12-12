import type { ReactNode } from "react";
import {
  siDocker,
  siFlydotio,
  siGithub,
  siGitlab,
  siNpm,
  siVercel,
} from "simple-icons";

type Tool = {
  id: string;
  name: string;
  icon?: ReactNode;
  wordmark?: ReactNode;
};

type ToolGroup = {
  label: string;
  tools: readonly Tool[];
};

type ToolchainIndexProps = {
  title?: string;
  description?: string;
  groups?: readonly ToolGroup[];
};

function BrandIcon({ path, className }: { path: string; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={`size-6 shrink-0 ${className ?? ""}`}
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

export default function ToolchainIndex({
  title = "Works with your existing stack.",
  description = "From source control to deployment, connect the tools your team already uses.",
  groups = defaultGroups,
}: ToolchainIndexProps = {}) {
  return (
    <section className="bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-xl text-center">
          <p className="mb-3 text-sm font-medium text-muted-foreground">
            Integrations
          </p>

          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {title}
          </h2>

          {description && (
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">
              {description}
            </p>
          )}
        </div>

        {groups.length > 0 && (
          <dl className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border shadow-xs sm:mt-12 md:grid-cols-3">
            {groups.map(({ label, tools }, index) => (
              <div key={label} className="min-w-0 bg-background p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <dt className="text-sm font-medium text-muted-foreground">
                    {label}
                  </dt>

                  <span
                    aria-hidden="true"
                    className="font-mono text-xs text-muted-foreground tabular-nums"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <dd className="mt-6 border-t border-border pt-6">
                  <ul className="grid gap-5">
                    {tools.map(({ id, name, icon, wordmark }) => (
                      <li key={id} className="flex min-w-0 items-center gap-3">
                        {wordmark ? (
                          <>
                            <span
                              aria-hidden="true"
                              className="inline-flex max-w-full min-w-0 items-center [&_img]:max-h-7 [&_svg]:max-h-7"
                            >
                              {wordmark}
                            </span>

                            <span className="sr-only">{name}</span>
                          </>
                        ) : (
                          <>
                            {icon && (
                              <span
                                aria-hidden="true"
                                className="inline-grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-muted/40 [&_svg]:size-6"
                              >
                                {icon}
                              </span>
                            )}

                            <span className="min-w-0 text-base font-semibold tracking-tight wrap-anywhere">
                              {name}
                            </span>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
