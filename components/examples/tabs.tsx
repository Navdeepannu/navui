import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/registry/components/tabs";

const sections = [
  {
    value: "overview",
    label: "Overview",
    title: "Launch dashboard",
    detail: "The dashboard is ready for the product team’s release review.",
  },
  {
    value: "activity",
    label: "Activity",
    title: "Latest activity",
    detail: "The staging build passed its accessibility checks.",
  },
  {
    value: "settings",
    label: "Settings",
    title: "Project settings",
    detail: "Deployments run in Canada and are limited to workspace members.",
  },
];

export default function ProjectTabs() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-sm">
      <TabsList aria-label="Project sections">
        {sections.map(({ value, label }) => (
          <TabsTab key={value} value={value}>
            {label}
          </TabsTab>
        ))}
        <TabsIndicator />
      </TabsList>
      {sections.map(({ value, title, detail }) => (
        <TabsPanel
          key={value}
          value={value}
          className="grid min-h-21 gap-1 pb-0"
        >
          <h3 className="text-sm font-medium">{title}</h3>
          <p className="text-sm leading-5 text-muted-foreground">{detail}</p>
        </TabsPanel>
      ))}
    </Tabs>
  );
}
