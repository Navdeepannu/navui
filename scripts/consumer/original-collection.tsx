"use client";

import { AnimatedNumber } from "@/registry/components/animated-numbers";
import { ContributionGraph } from "@/registry/components/contribution-graph";
import {
  ExpandableCard,
  ExpandableCardBody,
  ExpandableCardContent,
  ExpandableCardDescription,
  ExpandableCardHeader,
  ExpandableCardTitle,
  ExpandableCardTrigger,
} from "@/registry/components/expandable-card";
import { KeyboardShortcut } from "@/registry/components/keyboard-shortcut";
import { MagneticButton } from "@/registry/components/magnetic-button";
import { ProximityNav } from "@/registry/components/proximity-nav";
import { RailNav } from "@/registry/components/rail-nav";
import { RichTextEditor } from "@/registry/components/rich-text-editor";

export default function OriginalCollection() {
  return (
    <main className="flex flex-col gap-8 p-6">
      <h1>Original collection</h1>
      <AnimatedNumber value={42} />
      <ContributionGraph
        aria-label="Project activity"
        data={{ days: [{ date: "2026-11-01", count: 3 }] }}
      />
      <ExpandableCard>
        <ExpandableCardTrigger>Review details</ExpandableCardTrigger>
        <ExpandableCardContent>
          <ExpandableCardHeader>
            <ExpandableCardTitle>Review details</ExpandableCardTitle>
            <ExpandableCardDescription>
              Consumer installation example.
            </ExpandableCardDescription>
          </ExpandableCardHeader>
          <ExpandableCardBody>Portable component content.</ExpandableCardBody>
        </ExpandableCardContent>
      </ExpandableCard>
      <KeyboardShortcut
        keys={[
          { key: "Shift", label: "Shift" },
          { key: "p", label: "P" },
        ]}
      />
      <MagneticButton>Save draft</MagneticButton>
      <ProximityNav
        label="Consumer sections"
        items={[{ title: "Details", href: "#details" }]}
      />
      <RailNav
        label="Consumer outline"
        items={[{ label: "Details", href: "#details" }]}
      />
      <RichTextEditor defaultValue="Select text to format" />
      <section id="details">
        <h2>Details</h2>
        <p>
          Six active originals and two archived components use installed
          registry files.
        </p>
      </section>
    </main>
  );
}
