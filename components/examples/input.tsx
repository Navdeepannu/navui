import { Input } from "@/registry/components/input";

export default function DefaultInput() {
  return (
    <Input
      aria-label="Project name"
      placeholder="Project name"
      className="max-w-sm"
    />
  );
}
