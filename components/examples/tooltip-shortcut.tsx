"use client";

import { useState } from "react";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { SaveIcon } from "lucide-react";

import { Button } from "@/registry/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@/registry/components/tooltip";

export default function SaveShortcut() {
  const [status, setStatus] = useState("");
  const save = () => setStatus("Draft saved locally.");
  useShortcut("mod+s", save, { description: "Save draft" });
  return (
    <div className="flex flex-col items-center gap-3">
      <Tooltip shortcut="mod+s">
        <TooltipTrigger render={<Button variant="outline" onClick={save} />}>
          <SaveIcon aria-hidden="true" />
          Save draft
        </TooltipTrigger>
        <TooltipContent>
          Save draft
          <TooltipShortcut />
        </TooltipContent>
      </Tooltip>
      <p role="status" className="min-h-5 text-xs text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
