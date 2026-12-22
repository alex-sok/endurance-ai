"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Plus } from "lucide-react";

// Keep shared links to company facts, the FAQ and individual answers usable.
export function CompanyReference({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const panel = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function reveal() {
      const target = document.getElementById(location.hash.slice(1));
      if (!target || !panel.current?.contains(target)) return;
      panel.current.open = true;
      target.scrollIntoView({ block: "start", behavior: "instant" });
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  return (
    <details ref={panel} id={id} className={`company-reference about-${id}-section`}>
      <summary><h2 id={id + "-title"}>{title}</h2><Plus aria-hidden="true" size={20} strokeWidth={1.4}/></summary>
      {children}
    </details>
  );
}
