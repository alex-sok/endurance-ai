"use client";

import type { ReactNode } from "react";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import { Theme } from "@astryxdesign/core/theme";
import { themes } from "@/astryx-themes";

// Keep the public theme local to the website. The portal and workspace themes are independent.
export function SiteTheme({ children }: { children: ReactNode }) {
  return (
    <Theme theme={themes.neutral} mode="dark">
      {children}
    </Theme>
  );
}
