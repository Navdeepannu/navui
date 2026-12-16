import type { IllustrationSlug } from "@/registry/illustration-catalog";
import { ActivityMatrix } from "@/registry/illustrations/activity-matrix";
import { BrandConnection } from "@/registry/illustrations/brand-connection";
import { ComparisonBars } from "@/registry/illustrations/comparison-bars";
import { ConnectedNodes } from "@/registry/illustrations/connected-nodes";
import { ConnectionKnot } from "@/registry/illustrations/connection-knot";
import { DesignedForFocusIllustration } from "@/registry/illustrations/designed-for-focus";
import { DottedWorldMap } from "@/registry/illustrations/dotted-world-map";
import { FastByDefaultIllustration } from "@/registry/illustrations/fast-by-default";
import { FlexibleAtScaleIllustration } from "@/registry/illustrations/flexible-at-scale";
import { FloatingLogos } from "@/registry/illustrations/floating-logos";
import { Globe } from "@/registry/illustrations/globe";
import { GrowthSparkline } from "@/registry/illustrations/growth-sparkline";
import { IntegrationWorkflowIllustration } from "@/registry/illustrations/integration-workflow";
import { LatencyVisualization } from "@/registry/illustrations/latency-visualization";
import { RadialGauge } from "@/registry/illustrations/radial-gauge";
import { ReleaseWorkflowIllustration } from "@/registry/illustrations/release-workflow";
import { RevisionCyclesIllustration } from "@/registry/illustrations/revision-cycles";
import { SpendWorkflowIllustration } from "@/registry/illustrations/spend-workflow";
import { UptimeTracker } from "@/registry/illustrations/uptime-tracker";

const previews = {
  "connection-knot": () => <ConnectionKnot className="max-w-lg" />,
  "brand-connection": () => <BrandConnection className="w-full" />,
  "uptime-tracker": () => <UptimeTracker className="w-full max-w-xs" />,
  "growth-sparkline": () => (
    <GrowthSparkline animate className="w-full max-w-xs text-chart-2" />
  ),
  "radial-gauge": () => <RadialGauge className="size-36 text-chart-2" />,
  "activity-matrix": () => (
    <ActivityMatrix className="w-full max-w-60 text-chart-2" />
  ),
  "comparison-bars": () => (
    <ComparisonBars className="w-full max-w-60 text-chart-2" />
  ),
  "latency-visualization": () => (
    <LatencyVisualization
      threshold={125}
      className="w-full max-w-xs text-chart-2"
    />
  ),
  "dotted-world-map": () => (
    <DottedWorldMap
      connections={[
        [0, 1],
        [1, 2],
      ]}
      className="w-full max-w-md text-chart-2"
    />
  ),
  globe: ({ compact }: PreviewProps) => (
    <Globe animate={!compact} className="max-w-48 text-chart-2" />
  ),
  "floating-logos": ({ compact }: PreviewProps) => (
    <FloatingLogos animate={!compact} className="w-full" />
  ),
  "connected-nodes": () => <ConnectedNodes className="w-full max-w-xs" />,
  "designed-for-focus": () => <DesignedForFocusIllustration />,
  "fast-by-default": () => <FastByDefaultIllustration />,
  "flexible-at-scale": () => <FlexibleAtScaleIllustration />,
  "release-workflow": () => (
    <div className="w-full">
      <ReleaseWorkflowIllustration autoPlay={false} />
    </div>
  ),
  "revision-cycles": () => (
    <div className="w-full max-w-sm">
      <RevisionCyclesIllustration />
    </div>
  ),
  "spend-workflow": () => <SpendWorkflowIllustration />,
  "integration-workflow": () => <IntegrationWorkflowIllustration />,
} satisfies Record<IllustrationSlug, React.ComponentType<PreviewProps>>;

type PreviewProps = { compact?: boolean };

export function IllustrationPreview({
  slug,
  compact,
}: PreviewProps & { slug: IllustrationSlug }) {
  const Preview = previews[slug];
  return (
    <div
      className={`flex w-full min-w-0 items-center justify-center px-4 ${compact ? "min-h-64 py-8" : "min-h-64 py-6"}`}
    >
      <Preview compact={compact} />
    </div>
  );
}
