"use client";

import { useState } from "react";
import { Link } from "@astryxdesign/core/Link";
import { ArrowUpRight, Search } from "lucide-react";
import styles from "./finder.module.css";

export type Group = {
  id: string; title: string; scope: string;
  rows: {
    name: string; detail: string; access: string; href: string; task?: string;
    comparison?: { label: string; href: string };
  }[];
};

export function Finder({ industries, examples }: { industries: Group[]; examples: Group }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = [...industries, examples].filter(group => !selected || selected === group.id).map(group => ({
    ...group, rows: group.rows.filter(row => {
      const text = [group.title, group.scope, row.name, row.detail, row.task, row.access, row.comparison?.label].join(" ").toLowerCase();
      return terms.every(term => text.includes(term));
    }),
  })).filter(group => group.rows.length);
  const count = matches.reduce((total, group) => total + group.rows.length, 0);
  return <div className={`wrap ${styles.finder}`}>
    <div className={styles.filters} role="search" aria-label="Compatibility">
      <label><Search size={18} aria-hidden="true"/><input type="search" aria-label="Find software or a task" placeholder="Find software or a task" value={query} onChange={e => setQuery(e.target.value)}/></label>
      <select aria-label="Filter by industry" value={selected} onChange={e => setSelected(e.target.value)}>
        <option value="">All industries</option>
        {industries.map(g => <option value={g.id} key={g.id}>{g.title}</option>)}
      </select>
      <button type="button" className="inline" onClick={() => { setSelected(""); setQuery(""); }}>Clear filters</button>
    </div>
    <p role="status">{count === 0 ? "No match. Try a record type or ask us to check the software and edition." : count + (count === 1 ? " entry" : " entries")}</p>
    {matches.map(group => {
      const Tag = group.id === examples.id ? "aside" : "section";
      return <Tag key={group.id} id={group.id} aria-labelledby={group.id + "-title"}>
        <h2 id={group.id + "-title"}>{group.title}</h2><p>{group.scope}</p>
        <ul>{group.rows.map(row => <li key={row.name} className={row.comparison && styles.plan}>
          <a href={row.href} className={styles.record}>
            <strong>{row.name}<small>{row.access}</small></strong>
            <p>{row.detail}</p><ArrowUpRight size={18} aria-hidden="true"/>
          </a>
          {row.comparison && <Link href={row.comparison.href} className="inline" color="secondary" hasUnderline>
            {row.comparison.label}&nbsp;<ArrowUpRight className="inline-block!" size="1em" aria-hidden="true"/>
          </Link>}
        </li>)}</ul>
      </Tag>;
    })}
  </div>;
}
