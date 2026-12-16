"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
} from "react";
import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

// Geometry is projected with the unchanged Hairline kernel by scripts/illustrations/project-hairline.mjs.
// BEGIN HAIRLINE GEOMETRY
const plates = [
  {
    sil: "M104 214.94L104.46 210.24L105.84 205.58L108.13 201.01L111.31 196.57L115.34 192.32L120.18 188.28L125.79 184.49L132.12 181L139.1 177.84L146.67 175.03L154.75 172.61L163.26 170.6L172.13 169.01L181.27 167.87L190.59 167.17L200 166.94L209.41 167.17L218.73 167.87L227.87 169.01L236.74 170.6L245.25 172.61L253.33 175.03L260.9 177.84L267.88 181L274.21 184.49L279.82 188.28L284.66 192.32L288.69 196.57L291.87 201.01L294.16 205.58L295.54 210.24L296 214.94L296 219.1L295.54 223.8L294.16 228.46L291.87 233.03L288.69 237.47L284.66 241.73L279.82 245.77L274.21 249.55L267.88 253.04L260.9 256.2L253.33 259.01L245.25 261.43L236.74 263.45L227.87 265.03L218.73 266.18L209.41 266.87L200 267.1L190.59 266.87L181.27 266.18L172.13 265.03L163.26 263.45L154.75 261.43L146.67 259.01L139.1 256.2L132.12 253.04L125.79 249.55L120.18 245.77L115.34 241.73L111.31 237.47L108.13 233.03L105.84 228.46L104.46 223.8L104 219.1Z",
    crease:
      "M293.76 214.94L293.31 219.54L291.96 224.09L289.72 228.55L286.62 232.88L282.69 237.04L277.96 240.99L272.48 244.68L266.3 248.09L266.3 248.09L259.48 251.18L252.09 253.92L244.2 256.29L235.88 258.25L227.22 259.8L218.29 260.92L209.19 261.6L200 261.82L190.81 261.6L181.71 260.92L172.78 259.8L164.12 258.25L155.8 256.29L147.91 253.92L140.52 251.18L133.7 248.09L133.7 248.09L127.52 244.68L122.04 240.99L117.31 237.04L113.38 232.88L110.28 228.55L108.04 224.09L106.69 219.54L106.24 214.94",
    y: 214.9430434701952,
    factor: 0,
  },
  {
    sil: "M120.19 205.55L120.59 201.48L121.79 197.44L123.78 193.48L126.53 189.64L130.02 185.94L134.22 182.44L139.08 179.16L144.56 176.14L150.61 173.4L157.17 170.97L164.17 168.87L171.55 167.12L179.24 165.75L187.16 164.75L195.24 164.16L203.39 163.95L211.55 164.16L219.63 164.75L227.55 165.75L235.23 167.12L242.61 168.87L249.62 170.97L256.18 173.4L262.23 176.14L267.71 179.16L272.57 182.44L276.77 185.94L280.26 189.64L283.01 193.48L285 197.44L286.19 201.48L286.59 205.55L286.59 209.71L286.19 213.79L285 217.83L283.01 221.79L280.26 225.63L276.77 229.32L272.57 232.82L267.71 236.1L262.23 239.13L256.18 241.87L249.62 244.3L242.61 246.4L235.23 248.15L227.55 249.52L219.63 250.51L211.55 251.11L203.39 251.31L195.24 251.11L187.16 250.51L179.24 249.52L171.55 248.15L164.17 246.4L157.17 244.3L150.61 241.87L144.56 239.13L139.08 236.1L134.22 232.82L130.02 229.32L126.53 225.63L123.78 221.79L121.79 217.83L120.59 213.79L120.19 209.71Z",
    crease:
      "M284.35 205.55L283.96 209.52L282.8 213.45L280.87 217.31L278.19 221.05L274.79 224.64L270.71 228.04L265.98 231.24L260.64 234.18L260.64 234.18L254.75 236.85L248.37 239.21L241.56 241.26L234.38 242.95L226.9 244.29L219.19 245.26L211.33 245.84L203.39 246.03L195.46 245.84L187.6 245.26L179.89 244.29L172.41 242.95L165.23 241.26L158.42 239.21L152.03 236.85L146.15 234.18L146.15 234.18L140.81 231.24L136.08 228.04L131.99 224.64L128.6 221.05L125.92 217.31L123.99 213.45L122.82 209.52L122.43 205.55",
    y: 205.5549745766021,
    factor: 1.35,
  },
  {
    sil: "M136.39 190.62L136.73 187.17L137.74 183.76L139.42 180.41L141.75 177.15L144.7 174.03L148.25 171.07L152.37 168.29L157.01 165.73L162.13 163.41L167.68 161.36L173.6 159.58L179.85 158.1L186.35 156.94L193.05 156.1L199.89 155.59L206.79 155.42L213.69 155.59L220.52 156.1L227.22 156.94L233.73 158.1L239.97 159.58L245.9 161.36L251.45 163.41L256.57 165.73L261.21 168.29L265.32 171.07L268.88 174.03L271.83 177.15L274.16 180.41L275.84 183.76L276.85 187.17L277.19 190.62L277.19 194.78L276.85 198.23L275.84 201.65L274.16 205L271.83 208.25L268.88 211.37L265.32 214.34L261.21 217.11L256.57 219.67L251.45 221.99L245.9 224.05L239.97 225.82L233.73 227.3L227.22 228.47L220.52 229.3L213.69 229.81L206.79 229.98L199.89 229.81L193.05 229.3L186.35 228.47L179.85 227.3L173.6 225.82L167.68 224.05L162.13 221.99L157.01 219.67L152.37 217.11L148.25 214.34L144.7 211.37L141.75 208.25L139.42 205L137.74 201.65L136.73 198.23L136.39 194.78Z",
    crease:
      "M274.95 190.62L274.62 193.96L273.64 197.27L272.01 200.52L269.76 203.67L266.9 206.69L263.46 209.56L259.48 212.24L254.98 214.72L254.98 214.72L250.03 216.97L244.66 218.96L238.92 220.68L232.87 222.11L226.57 223.24L220.09 224.05L213.47 224.54L206.79 224.7L200.11 224.54L193.49 224.05L187 223.24L180.7 222.11L174.66 220.68L168.92 218.96L163.55 216.97L158.59 214.72L158.59 214.72L154.1 212.24L150.12 209.56L146.68 206.69L143.82 203.67L141.56 200.52L139.94 197.27L138.96 193.96L138.63 190.62",
    y: 190.6243430987886,
    factor: 2.7,
  },
  {
    sil: "M152.58 172.92L152.86 170.1L153.69 167.3L155.06 164.56L156.97 161.9L159.38 159.35L162.29 156.92L165.66 154.65L169.45 152.56L173.64 150.66L178.18 148.98L183.03 147.52L188.14 146.31L193.46 145.36L198.95 144.68L204.54 144.26L210.18 144.12L215.83 144.26L221.42 144.68L226.9 145.36L232.22 146.31L237.33 147.52L242.18 148.98L246.72 150.66L250.91 152.56L254.71 154.65L258.07 156.92L260.98 159.35L263.4 161.9L265.3 164.56L266.68 167.3L267.5 170.1L267.78 172.92L267.78 177.08L267.5 179.9L266.68 182.7L265.3 185.44L263.4 188.1L260.98 190.66L258.07 193.08L254.71 195.35L250.91 197.44L246.72 199.34L242.18 201.03L237.33 202.48L232.22 203.69L226.9 204.64L221.42 205.33L215.83 205.74L210.18 205.88L204.54 205.74L198.95 205.33L193.46 204.64L188.14 203.69L183.03 202.48L178.18 201.03L173.64 199.34L169.45 197.44L165.66 195.35L162.29 193.08L159.38 190.66L156.97 188.1L155.06 185.44L153.69 182.7L152.86 179.9L152.58 177.08Z",
    crease:
      "M265.54 172.92L265.28 175.64L264.48 178.32L263.16 180.96L261.33 183.52L259.01 185.97L256.21 188.3L252.98 190.48L249.33 192.5L249.33 192.5L245.3 194.32L240.94 195.94L236.28 197.33L231.37 198.5L226.25 199.41L220.98 200.07L215.61 200.47L210.18 200.6L204.76 200.47L199.38 200.07L194.11 199.41L189 198.5L184.09 197.33L179.43 195.94L175.06 194.32L171.04 192.5L171.04 192.5L167.39 190.48L164.15 188.3L161.36 185.97L159.04 183.52L157.21 180.96L155.89 178.32L155.09 175.64L154.82 172.92",
    y: 172.9224303288649,
    factor: 4.050000000000001,
  },
  {
    sil: "M168.78 152.45L168.99 150.25L169.64 148.08L170.71 145.95L172.19 143.88L174.07 141.89L176.33 140L178.95 138.24L181.9 136.61L185.16 135.13L188.69 133.82L192.46 132.69L196.43 131.75L200.57 131.01L204.84 130.48L209.19 130.16L213.58 130.05L217.97 130.16L222.32 130.48L226.58 131.01L230.72 131.75L234.7 132.69L238.47 133.82L242 135.13L245.25 136.61L248.21 138.24L250.83 140L253.09 141.89L254.97 143.88L256.45 145.95L257.52 148.08L258.16 150.25L258.38 152.45L258.38 156.61L258.16 158.8L257.52 160.98L256.45 163.11L254.97 165.18L253.09 167.17L250.83 169.05L248.21 170.82L245.25 172.45L242 173.92L238.47 175.23L234.7 176.36L230.72 177.3L226.58 178.04L222.32 178.58L217.97 178.9L213.58 179.01L209.19 178.9L204.84 178.58L200.57 178.04L196.43 177.3L192.46 176.36L188.69 175.23L185.16 173.92L181.9 172.45L178.95 170.82L176.33 169.05L174.07 167.17L172.19 165.18L170.71 163.11L169.64 160.98L168.99 158.8L168.78 156.61Z",
    crease:
      "M256.14 152.45L255.93 154.54L255.32 156.6L254.3 158.63L252.9 160.59L251.11 162.48L248.96 164.27L246.48 165.95L243.67 167.5L243.67 167.5L240.58 168.9L237.22 170.14L233.64 171.22L229.86 172.11L225.93 172.81L221.88 173.32L217.75 173.63L213.58 173.73L209.4 173.63L205.27 173.32L201.22 172.81L197.29 172.11L193.51 171.22L189.93 170.14L186.58 168.9L183.48 167.5L183.48 167.5L180.68 165.95L178.19 164.27L176.04 162.48L174.26 160.59L172.85 158.63L171.83 156.6L171.22 154.54L171.02 152.45",
    y: 152.44923626683095,
    factor: 5.4,
  },
] as const;
// END HAIRLINE GEOMETRY

function Plate({
  plate,
  gap,
  selected,
}: {
  plate: (typeof plates)[number];
  gap: MotionValue<number>;
  selected: boolean;
}) {
  const transform = useTransform(
    gap,
    (value) => `translateY(${-value * plate.factor}px)`,
  );
  return (
    <motion.g style={{ transform }}>
      <path
        d={plate.sil}
        fill="var(--illustration-surface, var(--background))"
      />
      <path
        d={plate.sil}
        stroke="currentColor"
        strokeOpacity={selected ? 0.95 : 0.4}
        fill="none"
      />
      <path
        d={plate.crease}
        stroke="currentColor"
        strokeOpacity=".18"
        fill="none"
      />
    </motion.g>
  );
}

export type ContourStackProps = Omit<ComponentProps<"button">, "children"> & {
  /** Separation strength, clamped from 0 to 1. */
  intensity?: number;
};

/** Pointer-responsive layers. Press to hold the open pose; press again to return to rest. */
export function ContourStack({
  intensity = 0.5,
  className,
  style,
  onClick,
  onPointerMove,
  onPointerLeave,
  disabled,
  ...props
}: ContourStackProps) {
  const ref = useRef<SVGSVGElement>(null);
  const description = useId();
  const reducedMotion = useReducedMotion() ?? true;
  const gap = useSpring(0, { stiffness: 100, damping: 18, mass: 1 });
  const [held, setHeld] = useState(false);
  const [active, setActive] = useState(plates.length - 1);
  const reach =
    4 +
    Math.max(0, Math.min(1, Number.isFinite(intensity) ? intensity : 0.5)) * 14;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (reducedMotion) gap.jump(held ? reach : 0);
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) gap.jump(held ? reach : 0);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [gap, held, reach, reducedMotion]);

  function move(event: PointerEvent<HTMLButtonElement>) {
    onPointerMove?.(event);
    if (
      event.defaultPrevented ||
      disabled ||
      held ||
      event.pointerType !== "mouse"
    )
      return;
    // The button's rest bounds never follow the moving plates: hit testing cannot flicker.
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = ((event.clientX - bounds.left) / bounds.width) * 400;
    const y = ((event.clientY - bounds.top) / bounds.height) * 320;
    const inside = x > 55 && x < 345 && y > 60 && y < 285;
    setActive(
      inside
        ? plates.reduce<number>(
            (best, plate, index) =>
              Math.abs(y - plate.y) < Math.abs(y - plates[best].y)
                ? index
                : best,
            0,
          )
        : plates.length - 1,
    );
    const next = inside ? Math.max(0, Math.min(1, (x - 55) / 290)) * reach : 0;
    if (reducedMotion) gap.jump(0);
    else gap.set(next);
  }

  return (
    <button
      type="button"
      {...props}
      disabled={disabled}
      aria-label={props["aria-label"] ?? "Explore contour stack"}
      aria-describedby={[props["aria-describedby"], description]
        .filter(Boolean)
        .join(" ")}
      aria-pressed={held}
      className={`block aspect-5/4 w-full max-w-md rounded-lg text-foreground outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 ${className ?? ""}`}
      style={{ padding: 0, ...style }}
      onPointerMove={move}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (held || event.defaultPrevented) return;
        setActive(plates.length - 1);
        gap.set(0);
      }}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        setHeld(!held);
        const next = held ? 0 : reach;
        if (reducedMotion || event.detail === 0) gap.jump(next);
        else gap.set(next);
      }}
    >
      <span id={description} className="sr-only">
        Move across to separate the layers. Press to hold or release the open
        view.
      </span>
      <svg
        ref={ref}
        aria-hidden="true"
        viewBox="0 0 400 320"
        fill="none"
        className="block size-full"
        strokeWidth=".9"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {plates.map((plate, index) => (
          <Plate
            key={index}
            plate={plate}
            gap={gap}
            selected={index === active}
          />
        ))}
      </svg>
    </button>
  );
}
