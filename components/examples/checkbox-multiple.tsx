"use client";

import { CheckboxGroup } from "@ui-sdk/react/checkbox";

import { Checkbox } from "@/registry/components/checkbox";
import { FieldLegend, FieldSet } from "@/registry/components/field";

const channels = [
  { value: "email", label: "Email" },
  { value: "in-app", label: "In-app inbox" },
  { value: "push", label: "Push notifications" },
];

export default function NotificationChannels() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend>Notification channels</FieldLegend>
      <CheckboxGroup
        name="channels"
        defaultValue={["email", "in-app"]}
        className="grid"
      >
        {channels.map(({ value, label }) => (
          <label
            key={value}
            className="flex min-h-8 cursor-pointer items-center gap-3 text-[13px] pointer-coarse:min-h-11"
          >
            <Checkbox value={value} />
            {label}
          </label>
        ))}
      </CheckboxGroup>
    </FieldSet>
  );
}
