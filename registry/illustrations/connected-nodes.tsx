import type { ReactNode } from "react";

export type ConnectedNode = {
  id: string;
  name: string;
  logo?: ReactNode;
  href?: string;
};

const logoClassName = `
  grid size-16 place-items-center rounded-2xl
  border border-border bg-card shadow-md
  sm:size-20 [&_svg]:size-8 [&_img]:size-8
`;

const sampleNodes = [
  { id: "source", name: "Source", logo: "S" },
  { id: "build", name: "Build", logo: "B" },
  { id: "publish", name: "Publish", logo: "P" },
];

export function ConnectedNodes({
  integrations = sampleNodes,
  productName = "Workspace",
  productLogo,
  className,
  animate = true,
}: {
  integrations?: readonly ConnectedNode[];
  productName?: string;
  productLogo?: ReactNode;
  className?: string;
  animate?: boolean;
}) {
  if (!integrations.length) return null;
  return (
    <div className={className}>
      <div className="relative min-w-0 overflow-x-auto px-1 py-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)] [background-size:16px_16px]"
        />

        <div
          className="relative"
          style={{
            minWidth: `${integrations.length * 76}px`,
          }}
        >
          {/* Brand logos */}
          <ul
            className="grid justify-items-center"
            style={{
              gridTemplateColumns: `repeat(${integrations.length}, minmax(0, 1fr))`,
            }}
          >
            {integrations.map(({ id, name, logo, href }) => {
              const content = (
                <>
                  <span aria-hidden="true" className="grid place-items-center">
                    {logo ?? name}
                  </span>

                  <span className="sr-only">{name}</span>
                </>
              );

              return (
                <li key={id}>
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${name} (opens in a new tab)`}
                      className={`${logoClassName} transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring`}
                    >
                      {content}
                    </a>
                  ) : (
                    <div className={logoClassName}>{content}</div>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Connection paths */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 100"
            preserveAspectRatio="none"
            className="block h-24 w-full overflow-visible"
            fill="none"
          >
            {integrations.map(({ id }, index) => {
              const x = ((index + 0.5) / integrations.length) * 600;

              const path = `M ${x} 0 C ${x} 65, 300 35, 300 100`;

              return (
                <g key={id}>
                  {/* Static connection */}
                  <path
                    d={path}
                    stroke="currentColor"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                    className="text-border"
                  />

                  {/* Animated signal */}
                  {animate && (
                    <path
                      d={path}
                      pathLength={100}
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray="6 94"
                      vectorEffect="non-scaling-stroke"
                      style={{
                        animationDelay: `${(index % 4) * 0.15}s`,
                      }}
                      className="text-foreground/70 opacity-0 motion-safe:animate-[navui-integration-signal_2s_ease-in-out_2] motion-reduce:hidden"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Central product */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-border bg-card py-3 pr-5 pl-3 shadow-lg">
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-lg bg-foreground text-background [&_svg]:size-5"
              >
                {productLogo ?? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m12 2 10 5-10 5L2 7l10-5Z" />
                    <path d="m2 12 10 5 10-5" />
                    <path d="m2 17 10 5 10-5" />
                  </svg>
                )}
              </span>

              <span className="text-sm font-semibold tracking-tight">
                {productName}
              </span>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes navui-integration-signal {
          0% {
            stroke-dashoffset: 100;
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          85% {
            opacity: 1;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
