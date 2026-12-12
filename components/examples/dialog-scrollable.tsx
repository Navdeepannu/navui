import { Button } from "@/registry/components/button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/components/dialog";

const sections = [
  [
    "Rollout window",
    "Start the rollout during staffed hours. Leave enough time to observe the first batch before the support handoff.",
  ],
  [
    "Access review",
    "Confirm who can deploy, roll back, and view incident reports. Remove temporary permissions left over from staging.",
  ],
  [
    "Deployment order",
    "Apply the database migration first. Deploy the API before publishing the dashboard build.",
  ],
  [
    "Health checks",
    "Watch error rates and response times for the first fifteen minutes. Confirm that the most-used dashboard views load normally.",
  ],
  [
    "Support handoff",
    "Share the release summary and known limitations with the support team. Include a contact for urgent reports.",
  ],
  [
    "Rollback",
    "Stop the rollout if error rates rise. Restore the previous dashboard build and record what triggered the rollback.",
  ],
  [
    "Follow-up",
    "Review the rollout with the project team the next day. Capture any work that should be tracked before the next release.",
  ],
];

export default function ReleaseChecklist() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Read release checklist
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent
        initialFocus="content"
        className="flex flex-col gap-4 overflow-hidden"
      >
        <DialogHeader>
          <DialogTitle>Release checklist</DialogTitle>
          <DialogDescription>
            Review the rollout plan for the dashboard release.
          </DialogDescription>
        </DialogHeader>
        <section
          aria-label="Checklist steps"
          tabIndex={0}
          className="flex max-h-72 min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain rounded-md border p-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          {sections.map(([title, description]) => (
            <div key={title} className="grid gap-1">
              <h3 className="text-sm font-medium">{title}</h3>
              <p className="text-sm leading-5 text-muted-foreground">
                {description}
              </p>
            </div>
          ))}
        </section>
        <DialogFooter>
          <DialogClose render={<Button />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
