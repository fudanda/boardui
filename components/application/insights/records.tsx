"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Pagination } from "@/components/base/pagination/pagination";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { Choice } from "@/components/application/choice";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { Panel, secondary } from "./panels";
import styles from "./insights.module.css";

export function Metrics({ items }: { items: [string, string, Stat["icon"], string][] }) {
  const tones = ["blue", "emerald", "orange", "purple"] as const;
  return <StatCards className={styles.metrics} variant="footer" stats={items.map(([label, value, icon, caption], i) => ({
    label, icon, value, caption, tone: tones[i], delta: "Demo", deltaColor: "neutral",
  }))} />;
}

export function Records({ title, columns, rows, groups }: {
  title: string; columns: string[]; groups: string[];
  rows: { id: number | string; text: string; group: string; cells: ReactNode[] }[];
}) {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("All");
  const [page, setPage] = useState(1);
  const matches = rows.filter(r => (group === "All" || group === r.group) &&
    r.text.toLowerCase().includes(search.trim().toLowerCase()));
  const pages = Math.ceil(matches.length / 8);
  const current = Math.min(page, Math.max(1, pages));
  return <Panel title={title} description={matches.length + " records"} tools={<div className={styles.filters}>
    <Choice label={title + " filter"} options={["All", ...groups]} value={group} change={g => { setGroup(g); setPage(1); }} />
    <div className="w-48 max-w-full"><Input size="small" aria-label={"Search " + title} placeholder="Search records"
      value={search} onChange={v => { setSearch(v); setPage(1); }} /></div>
    <Button size="small" variant="secondary" onClick={() => { setSearch(""); setGroup("All"); setPage(1); }}>Reset</Button>
  </div>}>
    {matches.length ? <Table aria-label={title} className={styles.table}>
      <TableHeader>{columns.map((c, i) => <TableColumn key={c} id={c} isRowHeader={i === 0}>{c}</TableColumn>)}</TableHeader>
      <TableBody>{matches.slice((current - 1) * 8, current * 8).map(r => <TableRow key={r.id} id={r.id}>
        {r.cells.map((cell, i) => <TableCell key={columns[i]}>{cell}</TableCell>)}
      </TableRow>)}</TableBody>
    </Table> : <p className={secondary} role="status">No matching records</p>}
    {pages > 1 && <Pagination page={current} totalPages={pages} onChange={setPage} />}
  </Panel>;
}
