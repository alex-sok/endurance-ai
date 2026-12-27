import type { ReactNode } from "react";
import { Stack } from "@astryxdesign/core/Stack";
import {
  Drawer, Hub, Loupe, Patch, Plot, Plug, Riffle, Sieve, Stack as Layers, Vault,
} from "@lucasmarkes/hairline/react";

const drawings = {
  "/workflows": Riffle,
  "/compare": Layers,
  "/integrations": Patch,
  "/compatibility": Plug,
  "/products": Hub,
  "/pilots": Sieve,
  "/tools": Plot,
  "/guides": Drawer,
  "/learn": Loupe,
  "/trust": Vault,
  "/enterprise": Layers,
  "/research/workflow-costs": Plot,
  "/research/freight-operations": Loupe,
};

// Keep the subject tied to the directory. No automated playback or text inside the artwork.
export function DirectoryIntro({ path, children }: { path: keyof typeof drawings; children: ReactNode }) {
  const Drawing = drawings[path];
  return (
    <header className="wrap directory-intro illustrated">
      <Stack hAlign="start" gap={0}>{children}</Stack>
      <Drawing className="directory-drawing" theme="dark" intensity={0.35}/>
    </header>
  );
}
