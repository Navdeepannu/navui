"use client";

import { useState } from "react";

import { AIReviewWorkspace } from "@/registry/components/ai-review-workspace";

import { reviewItems } from "./ai-review-workspace";

export default function ReviewRecovery() {
  const [items, setItems] = useState(reviewItems.slice(0, 1));
  const [failed, setFailed] = useState(false);
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        The first save fails in this local example. Retry with the same
        feedback.
      </p>
      <AIReviewWorkspace
        items={items}
        onDecision={async (id, decision) => {
          if (!failed) {
            setFailed(true);
            throw new Error("Simulated save failure");
          }
          setItems((current) =>
            current.map((item) =>
              item.id === id ? { ...item, status: decision.status } : item,
            ),
          );
        }}
      />
    </div>
  );
}
