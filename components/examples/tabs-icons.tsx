import { Clock3Icon, FileTextIcon, InboxIcon } from "lucide-react";

import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/registry/components/tabs";

export default function InboxTabs() {
  return (
    <Tabs defaultValue="inbox" className="w-full max-w-sm">
      <TabsList aria-label="Message folders">
        <TabsTab value="inbox">
          <InboxIcon aria-hidden="true" /> Inbox
        </TabsTab>
        <TabsTab value="drafts">
          <FileTextIcon aria-hidden="true" /> Drafts
        </TabsTab>
        <TabsTab value="scheduled">
          <Clock3Icon aria-hidden="true" /> Scheduled
        </TabsTab>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="inbox" className="text-sm">
        New message from the project team.
      </TabsPanel>
      <TabsPanel value="drafts" className="text-sm">
        Your release announcement is still a draft.
      </TabsPanel>
      <TabsPanel value="scheduled" className="text-sm">
        The weekly summary is scheduled for Monday.
      </TabsPanel>
    </Tabs>
  );
}
