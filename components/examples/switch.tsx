import { Switch } from "@/registry/components/switch";
import { Field, FieldLabel } from "@/registry/components/field";

export default function SwitchDefault() {
  return (
    <Field className="min-h-8 flex-row items-center gap-3 pointer-coarse:min-h-11">
      <FieldLabel>Email notifications</FieldLabel>
      <Switch />
    </Field>
  );
}
