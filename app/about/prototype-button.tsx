"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { UnderwritingExample } from "../landing/early-demo";

export function PrototypeButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" size="lg" variant="ghost" label="Try the early demo"
        aria-haspopup="dialog" onClick={() => setOpen(true)}/>
      <Dialog isOpen={open} onOpenChange={setOpen} width="32rem" maxHeight="90dvh">
        <DialogHeader title="Ramzy’s underwriting example" onOpenChange={setOpen}/>
        <UnderwritingExample/>
      </Dialog>
    </>
  );
}
