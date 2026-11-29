import { Textarea } from "@/registry/components/textarea";

export default function Example() {
  return (
    <Textarea
      aria-label="Message"
      placeholder="Write a message…"
      className="w-full max-w-sm"
    />
  );
}
