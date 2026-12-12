import { Field, FieldGroup, FieldLabel } from "@/registry/components/field";
import { Switch } from "@/registry/components/switch";

export default function SwitchDisabled() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <p className="text-[13px] text-muted-foreground">
        Managed by your organization
      </p>
      <FieldGroup className="gap-0">
        <Field
          disabled
          className="min-h-8 flex-row items-center justify-between gap-4 pointer-coarse:min-h-11"
        >
          <FieldLabel>Automatic security updates</FieldLabel>
          <Switch defaultChecked />
        </Field>
        <Field
          disabled
          className="min-h-8 flex-row items-center justify-between gap-4 pointer-coarse:min-h-11"
        >
          <FieldLabel>Public workspace profile</FieldLabel>
          <Switch />
        </Field>
      </FieldGroup>
    </div>
  );
}
