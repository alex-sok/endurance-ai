import type { ReactNode } from "react";
import ui from "./industry.module.css";

export function IndustryMain({ children }: { children: ReactNode }) {
  return <main id="main" className={ui.industry} data-static-icons="">{children}</main>;
}
