"use client";

import { Toggle, ToggleGroup } from "@/registry/components/toggle";

export default function ToggleExample() {
  return (
    <ToggleGroup aria-label="Visible layers" multiple defaultValue={["layout"]}>
      <Toggle value="layout">Layout</Toggle>
      <Toggle value="spacing">Spacing</Toggle>
      <Toggle value="type">Type</Toggle>
    </ToggleGroup>
  );
}
