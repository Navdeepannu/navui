import type { IllustrationSlug } from "@/registry/illustration-catalog";
import { ActivityMatrix } from "@/registry/illustrations/activity-matrix";
import { AIAgentHandoff } from "@/registry/illustrations/ai-agent-handoff";
import { AIContextWindow } from "@/registry/illustrations/ai-context-window";
import { AIDocumentProcessing } from "@/registry/illustrations/ai-document-processing";
import { AIModelRouting } from "@/registry/illustrations/ai-model-routing";
import { AISemanticSearch } from "@/registry/illustrations/ai-semantic-search";
import { AITokenStream } from "@/registry/illustrations/ai-token-stream";
import { BrandConnection } from "@/registry/illustrations/brand-connection";
import { ConnectedNodes } from "@/registry/illustrations/connected-nodes";
import { ConnectionKnot } from "@/registry/illustrations/connection-knot";
import { ContourStack } from "@/registry/illustrations/contour-stack";
import { DesignedForFocusIllustration } from "@/registry/illustrations/designed-for-focus";
import { DottedWorldMap } from "@/registry/illustrations/dotted-world-map";
import { FastByDefaultIllustration } from "@/registry/illustrations/fast-by-default";
import { FlexibleAtScaleIllustration } from "@/registry/illustrations/flexible-at-scale";
import { FloatingLogos } from "@/registry/illustrations/floating-logos";
import { Globe } from "@/registry/illustrations/globe";
import { GrowthSparkline } from "@/registry/illustrations/growth-sparkline";
import { IntegrationWorkflowIllustration } from "@/registry/illustrations/integration-workflow";
import { LatencyVisualization } from "@/registry/illustrations/latency-visualization";
import { LayerStack } from "@/registry/illustrations/layer-stack";
import { RadialGauge } from "@/registry/illustrations/radial-gauge";
import { ReleaseWorkflowIllustration } from "@/registry/illustrations/release-workflow";
import { RevisionCyclesIllustration } from "@/registry/illustrations/revision-cycles";
import { SpendWorkflowIllustration } from "@/registry/illustrations/spend-workflow";
import { UptimeTracker } from "@/registry/illustrations/uptime-tracker";

const previews = {
  "ai-context-window": () => <AIContextWindow />,
  "ai-semantic-search": () => <AISemanticSearch />,
  "ai-model-routing": () => <AIModelRouting />,
  "ai-document-processing": () => <AIDocumentProcessing />,
  "ai-token-stream": () => <AITokenStream />,
  "ai-agent-handoff": () => <AIAgentHandoff />,

  "layer-stack": () => <LayerStack />,
  "contour-stack": () => <ContourStack />,
  "connection-knot": () => <ConnectionKnot className="max-w-lg" />,
  "brand-connection": () => <BrandConnection className="w-full" />,
  "uptime-tracker": () => <UptimeTracker className="w-full max-w-xs" />,
  "growth-sparkline": () => (
    <GrowthSparkline animate className="w-full max-w-xl text-foreground" />
  ),
  "radial-gauge": () => <RadialGauge className="size-36 text-foreground" />,
  "activity-matrix": () => (
    <ActivityMatrix className="w-full max-w-60 text-foreground" />
  ),
  "latency-visualization": () => (
    <LatencyVisualization
      threshold={125}
      className="w-full max-w-xs text-foreground"
    />
  ),
  "dotted-world-map": () => (
    <DottedWorldMap
      connections={[
        [0, 1],
        [1, 2],
      ]}
      className="w-full max-w-md text-foreground"
    />
  ),
  globe: ({ compact }: PreviewProps) => (
    <Globe animate={!compact} className="max-w-48 text-foreground" />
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
      className={`flex w-full min-w-0 items-center justify-center px-4 ${slug.startsWith("ai-") ? "py-2" : compact ? "min-h-64 py-8" : "min-h-64 py-6"}`}
    >
      <Preview compact={compact} />
    </div>
  );
}
