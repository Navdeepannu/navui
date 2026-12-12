"use client";

import { useState } from "react";

import {
  AIReviewWorkspace,
  type AIReviewItem,
  type ReviewDecision,
} from "@/registry/components/ai-review-workspace";

export const reviewItems: AIReviewItem[] = [
  {
    id: "RV-01",
    title: "Announce workspace retention controls",
    category: "Release note",
    summary:
      "Review a release draft for accuracy, tone, and the limits of the new controls.",
    status: "pending",
    output: (
      <>
        <h4 className="text-base font-semibold">
          More control over workspace history
        </h4>
        <p>
          Workspace owners can now choose how long completed review items remain
          visible. The setting applies to future reviews and can be changed from
          Workspace Settings.
        </p>
        <p>
          Before enabling a shorter retention period, check whether your team
          needs to keep a separate record of review decisions. Existing export
          workflows remain available.
        </p>
        <p>
          Availability and retention options should be confirmed against the
          release brief before this draft is published.
        </p>
      </>
    ),
    reasoning: [
      {
        id: "brief",
        title: "Read the release brief",
        status: "complete",
        detail:
          "The brief introduces a workspace-owner setting for future completed reviews.",
      },
      {
        id: "limits",
        title: "Keep the limitations visible",
        status: "complete",
        detail:
          "The draft avoids promising retroactive cleanup or compliance guarantees.",
      },
      {
        id: "review",
        title: "Flag availability for verification",
        status: "complete",
        detail:
          "A reviewer should confirm rollout details before approving publication.",
      },
    ],
    details: [
      { label: "Source", value: "Authored release brief · local fixture" },
      { label: "Audience", value: "Workspace owners" },
      {
        label: "Review criteria",
        value: "Factual scope, clear limitations, and concise language.",
      },
      {
        label: "Delivery",
        value:
          "Approving records a local review decision. Nothing is published.",
      },
    ],
  },
  {
    id: "RV-02",
    title: "Respond to an export question",
    category: "Support response",
    summary:
      "Check that the response gives a clear next step without promising unsupported behavior.",
    status: "pending",
    output: (
      <>
        <h4 className="text-base font-semibold">Finding your review export</h4>
        <p>
          Open the completed review, then choose Export from its action menu. If
          the export is unavailable, ask a workspace owner to confirm your
          access.
        </p>
        <p>
          Please share the review identifier with support if the action is still
          missing. Avoid including confidential output in a public support
          channel.
        </p>
      </>
    ),
    reasoning: [
      {
        id: "steps",
        title: "Identify the next step",
        status: "complete",
        detail:
          "Give a concrete navigation path and explain what to do when it is unavailable.",
      },
    ],
    details: [
      { label: "Source", value: "Support scenario · local fixture" },
      {
        label: "Review criteria",
        value:
          "Actionable guidance and responsible handling of review content.",
      },
    ],
  },
  {
    id: "RV-03",
    title: "Outline keyboard review checks",
    category: "Implementation plan",
    summary: "An already reviewed checklist remains available for inspection.",
    status: "approved",
    output: (
      <>
        <h4 className="text-base font-semibold">Keyboard review checklist</h4>
        <ol className="list-decimal ps-5">
          <li>Traverse the queue and open an output.</li>
          <li>Switch tabs and inspect the supporting explanation.</li>
          <li>Resize with arrow keys and restore the default layout.</li>
          <li>Record a decision and verify focus recovery.</li>
        </ol>
      </>
    ),
    reasoning: [
      {
        id: "coverage",
        title: "Cover the complete review path",
        status: "complete",
        detail:
          "Include navigation, layout, inspection, and the final review decision.",
      },
    ],
    details: [
      { label: "Source", value: "Keyboard test brief · local fixture" },
      { label: "Decision", value: "Approved in the initial fixture." },
    ],
  },
];

export default function AIReviewWorkspaceExample() {
  const [items, setItems] = useState(reviewItems);
  async function save(id: string, decision: ReviewDecision) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              status: decision.status,
              details: decision.feedback
                ? [
                    ...item.details,
                    { label: "Requested changes", value: decision.feedback },
                  ]
                : item.details,
            }
          : item,
      ),
    );
  }
  return (
    <div className="w-full max-w-6xl">
      <AIReviewWorkspace items={items} onDecision={save} />
    </div>
  );
}
