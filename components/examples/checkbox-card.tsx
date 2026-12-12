import { Checkbox } from "@/registry/components/checkbox";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/registry/components/field";

const formats = [
  {
    value: "csv",
    label: "CSV spreadsheet",
    description: "Analyze activity in a spreadsheet.",
  },
  {
    value: "pdf",
    label: "PDF summary",
    description: "Share a formatted overview with your team.",
  },
];

export default function SelectableExportFormats() {
  return (
    <FieldGroup className="w-full max-w-sm gap-2">
      {formats.map(({ value, label, description }) => (
        <Field
          key={value}
          name="format"
          className="relative min-h-11 flex-row items-start gap-3 rounded-lg border border-border px-3 py-2.5 hover:bg-muted/40 has-data-checked:border-ring has-data-checked:bg-muted/65"
        >
          <Checkbox
            value={value}
            defaultChecked={value === "csv"}
            className="mt-0.5"
          />
          <div className="grid gap-0.5">
            <FieldLabel className="cursor-pointer after:absolute after:inset-0">
              {label}
            </FieldLabel>
            <FieldDescription>{description}</FieldDescription>
          </div>
        </Field>
      ))}
    </FieldGroup>
  );
}
