"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Action } from "@/components/application/team-settings/shared";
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

type Key = number | string;
type Row = { id: Key; text: string; group: string; cells: ReactNode[]; sort: Key[]; facets?: string[] };

export function Editor({ label, title, fields, save, check }: {
  label: string; title: string;
  fields: Record<string, { value: string; options?: string[] }>;
  save: (draft: Record<string,string>) => void;
  check?: (draft: Record<string,string>) => string;
}) {
  const t = useTranslate();
  const initial = () => Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value]));
  const [draft, set] = useState<Record<string,string>>(initial);
  const clean = Object.fromEntries(Object.entries(draft).map(([k,v]) => [k,v.trim()]));
  const error = Object.values(clean).every(Boolean) ? check?.(clean) : "Complete all fields.";
  return <Action label={t(label)} title={t(title)} description={t("Demo workspace · Changes remain on this page.")}
    confirm={t("Save")} valid={!error} onOpen={() => set(initial())} onConfirm={() => save(clean)}>
    {Object.entries(fields).map(([key, field]) => {
      const change = (value: string) => set(prev => ({ ...prev, [key]: value }));
      return field.options ? <Choice key={key} label={key} showLabel options={field.options} value={draft[key]} change={change} />
        : <Input key={key} label={t(key)} value={draft[key]} onChange={change} maxLength={90} />;
    })}
    {error && <p className="text-body-2-regular text-text-secondary">{t(error)}</p>}
  </Action>;
}

export function Records({ title, columns, rows, groups, filters = {}, remove }: {
  title: string; columns: string[]; groups: string[]; rows: Row[];
  filters?: Record<string,string[]>; remove?: (ids: Key[]) => void;
}) {
  const t = useTranslate();
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("All");
  const [facets, setFacets] = useState<Record<string,string>>({});
  const [selected, select] = useState<Key[]>([]);
  const [sort, setSort] = useState({ index: -1, ascending: true });
  const [page, setPage] = useState(1);
  const resetPage = () => { setPage(1); select([]); };
  const matches = rows.filter(r => (group === "All" || group === r.group) &&
    Object.keys(filters).every((k,i) => !facets[k] || facets[k] === r.facets?.[i]) &&
    r.text.toLowerCase().includes(search.trim().toLowerCase()));
  if (sort.index >= 0) matches.sort((a,b) => {
    const left = a.sort[sort.index], right = b.sort[sort.index];
    return (sort.ascending ? 1 : -1) * (typeof left === "number" && typeof right === "number" ?
      left - right : String(left).localeCompare(String(right), "en", { numeric: true }));
  });
  const pages = Math.ceil(matches.length / 8);
  const current = Math.min(page, Math.max(1, pages));
  const visible = matches.slice((current - 1) * 8, current * 8);
  const checked = matches.filter(r => selected.includes(r.id)).map(r => r.id);
  const sortBy = (index: number) => { setSort({ index, ascending: index !== sort.index || !sort.ascending }); setPage(1); };
  const deletion = (ids: Key[], label: string) => <Action danger label={t(label)} title={"Delete " + ids.length + " record(s)?"}
    description={t("This will update the report for the current session.")} confirm={t("Delete records")}
    onConfirm={() => { remove?.(ids); select(selected.filter(k => !ids.includes(k))); }} />;
  return <Panel title={t(title)} description={matches.length + (matches.length === 1 ? " record" : " records")}>
    <div className={styles.filters}>
      <Input size="small" aria-label={t("Search " + title)} placeholder={t("Search records")}
        value={search} onChange={v => { setSearch(v); resetPage(); }} />
      <Choice label={title + " filter"} options={["All", ...groups]} value={group} change={g => { setGroup(g); resetPage(); }} />
      {Object.entries(filters).map(([k, values]) => <Choice key={k} label={t("Filter by " + k)}
        options={["All " + k, ...values]} value={facets[k] || "All " + k} change={v => {
          setFacets({ ...facets, [k]: v === "All " + k ? "" : v }); resetPage();
        }} />)}
      <Choice label={"Sort " + title} options={["Default order", ...columns.slice(0,-1)]}
        value={columns[sort.index] ?? "Default order"} change={value => sortBy(columns.indexOf(value))} />
      {sort.index >= 0 && <Button size="small" variant="secondary" onClick={() => sortBy(sort.index)}>{sort.ascending ? t("Ascending") : t("Descending")}</Button>}
      <Button size="small" variant="secondary" onClick={() => { setSearch(""); setGroup("All"); setFacets({}); setSort({ index: -1, ascending: true }); resetPage(); }}>{t("Reset")}</Button>
      {remove && checked.length > 0 && deletion(checked, "Delete selected (" + checked.length + ")")}
    </div>
    {matches.length ? <Table aria-label={t(title)} className={styles.table}>
      <TableHeader>
        {remove && <TableColumn id="select"><Checkbox slot={null} isIndeterminate={visible.some(r => checked.includes(r.id)) && visible.some(r => !checked.includes(r.id))} aria-label={t("Select page")} isSelected={visible.every(r => checked.includes(r.id))}
          onChange={value => select(value ? [...new Set([...checked,...visible.map(r => r.id)])] : checked.filter(id => !visible.some(r => r.id === id)))} /></TableColumn>}
        {columns.map((c,i) => <TableColumn key={c} id={c} isRowHeader={i === 0}>
          {i === columns.length - 1 ? t(c) : <Button size="small" variant="ghost" onClick={() => sortBy(i)}>{t(c)}{sort.index === i && (sort.ascending ? " ↑" : " ↓")}</Button>}
        </TableColumn>)}
      </TableHeader>
      <TableBody>{visible.map(r => <TableRow key={r.id} id={r.id} textValue={r.text}>
        {remove && <TableCell><Checkbox slot={null} aria-label={t("Select " + r.id)} isSelected={checked.includes(r.id)}
          onChange={v => select(v ? [...checked,r.id] : checked.filter(id => id !== r.id))} /></TableCell>}
        {r.cells.map((cell,i) => <TableCell key={columns[i]}><span className={cx(styles.cellLabel, "text-caption-1-medium")}>{t(columns[i])}</span>{i === columns.length - 1 ?
          <div className={styles.filters}>{cell}{remove && deletion([r.id], "Delete")}</div> : cell}</TableCell>)}
      </TableRow>)}</TableBody>
    </Table> : <p className={secondary} role="status">{t("No matching records")}</p>}
    {pages > 1 && <Pagination page={current} totalPages={pages} onChange={setPage} />}
  </Panel>;
}
