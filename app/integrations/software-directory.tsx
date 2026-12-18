"use client";

import Image from "next/image";
import { ChevronDown, Search } from "lucide-react";
import { useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { categories, software } from "./software";
import ui from "./integrations.module.css";

export function SoftwareDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [expanded, setExpanded] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const filtering = Boolean(query.trim() || category);
  const results = software.filter(([name, , group, reference, , keywords]) => {
    const text = [name, categories[group], reference, keywords].join(" ").toLowerCase();
    return (!category || group === category) && terms.every(term => text.includes(term));
  });

  return <section className={`wrap ${ui.directory}`} id="software" aria-labelledby="software-title">
    <div className={ui.toolbar}>
      <h2 id="software-title" className={ui.heading}>Software directory</h2>
      <div className={ui.filters} role="search" aria-label="Software">
        <label>
          <Search size={18} aria-hidden="true"/>
          <input type="search" aria-label="Search software" placeholder={`Search ${software.length} tools`}
            value={query} onChange={event => setQuery(event.target.value)}/>
        </label>
        <label>
          <select aria-label="Filter by category" value={category} onChange={event => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {Object.entries(categories).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true"/>
        </label>
      </div>
    </div>
    <p className={ui.explanation}>Each logo links to a <a className="inline" href="#freight">deployment guide</a> or vendor documentation.
      {" "}Your plan and permissions determine which APIs and Model Context Protocol (MCP) servers you can use.
      {" "}<a className="inline" href="/compatibility">Check compatibility</a></p>
    <div className={ui.status} role="status">
      {filtering && <>
        <span>{results.length ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "No matches. Try a different name or category."}</span>
        <button type="button" className="inline" onClick={() => { setCategory(""); setQuery(""); }}>Clear filters</button>
      </>}
    </div>
    <ul id="software-list" ref={list} className={ui.logos} data-preview={!expanded && !filtering}>
      {results.map(([name, logo, , reference, href]) => {
        const external = reference !== "guide";
        const label = external ? name + " " + reference + " documentation (opens in a new tab)" : name + " deployment guide";
        return <li key={logo}>
          <a href={href} aria-label={label} title={label} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
            <Image src={asset("/assets/integrations/" + logo)} width={56} height={56} unoptimized alt=""/>
            {name}
          </a>
        </li>;
      })}
    </ul>
    {!filtering && <button className={ui.toggle} type="button" aria-controls="software-list"
      aria-expanded={expanded} onClick={event => {
        // Extra rows appear above the button. Follow the first new link at any grid width.
        const links = list.current?.querySelectorAll("a") ?? [];
        const target = Array.from(links).find(link => !link.getClientRects().length) ?? event.currentTarget;
        setExpanded(!expanded);
        requestAnimationFrame(() => {
          target.focus({ preventScroll: true });
          target.scrollIntoView({ block: "center", behavior: "instant" });
        });
      }}>
      {expanded ? "Show fewer" : `Show all ${software.length} tools`}<ChevronDown size={17} aria-hidden="true"/>
    </button>}
  </section>;
}
