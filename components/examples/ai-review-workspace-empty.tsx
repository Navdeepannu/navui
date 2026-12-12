"use client";

import { AIReviewWorkspace } from "@/registry/components/ai-review-workspace";

export default function EmptyReviewWorkspace() {
  return (
    <AIReviewWorkspace
      items={[]}
      onDecision={() => {}}
      label="Content review"
    />
  );
}
