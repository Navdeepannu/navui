"use client";

import { useState } from "react";

import {
  AIReviewWorkspace,
  type AIReviewItem,
} from "@/registry/components/ai-review-workspace";

export default function ReviewConsumer() {
  const [items, setItems] = useState<AIReviewItem[]>([
    {
      id: "review-1",
      title: "Independent review item",
      category: "Draft",
      summary: "Check this output.",
      status: "pending",
      output: "A portable review output.",
      reasoning: [
        {
          id: "brief",
          title: "Check source",
          status: "complete",
          detail: "Compared the supplied brief.",
        },
      ],
      details: [{ label: "Source", value: "Consumer fixture" }],
    },
  ]);
  return (
    <AIReviewWorkspace
      items={items}
      onDecision={(id, decision) =>
        setItems((current) =>
          current.map((item) =>
            item.id === id ? { ...item, status: decision.status } : item,
          ),
        )
      }
    />
  );
}
