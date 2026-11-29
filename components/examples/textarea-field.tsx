import { Textarea } from "@/registry/components/textarea";
import {
  Field,
  FieldLabel,
  FieldDescription,
} from "@/registry/components/field";

export default function Example() {
  return (
    <Field name="deliveryNotes" className="w-full max-w-sm">
      <FieldLabel>Delivery notes</FieldLabel>
      <Textarea
        autoResize
        className="max-h-64"
        placeholder="Where should we leave your package?"
      />
      <FieldDescription>
        Include entry instructions and a safe place for delivery.
      </FieldDescription>
    </Field>
  );
}
