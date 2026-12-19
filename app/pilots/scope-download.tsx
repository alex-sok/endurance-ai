"use client";

import { Button } from "@astryxdesign/core/Button";

export function ScopeDownload({ name, content }: { name: string; content: string }) {
  function download() {
    const url = URL.createObjectURL(new Blob([content], {type: "text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.download = name + "-quote-brief.txt";
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return <Button className="btn" label="Download quote brief (TXT)" onClick={download}/>;
}
