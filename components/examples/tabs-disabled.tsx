import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/registry/components/tabs";

export default function AccountTabs() {
  return (
    <Tabs defaultValue="profile" className="w-full max-w-sm">
      <TabsList aria-label="Account settings">
        <TabsTab value="profile">Profile</TabsTab>
        <TabsTab value="billing" disabled>
          Billing
        </TabsTab>
        <TabsTab value="security">Security</TabsTab>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="profile" className="text-sm">
        Manage your name and contact details.
      </TabsPanel>
      <TabsPanel value="billing" className="text-sm">
        Manage your workspace subscription.
      </TabsPanel>
      <TabsPanel value="security" className="text-sm">
        Review your sign-in methods and active sessions.
      </TabsPanel>
      <p className="text-xs text-muted-foreground">
        Billing is available to workspace owners.
      </p>
    </Tabs>
  );
}
