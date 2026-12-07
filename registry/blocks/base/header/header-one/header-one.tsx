"use client";

import { useCallback, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { backdrop, HeaderLinks, HeaderShell, headerDefaults, iconButton, panel, useCloseOnDesktop, type HeaderOneProps } from "./header-one-shared";

export type { HeaderOneProps } from "./header-one-shared";

export default function HeaderOne(props: HeaderOneProps = {}) {
  const { brand = headerDefaults.brand, links = headerDefaults.links, signIn = headerDefaults.signIn, signUp = headerDefaults.signUp } = props;
  const config = { brand, links, signIn, signUp };
  const [open, setOpen] = useState(false);
  const closeMenu = useCallback(() => setOpen(false), []);
  useCloseOnDesktop(open, closeMenu);
  const close = useRef<HTMLButtonElement>(null);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <HeaderShell config={config} mobileTrigger={
        <Dialog.Trigger render={<Button variant="ghost" size="icon" className={iconButton} />} aria-label="Open navigation">
          <Menu aria-hidden="true" className="size-5" />
        </Dialog.Trigger>
      } />
      <Dialog.Portal>
        <Dialog.Backdrop className={backdrop} />
        <Dialog.Popup className={panel} initialFocus={close}>
          <div className="mb-2 flex items-center justify-between gap-4">
            <Dialog.Title className="text-base font-semibold">Navigation</Dialog.Title>
            <Dialog.Close ref={close} render={<Button variant="ghost" size="icon" className={iconButton} />} aria-label="Close navigation">
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>
          <HeaderLinks config={config} mobile onSelect={closeMenu} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
