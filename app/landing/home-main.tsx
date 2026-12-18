"use client";

import type { ReactNode } from "react";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import { Theme } from "@astryxdesign/core/theme";
import { themes } from "@/astryx-themes";

// Keep the sections direct children of main for the site's section observer.
export function HomeMain({ children }: { children: ReactNode }) {
  return (
    <Theme theme={themes.neutral} mode="dark">
      <main id="main" className="pm-home">{children}</main>
    </Theme>
  );
}
