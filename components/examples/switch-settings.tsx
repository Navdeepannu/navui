import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/components/field";
import { Switch } from "@/registry/components/switch";

const preferences = [
  {
    label: "Email notifications",
    description: "Receive account and security notices.",
    enabled: true,
  },
  {
    label: "Automatic updates",
    description: "Install the latest version in the background.",
    enabled: true,
  },
  {
    label: "Activity alerts",
    description: "Get alerts when teammates mention you.",
    enabled: false,
  },
];

export default function ApplicationSettings() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend className="sr-only">Workspace preferences</FieldLegend>
      <FieldGroup className="gap-0 divide-y divide-border">
        {preferences.map(({ label, description, enabled }) => (
          <Field
            key={label}
            className="min-h-11 flex-row items-center justify-between gap-4 py-2.5"
          >
            <div className="grid gap-0.5">
              <FieldLabel>{label}</FieldLabel>
              <FieldDescription>{description}</FieldDescription>
            </div>
            <Switch defaultChecked={enabled} />
          </Field>
        ))}
      </FieldGroup>
    </FieldSet>
  );
}
