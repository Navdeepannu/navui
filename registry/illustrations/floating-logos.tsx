import type { ReactNode } from "react";
import { Boxes, Cloud, Code2, GitBranch, Layers3, Zap } from "lucide-react";

type FloatingLogo = {
  id: string;
  name: string;
  group?: string;
  icon?: ReactNode;
  wordmark?: ReactNode;
};

const exampleLogos = [
  { id: "source", name: "Source", icon: <Code2 /> },
  { id: "build", name: "Build", icon: <Boxes /> },
  { id: "branch", name: "Branch", icon: <GitBranch /> },
  { id: "layers", name: "Layers", icon: <Layers3 /> },
  { id: "cloud", name: "Cloud", icon: <Cloud /> },
  { id: "launch", name: "Launch", icon: <Zap /> },
];

export function FloatingLogos({
  tools = exampleLogos,
  className,
  animate = true,
}: {
  tools?: readonly FloatingLogo[];
  className?: string;
  animate?: boolean;
}) {
  if (!tools.length) return null;
  return (
    <div className={className}>
      <div className="relative mx-auto max-w-3xl">
        {/* Decorative dot field */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)] [background-size:18px_18px]"
        />

        <ul className="relative grid grid-cols-3 justify-items-center gap-x-4 gap-y-8 py-12 sm:grid-cols-6 sm:py-16">
          {tools.map(({ id, name, icon, wordmark, group }, index) => (
            <li
              key={`${group}-${id}`}
              className="sm:odd:-translate-y-4 sm:even:translate-y-4"
            >
              <div
                style={{
                  animationDelay: `${(index % 6) * 0.1}s`,
                }}
                className={`grid size-20 place-items-center rounded-2xl border border-border bg-card p-4 shadow-md sm:size-24 sm:rounded-3xl${animate ? "motion-safe:animate-[navui-logo-float_4s_ease-in-out_1]" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className="flex max-w-full items-center justify-center [&_img]:max-h-9 [&_img]:max-w-full [&_svg]:size-9"
                >
                  {wordmark ?? icon ?? name}
                </span>

                <span className="sr-only">{name}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <style>{`
        @keyframes navui-logo-float {
          0%, 100% {
            transform: translateY(0);
          }
          35% {
            transform: translateY(-7px);
          }
          70% {
            transform: translateY(3px);
          }
        }
      `}</style>
    </div>
  );
}
