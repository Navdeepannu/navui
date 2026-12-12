import { XIcon } from "lucide-react";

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

export default function ProjectDetails() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>View project details</DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="flex flex-col gap-4">
        <DialogHeader className="relative pe-11">
          <DialogTitle>Launch dashboard</DialogTitle>
          <DialogDescription>
            Project details for your workspace.
          </DialogDescription>
          <DialogClose
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="absolute end-0 top-0"
              />
            }
            aria-label="Close project details"
          >
            <XIcon aria-hidden="true" />
          </DialogClose>
        </DialogHeader>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 rounded-md border p-3 text-sm">
          <dt className="text-muted-foreground">Team</dt>
          <dd>Product engineering</dd>
          <dt className="text-muted-foreground">Region</dt>
          <dd>Canada</dd>
          <dt className="text-muted-foreground">Status</dt>
          <dd>Active</dd>
        </dl>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
