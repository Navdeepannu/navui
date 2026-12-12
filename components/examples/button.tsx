import { PlusIcon } from "lucide-react";

import { Button } from "@/registry/components/button";

export default function ButtonExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button data-navui-agent-press="safe">
        <PlusIcon aria-hidden="true" /> Add member
      </Button>
      <Button data-navui-agent-press="safe" variant="outline">
        Manage access
      </Button>
    </div>
  );
}
