import type { ReactNode } from "react";
import { Stack } from "@astryxdesign/core/Stack";

// The existing guide observer follows these anchor targets and marks the current chapter.
export function GuideIndex({ children }: { children: ReactNode }) {
  return (
    <nav className="guide-index" aria-label="On this page">
      <Stack direction="horizontal" vAlign="center" className="wrap">
        {children}
      </Stack>
    </nav>
  );
}
