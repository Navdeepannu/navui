"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import { Toolbar, ToolbarButton } from "@/registry/components/toolbar";

export default function ToolbarExample() {
  const [message, setMessage] = useState("Choose an action.");
  return (
    <div className="flex flex-col items-center gap-4">
      <Toolbar aria-label="Document actions">
        <ToolbarButton
          render={<Button variant="ghost" />}
          onClick={() => setMessage("Draft saved in this preview.")}
        >
          Save draft
        </ToolbarButton>
        <ToolbarButton
          render={<Button variant="ghost" />}
          onClick={() => setMessage("Preview is ready.")}
        >
          Preview
        </ToolbarButton>
      </Toolbar>
      <p role="status" className="text-sm text-muted-foreground">
        {message}
      </p>
    </div>
  );
}
