"use client";

import { CheckboxGroup } from "@ui-sdk/react/checkbox";

import { Checkbox } from "@/registry/components/checkbox";
import { FieldLegend, FieldSet } from "@/registry/components/field";

const sections = [
  { value: "summary", label: "Activity summary" },
  { value: "deployments", label: "Deployment history" },
  { value: "incidents", label: "Incident log" },
];

export default function SelectReportSections() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend>Report sections</FieldLegend>
      <CheckboxGroup
        name="sections"
        allValues={sections.map(({ value }) => value)}
        defaultValue={["summary"]}
        className="grid"
      >
        <label className="flex min-h-8 cursor-pointer items-center gap-3 text-[13px] font-medium pointer-coarse:min-h-11">
          <Checkbox parent />
          Select all sections
        </label>
        <div className="mt-1 grid border-s ps-4">
          {sections.map(({ value, label }) => (
            <label
              key={value}
              className="flex min-h-8 cursor-pointer items-center gap-3 text-[13px] pointer-coarse:min-h-11"
            >
              <Checkbox value={value} />
              {label}
            </label>
          ))}
        </div>
      </CheckboxGroup>
    </FieldSet>
  );
}
