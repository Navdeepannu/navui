"use client";

import { useEffect, useMemo, useRef, type ComponentProps } from "react";
import { cn } from "cn";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

export type BusinessMetric = {
  value: number;
  label: string;
  detail?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
};

export type AnimatedStatValueProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
};

export type StatsSectionOneProps = ComponentProps<"section"> & {
  eyebrow?: string;
  heading?: string;
  description?: string;
  metrics?: readonly BusinessMetric[];
};

const defaultMetrics: readonly BusinessMetric[] = [
  { value: 99.9, suffix: "%", decimals: 1, label: "Uptime" },
  { value: 150, suffix: "+", label: "Countries reached" },
  { value: 3.2, suffix: "×", decimals: 1, label: "Performance" },
  { value: 24, suffix: "k+", label: "Active users" },
];

export function AnimatedStatValue({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 1.1,
  className,
}: AnimatedStatValueProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(ref, {
    once: true,
    amount: 0.6,
  });

  const animatedValue = useMotionValue(value);

  const formatter = useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [decimals],
  );

  const formattedValue = useTransform(
    animatedValue,
    (latest) => `${prefix}${formatter.format(latest)}${suffix}`,
  );

  const finalValue = `${prefix}${formatter.format(value)}${suffix}`;

  useEffect(() => {
    if (!isInView) return;

    if (shouldReduceMotion) {
      animatedValue.set(value);
      return;
    }

    if (!hasAnimated.current) {
      hasAnimated.current = true;
      animatedValue.set(0);
    }
    const controls = animate(animatedValue, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
    });

    return () => controls.stop();
  }, [animatedValue, duration, isInView, shouldReduceMotion, value]);

  return (
    <span ref={ref} className={cn("inline-block tabular-nums", className)}>
      <motion.span aria-hidden>{formattedValue}</motion.span>
      <span className="sr-only">{finalValue}</span>
    </span>
  );
}

export function StatsSectionOne({
  className,
  heading = "By the numbers",
  description,
  metrics = defaultMetrics,
  eyebrow = metrics === defaultMetrics ? "Example metrics" : undefined,
  ...props
}: StatsSectionOneProps) {
  return (
    <section
      data-slot="stats-section-one"
      className={cn("bg-background py-16 text-foreground sm:py-24", className)}
      {...props}
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.72fr)] lg:items-end">
          <div className="max-w-3xl">
            {eyebrow && (
              <p className="mb-4 text-sm font-medium text-muted-foreground">
                {eyebrow}
              </p>
            )}

            <h2 className="max-w-xl text-4xl font-normal tracking-tight text-balance sm:text-4xl lg:text-5xl">
              {heading}
            </h2>
          </div>

          {description && (
            <p className="max-w-xl text-base leading-7 text-pretty text-muted-foreground lg:justify-self-end">
              {description}
            </p>
          )}
        </div>

        <dl className="mt-12 grid border-y border-border sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {metrics.map((metric, index) => (
            <div
              key={`${metric.value}-${metric.label}`}
              className={cn(
                "min-w-0 p-6 sm:p-8",
                index > 0 && "border-t sm:border-t-0",
                index % 2 !== 0 && "sm:border-l",
                index >= 2 && "sm:border-t",
                index > 0 && "lg:border-t-0 lg:border-l",
              )}
            >
              <dd className="text-5xl font-normal tracking-tighter sm:text-6xl">
                <AnimatedStatValue
                  value={metric.value}
                  prefix={metric.prefix}
                  suffix={metric.suffix}
                  decimals={metric.decimals}
                />
              </dd>

              <dt className="mt-3 text-sm font-medium text-muted-foreground">
                {metric.label}
              </dt>

              {metric.detail ? (
                <dd className="mt-3 text-sm leading-6 text-muted-foreground">
                  {metric.detail}
                </dd>
              ) : null}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default StatsSectionOne;
