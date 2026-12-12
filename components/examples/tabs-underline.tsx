import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/registry/components/tabs";

export default function DeploymentTabs() {
  return (
    <Tabs defaultValue="deployments" className="w-full max-w-md">
      <TabsList variant="underline" aria-label="Deployment tools">
        <TabsTab value="deployments">Deployments</TabsTab>
        <TabsTab value="logs">Logs</TabsTab>
        <TabsTab value="environments">
          Environments<span className="hidden sm:inline"> and secrets</span>
        </TabsTab>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="deployments" className="text-sm">
        Production build deployed 20 minutes ago.
      </TabsPanel>
      <TabsPanel value="logs" className="text-sm">
        The latest build finished with no errors.
      </TabsPanel>
      <TabsPanel value="environments" className="text-sm">
        Production and staging use separate environment variables.
      </TabsPanel>
    </Tabs>
  );
}
