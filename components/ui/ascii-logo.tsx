import { cn } from "cn";

type AsciiLogoProps = {
  src: string;
  className?: string;
  logoClassName?: string;
};

const characters =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*+=:";

function generateAscii(columns = 256, rows = 48) {
  let seed = 42;

  return Array.from({ length: rows }, () =>
    Array.from({ length: columns }, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;

      return characters[seed % characters.length];
    }).join(""),
  ).join("\n");
}

const ascii = generateAscii();

const textClassName = `
  pointer-events-none absolute top-1/2 left-1/2
  -translate-x-1/2 -translate-y-1/2
  select-none whitespace-pre font-mono
  text-[8px] leading-[10px] tracking-[0.12em]
`;

export function AsciiLogo({ src, className, logoClassName }: AsciiLogoProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate h-56 overflow-hidden rounded-xl border bg-muted/30",
        className,
      )}
    >
      {/* Background ASCII field */}
      <pre className={cn(textClassName, "text-foreground/[0.12]")}>{ascii}</pre>

      {/* Logo mask */}
      <div
        className={cn(
          "absolute top-1/2 left-1/2 h-[70%] w-[40%] max-w-44",
          "-translate-x-1/2 -translate-y-1/2",
          logoClassName,
        )}
        style={{
          maskImage: `url("${src}")`,
          maskSize: "contain",
          maskPosition: "center",
          maskRepeat: "no-repeat",
          maskMode: "alpha",
        }}
      >
        {/* Foreground ASCII field */}
        <pre className={cn(textClassName, "text-foreground/90")}>{ascii}</pre>
      </div>
    </div>
  );
}
