"use client";

import { useRef, useState } from "react";

import { Button } from "@/registry/components/button";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/components/dialog";

export default function ReviewNotificationDialog() {
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState(false);
  const review = useRef<HTMLButtonElement>(null);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <span className="text-sm text-muted-foreground">
        {read ? "Release update read" : "1 unread release update"}
      </span>
      <Button
        ref={review}
        variant="outline"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        Read update
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogBackdrop />
        <DialogContent finalFocus={() => review.current} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Release update</DialogTitle>
            <DialogDescription>
              The dashboard release is ready for a final review.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              onClick={() => {
                setRead(true);
                setOpen(false);
              }}
            >
              Mark as read
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
