# Tabs

Switch between related views with filled or underline tabs in either orientation.

Documentation: https://navui.dev/components/tabs

Registry: https://navui.dev/r/tabs.json

Preview: https://navui.dev/preview/components/tabs

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/tabs

```

## Usage

import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@/components/navui/tabs";

export function ProjectTabs() {
  return (
    <Tabs defaultValue="overview">
      <TabsList variant="underline" aria-label="Project">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="activity">Activity</TabsTab>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="overview">The dashboard is ready for review.</TabsPanel>
      <TabsPanel value="activity">The staging build passed its checks.</TabsPanel>
    </Tabs>
  );
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

## API

- TabsList variant ("filled" | "underline"; default "filled"): Sets the tab list’s visual treatment. An optional TabsIndicator follows the selected tab in either orientation.

Give the list an accessible name and mark decorative tab icons aria-hidden.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
