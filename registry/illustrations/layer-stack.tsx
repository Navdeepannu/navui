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
    sil: "M101.22 205.89L102.19 203.44L104.96 201.37L172.85 167.43L177 166.04L181.9 165.55L186.8 166.04L190.95 167.43L295.04 219.47L297.81 221.54L298.78 223.99L298.78 228.15L297.81 230.6L295.04 232.68L227.15 266.62L223 268L218.1 268.49L213.2 268L209.05 266.62L104.96 214.57L102.19 212.5L101.22 210.05Z",
    crease:
      "M296.54 223.99L295.74 226.01L293.45 227.73L225.57 261.67L222.14 262.81L218.1 263.22L214.06 262.81L210.63 261.67L106.55 209.63L104.26 207.91L103.46 205.89",
    y: 214.9430434701952,
    factor: 0,
  },
  {
    sil: "M103.48 187.62L104.45 185.18L107.23 183.1L175.11 149.16L179.26 147.77L184.16 147.28L189.06 147.77L193.21 149.16L297.3 201.2L300.07 203.28L301.05 205.73L301.05 209.88L300.07 212.33L297.3 214.41L229.42 248.35L225.26 249.74L220.36 250.22L215.47 249.74L211.31 248.35L107.23 196.31L104.45 194.23L103.48 191.78Z",
    crease:
      "M298.81 205.73L298 207.75L295.71 209.46L227.83 243.4L224.41 244.55L220.36 244.95L216.32 244.55L212.9 243.4L108.81 191.36L106.52 189.65L105.72 187.62",
    y: 196.67544527532226,
    factor: 1.6,
  },
  {
    sil: "M105.74 163.81L106.72 161.37L109.49 159.29L177.37 125.35L181.53 123.96L186.42 123.47L191.32 123.96L195.47 125.35L299.56 177.39L302.34 179.47L303.31 181.92L303.31 186.07L302.34 188.52L299.56 190.6L231.68 224.54L227.53 225.93L222.63 226.41L217.73 225.93L213.58 224.54L109.49 172.5L106.72 170.42L105.74 167.97Z",
    crease:
      "M301.07 181.92L300.27 183.94L297.98 185.65L230.09 219.59L226.67 220.74L222.63 221.14L218.59 220.74L215.16 219.59L111.07 167.55L108.79 165.83L107.98 163.81",
    y: 172.8652844962289,
    factor: 3.2,
  },
  {
    sil: "M108 134.46L108.98 132.01L111.75 129.94L179.64 95.99L183.79 94.61L188.69 94.12L193.58 94.61L197.74 95.99L301.82 148.04L304.6 150.11L305.57 152.56L305.57 156.72L304.6 159.17L301.82 161.25L233.94 195.19L229.79 196.57L224.89 197.06L219.99 196.57L215.84 195.19L111.75 143.14L108.98 141.07L108 138.62Z",
    crease:
      "M303.33 152.56L302.53 154.58L300.24 156.3L232.36 190.24L228.93 191.38L224.89 191.78L220.85 191.38L217.42 190.24L113.34 138.2L111.05 136.48L110.24 134.46",
    y: 143.51256113291515,
    factor: 4.800000000000001,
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

export type LayerStackProps = Omit<ComponentProps<"button">, "children"> & {
  /** Separation strength, clamped from 0 to 1. */
  intensity?: number;
};

/** Pointer-responsive layers. Press to hold the open pose; press again to return to rest. */
export function LayerStack({
  intensity = 0.5,
  className,
  style,
  onClick,
  onPointerMove,
  onPointerLeave,
  disabled,
  ...props
}: LayerStackProps) {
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
      aria-label={props["aria-label"] ?? "Explore layer stack"}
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
