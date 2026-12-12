"use client";

import { useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog";

import { Button } from "@/registry/components/button";
import { DialogFooter, DialogHeader } from "@/registry/components/dialog";

export default function RemoveMember() {
  const cancel = useRef<HTMLButtonElement>(null);
  const [removed, setRemoved] = useState(false);

  return (
    <div className="grid justify-items-center gap-2">
      <AlertDialog
        onOpenChange={(open, details) => {
          if (open) setRemoved(false);
          if (!open && details.returnValue === "remove") setRemoved(true);
        }}
      >
        <AlertDialogTrigger render={<Button variant="outline" />}>
          Remove member
        </AlertDialogTrigger>
        <AlertDialogBackdrop className="fixed inset-0 bg-foreground/45 motion-safe:transition-opacity motion-safe:duration-180 motion-safe:data-ending-style:opacity-0 motion-safe:data-starting-style:opacity-0 dark:bg-background/65" />
        <AlertDialogContent
          initialFocus={() => cancel.current}
          className="fixed inset-0 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm flex-col gap-4 overflow-y-auto overscroll-contain rounded-xl border border-border bg-background p-5 text-foreground shadow-lg outline-none motion-safe:transition-[opacity,scale] motion-safe:duration-180 motion-safe:ease-out motion-safe:data-ending-style:scale-98 motion-safe:data-ending-style:opacity-0 motion-safe:data-starting-style:scale-98 motion-safe:data-starting-style:opacity-0"
        >
          <DialogHeader>
            <AlertDialogTitle className="text-base font-semibold tracking-tight">
              Remove Maya Chen?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-5 text-muted-foreground">
              Maya will lose access to this workspace and its projects. You can
              invite her again at any time.
            </AlertDialogDescription>
          </DialogHeader>
          <DialogFooter>
            <AlertDialogClose
              render={<Button ref={cancel} variant="outline" />}
            >
              Cancel
            </AlertDialogClose>
            <AlertDialogClose
              value="remove"
              render={<Button variant="destructive" />}
            >
              Remove member
            </AlertDialogClose>
          </DialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {removed && "Member removed in this preview."}
      </p>
    </div>
  );
}
