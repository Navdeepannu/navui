import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/registry/components/tabs";

export default function WorkspaceSettingsTabs() {
  return (
    <Tabs
      defaultValue="general"
      orientation="vertical"
      className="grid w-full max-w-md grid-cols-[auto_minmax(0,1fr)] items-start gap-4"
    >
      <TabsList variant="underline" aria-label="Workspace settings">
        <TabsTab value="general">General</TabsTab>
        <TabsTab value="members">Members</TabsTab>
        <TabsTab value="security">Security</TabsTab>
        <TabsIndicator />
      </TabsList>
      <div className="min-w-0">
        <TabsPanel value="general" className="pt-1.5 text-sm">
          <h3 className="font-medium">Northstar Studio</h3>
          <p className="mt-1 leading-5 text-muted-foreground">
            Your team’s shared workspace.
          </p>
        </TabsPanel>
        <TabsPanel value="members" className="pt-1.5 text-sm">
          Eight members have access to this workspace.
        </TabsPanel>
        <TabsPanel value="security" className="pt-1.5 text-sm">
          Two-factor authentication is required for workspace admins.
        </TabsPanel>
      </div>
    </Tabs>
  );
}
