"use client";

import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import styles from "./finder.module.css";

export type Group = {
  id: string; title: string; scope: string;
  rows: { name: string; detail: string; access: string; href: string }[];
};

export function Finder({ groups }: { groups: Group[] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = groups.filter(group => !selected || selected === group.id).map(group => ({
    ...group, rows: group.rows.filter(row => {
      const text = [group.title, group.scope, row.name, row.detail, row.access].join(" ").toLowerCase();
      return terms.every(term => text.includes(term));
    }),
  })).filter(group => group.rows.length);
  const count = matches.reduce((total, group) => total + group.rows.length, 0);
  return <div className={`wrap ${styles.finder}`}>
    <div className={styles.filters} role="search" aria-label="Compatibility">
      <label><Search size={18} aria-hidden="true"/><input type="search" aria-label="Find software or a task" placeholder="Find software or a task" value={query} onChange={e => setQuery(e.target.value)}/></label>
      <select aria-label="Filter by deployment or industry" value={selected} onChange={e => setSelected(e.target.value)}>
        <option value="">All deployments and industries</option>
        {groups.map(g => <option value={g.id} key={g.id}>{g.title}</option>)}
      </select>
      <button type="button" className="inline" onClick={() => { setSelected(""); setQuery(""); }}>Clear filters</button>
    </div>
    <p role="status">{count === 0 ? "No match. Try a record type or ask us to check the software and edition." : count + (count === 1 ? " entry" : " entries")}</p>
    {matches.map(group => <section key={group.id} id={group.id}>
      <h2>{group.title}</h2><p>{group.scope}</p>
      <ul>{group.rows.map(row => <li key={row.name}><a href={row.href}>
        <strong>{row.name}<small>{row.access}</small></strong>
        <span>{row.detail}</span><ArrowUpRight size={18} aria-hidden="true"/>
      </a></li>)}</ul>
    </section>)}
  </div>;
}
