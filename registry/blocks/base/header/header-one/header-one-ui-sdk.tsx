"use client";

import { useCallback, useRef, useState } from "react";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog";
import { Menu, X } from "lucide-react";
import { backdrop, HeaderLinks, HeaderShell, headerDefaults, iconButton, panel, useCloseOnDesktop, type HeaderOneProps } from "./header-one-shared";

export type { HeaderOneProps } from "./header-one-shared";

export default function HeaderOneUISDK(props: HeaderOneProps = {}) {
  const { brand = headerDefaults.brand, links = headerDefaults.links, signIn = headerDefaults.signIn, signUp = headerDefaults.signUp } = props;
  const config = { brand, links, signIn, signUp };
  const [open, setOpen] = useState(false);
  const closeMenu = useCallback(() => setOpen(false), []);
  useCloseOnDesktop(open, closeMenu);
  const close = useRef<HTMLButtonElement>(null);

  return (
    <Dialog open={open} onOpenChange={setOpen} closeOnOutsidePress>
      <HeaderShell config={config} mobileTrigger={
        <DialogTrigger className={iconButton} aria-label="Open navigation">
          <Menu aria-hidden="true" className="size-5" />
        </DialogTrigger>
      } />
      <DialogBackdrop className={backdrop} />
      <DialogContent className={panel} initialFocus={() => close.current ?? undefined}>
        <div className="mb-2 flex items-center justify-between gap-4">
          <DialogTitle className="text-base font-semibold">Navigation</DialogTitle>
          <DialogClose ref={close} className={iconButton} aria-label="Close navigation">
            <X aria-hidden="true" className="size-5" />
          </DialogClose>
        </div>
        <HeaderLinks config={config} mobile onSelect={closeMenu} />
      </DialogContent>
    </Dialog>
  );
}
