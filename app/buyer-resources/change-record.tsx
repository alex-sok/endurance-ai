"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";

export function ChangeRecord({ action, change }: { action: string; change: string }) {
  const [changed, setChanged] = useState(false);
  return <Stack gap={3} hAlign="start">
    <Button className="btn ghost" label={changed ? "Restore the example" : action} onClick={() => setChanged(!changed)} />
    <section aria-live="polite">
      {changed && <Text as="p">{change}</Text>}
    </section>
    <noscript>{change}</noscript>
  </Stack>;
}
