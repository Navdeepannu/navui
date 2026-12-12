import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/registry/components/field";
import { Switch } from "@/registry/components/switch";

export default function SwitchDescription() {
  return (
    <Field className="w-full max-w-sm flex-row items-center justify-between gap-4">
      <div className="grid gap-0.5">
        <FieldLabel>Weekly digest</FieldLabel>
        <FieldDescription>
          Get a summary of workspace activity every Monday.
        </FieldDescription>
      </div>
      <Switch />
    </Field>
  );
}
