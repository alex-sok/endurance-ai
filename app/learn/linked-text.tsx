import type { ReactNode } from "react";

const TERMS: [string, string][] = [
  ["ChatGPT", "https://chatgpt.com"],
  ["FMCSA", "https://www.fmcsa.dot.gov"],
  ["McLeod", "/integrations/mcleod"],
  ["Margins", "/margins"],
  ["Brain", "/brain-os"],
];

const pattern = new RegExp(`(${TERMS.map(([term]) => term).join("|")})`, "g");
const hrefFor = Object.fromEntries(TERMS);

export function LinkedText({ text }: { text: string }) {
  const parts = text.split(pattern);
  const nodes: ReactNode[] = parts.map((part, index) => {
    const href = hrefFor[part];
    if (!href) return part;
    return <a key={`${part}-${index}`} className="inline" href={href}>{part}</a>;
  });
  return nodes;
}
