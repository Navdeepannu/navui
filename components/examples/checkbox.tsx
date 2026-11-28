import { Checkbox } from "@/registry/components/checkbox";
import { Field, FieldLabel } from "@/registry/components/field";

export default function CheckboxDefault() {
  return (
    <Field className="min-h-8 flex-row items-center gap-3 pointer-coarse:min-h-11">
      <Checkbox />
      <FieldLabel>Deployment notifications</FieldLabel>
    </Field>
  );
}
