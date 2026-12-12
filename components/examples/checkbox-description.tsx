import { Checkbox } from "@/registry/components/checkbox";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/registry/components/field";

export default function CheckboxDescription() {
  return (
    <Field className="w-full max-w-sm flex-row items-start gap-3">
      <Checkbox className="mt-0.5" defaultChecked />
      <div className="grid gap-0.5">
        <FieldLabel>Include deployment history</FieldLabel>
        <FieldDescription>
          Add recent deployments to each activity report.
        </FieldDescription>
      </div>
    </Field>
  );
}
