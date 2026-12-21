"use client";

import { useState } from "react";
import { Stack } from "@astryxdesign/core/Stack";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { UnderwritingExample } from "../landing/early-demo";

export function PrototypeButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" size="lg" variant="ghost" label="Try the early demo"
        aria-haspopup="dialog" onClick={() => setOpen(true)}/>
      <Dialog className="prototype-dialog" isOpen={open} onOpenChange={setOpen} width="32rem" maxHeight="90dvh" padding={0}>
        <Stack padding={5} gap={5}>
          <DialogHeader title="Ramzy’s prototype" onOpenChange={setOpen}/>
          {open && <UnderwritingExample/>}
        </Stack>
      </Dialog>
    </>
  );
}
