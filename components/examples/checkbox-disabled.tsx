import { Checkbox } from "@/registry/components/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/registry/components/field";

export default function CheckboxDisabled() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <p className="text-[13px] text-muted-foreground">
        Managed by your organization
      </p>
      <FieldGroup className="gap-0">
        <Field
          disabled
          className="min-h-8 flex-row items-center gap-3 pointer-coarse:min-h-11"
        >
          <Checkbox defaultChecked />
          <FieldLabel>Security alerts</FieldLabel>
        </Field>
        <Field
          disabled
          className="min-h-8 flex-row items-center gap-3 pointer-coarse:min-h-11"
        >
          <Checkbox />
          <FieldLabel>Product announcements</FieldLabel>
        </Field>
      </FieldGroup>
    </div>
  );
}
