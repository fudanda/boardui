"use client";

import { useMemo, useState } from "react";
import { RiAddLine, RiAdvertisementLine, RiCursorLine, RiEyeLine, RiFundsLine, RiShoppingBagLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Choice } from "@/components/application/choice";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { Action } from "@/components/application/team-settings/shared";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Button } from "@/components/base/buttons/button";
import { Pagination } from "@/components/base/pagination/pagination";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { campaigns, channels, objectives, periods, ratio, report, statuses, type Campaign, type Period } from "./model";
import { BarList, count, money, Spend, Panel, percent, secondary, Segments, StageBars } from "./panels";
import { TimeSeries } from "./timeseries";
import styles from "./insights.module.css";

function metrics(current: ReturnType<typeof report>["totals"], previous: typeof current): Stat[] {
  const stat = (label: string, icon: Stat["icon"], tone: Stat["tone"], a: number | null, b: number | null, currency = false): Stat => {
    const diff = a != null && b ? (a - b) / b : null;
    return { label, icon, tone, value: a == null ? "—" : currency ? "$" + a.toLocaleString("en-US", { maximumFractionDigits: 2 }) : count(a),
      caption: "Previous period", delta: diff == null ? "—" : (diff > 0 ? "+" : "") + percent(diff),
      trend: !diff ? undefined : diff > 0 ? "up" : "down",
      deltaColor: !diff ? "neutral" : (label === "Cost per click" ? diff < 0 : diff > 0) ? "lime" : "rose" };
  };
  return [
    stat("Ad spend", RiFundsLine, "blue", current.spend, previous.spend, true),
    stat("Impressions", RiEyeLine, "purple", current.impressions, previous.impressions),
    stat("Conversions", RiShoppingBagLine, "emerald", current.conversions, previous.conversions),
    stat("Cost per click", RiCursorLine, "orange", ratio(current.spend, current.clicks), ratio(previous.spend, previous.clicks), true),
  ];
}

function CampaignEditor({ item, close, save }: { item: Campaign; close: () => void; save: (item: Campaign) => void }) {
  const [name, setName] = useState(item.name);
  const [channel, setChannel] = useState(item.channel);
  const [objective, setObjective] = useState(item.objective);
  const [budget, setBudget] = useState(String(item.budget));
  const valid = /^[1-9]\d{0,6}$/.test(budget);
  return (
    <Modal size="sm" isOpen onOpenChange={open => { if (!open) close(); }}>
      <ModalHeader title={item.id ? "Edit campaign" : "New campaign"} description="Local demo only. New campaigns start as drafts without historical traffic." />
      <ModalBody>
        <div className="flex flex-col gap-3">
          <Input label="Campaign name" autoFocus value={name} onChange={setName} maxLength={70} />
          <Choice label="Channel" showLabel options={channels} value={channel} change={setChannel} />
          <Choice label="Objective" showLabel options={objectives} value={objective} change={setObjective} />
          <Input label="Annual demo budget ($)" value={budget} onChange={setBudget} isInvalid={!valid}
            errorMessage="Use a positive whole number up to 9,999,999." />
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={close}>Cancel</Button>
        <Button disabled={!valid || !name.trim()} onClick={() => save({ ...item, name: name.trim(), channel, objective, budget: Number(budget) })}>
          {item.id ? "Save" : "Create draft"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

const defaults = { query: "", channel: "All channels", objective: "All objectives", spend: "All spend" };
export function Marketing() {
  const [rows, setRows] = useState(campaigns);
  const [period, setPeriod] = useState<Period>("30 days");
  const [filter, setFilter] = useState(defaults);
  const [page, setPage] = useState(1);
  const [order, setOrder] = useState("Newest");
  const [editing, setEditing] = useState<Campaign>();
  function change(fields: Partial<typeof filter>) {
    setFilter(prev => ({ ...prev, ...fields }));
    setPage(1);
  }
  const [data, previous] = useMemo(() => {
    const matching = rows.filter(row => (!filter.query.trim() || row.name.toLowerCase().includes(filter.query.toLowerCase().trim())) &&
      (filter.channel === defaults.channel || row.channel === filter.channel) &&
      (filter.objective === defaults.objective || row.objective === filter.objective));
    const subset = filter.spend === defaults.spend ? matching : report(matching, period).details.filter(({ spend }) =>
      filter.spend === "Under $1,000" ? spend < 1000 : filter.spend === "$1,000–5,000" ? spend >= 1000 && spend <= 5000 : spend > 5000);
    return [report(subset, period), report(subset, period, true)];
  }, [filter, rows, period]);
  const [selection, select] = useState<number[]>([]);
  const [reverse, flip] = useState(false);
  function reorder(next: string) {
    flip(order === next && !reverse); setOrder(next); setPage(1);
  }
  function header(label: string, key = label) {
    return <Button variant="ghost" size="small" onClick={() => reorder(key)}>{label}{order === key && (reverse ? " ↕" : " •")}</Button>;
  }
  function remove(ids: number[]) {
    return <Action label={ids.length > 1 ? "Delete " + ids.length : "Delete"} title="Remove campaigns?"
      description="Selected campaigns will be removed from this demo and its charts."
      confirm="Remove" danger onConfirm={() => { setRows(rows.filter(row => !ids.includes(row.id))); select([]); }} />;
  }
  const checked = data.details.filter(row => selection.includes(row.id)).map(row => row.id);
  const sorted = [...data.details].sort((a, b) => order === "Delivery" ? a.status.localeCompare(b.status) : order === "Objective" ? a.objective.localeCompare(b.objective) : order === "Spend" ? b.spend - a.spend : order === "Name" ?
    a.name.localeCompare(b.name, "en") : b.updated.localeCompare(a.updated) || b.id - a.id);
  if (reverse) sorted.reverse();
  const pages = Math.ceil(sorted.length / 8);
  const current = Math.min(page, Math.max(1, pages));
  function save(item: Campaign) {
    if (!item.id) {
      setRows([{ ...item, id: Math.max(0,...rows.map(r => r.id)) + 1, noHistory: true }, ...rows]);
      change(defaults);
      setOrder("Newest"); flip(false);
    } else {
      setRows(rows.map(row => row.id === item.id ? { ...item, updated: "2026-12-31" } : row));
    }
    setEditing(undefined);
  }
  return (
    <AppShell title="Marketing" icon={RiAdvertisementLine} showOffer={false}
      actions={<Button leadingIcon={RiAddLine} onClick={() => setEditing({ id: 0, name: "", channel: channels[0],
        objective: objectives[0], status: "Draft", budget: 1000, page: "/trial", updated: "2026-12-31" })}>New campaign</Button>}>
      <div className={styles.content}>
        <div className={styles.filters}>
          <Segments label="Marketing period" items={periods} value={period} onChange={next => { setPeriod(next); setPage(1); }} />
          <Choice label="Channel" options={[defaults.channel, ...channels]} value={filter.channel} change={channel => change({ channel })} />
          <Choice label="Objective" options={[defaults.objective, ...objectives]} value={filter.objective} change={objective => change({ objective })} />
          <Choice label="Spend" options={[defaults.spend, "Under $1,000", "$1,000–5,000", "Over $5,000"]} value={filter.spend} change={spend => change({ spend })} />
          <div className="min-w-0 max-w-full flex-1 basis-44"><Input aria-label="Search campaigns" size="small" placeholder="Search campaigns" value={filter.query} onChange={query => change({ query })} /></div>
          <Button size="small" variant="secondary" onClick={() => change(defaults)}>Reset</Button>
        </div>
        <p className={secondary}>Demo · Through Dec 31, 2026 · {sorted.length} campaigns</p>
        {sorted.length > 0 ? <>
          <StatCards className={styles.metrics} variant="footer" stats={metrics(data.totals, previous.totals)} />
          <div className={styles.grid}>
            <StageBars funnel stages={data.stages} />
            <Spend half rows={data.channels} />
            <TimeSeries title="Spend & return" kind="combo" rows={data.combo} />
            <TimeSeries title="Visitors" kind="area" rows={data.traffic} labels={["Direct", "Search", "Social"]} />
            <BarList groups={data.ranks} />
            <TimeSeries title={period === "12 months" ? "Monthly spend change ($)" : "Daily spend change ($)"} kind="line" rows={data.combo.map((item, i) =>
              ({ label: item.label, values: [i ? item.spend - data.combo[i - 1].spend : null] }))} />
          </div>
          <Panel title="Campaigns" tools={<Choice label="Sort by" value={order} options={["Newest", "Name", "Spend", "Delivery", "Objective"]}
            change={reorder} />}>
            {checked.length > 0 && <div className={styles.filters}>{checked.length} selected {remove(checked)}</div>}
            <Table aria-label="Campaigns" className={styles.table}>
              <TableHeader>
                <TableColumn id="name" isRowHeader>{header("Campaign", "Name")}</TableColumn><TableColumn id="status">{header("Delivery")}</TableColumn>
                <TableColumn id="objective">{header("Objective")}</TableColumn><TableColumn id="date">{header("Updated", "Newest")}</TableColumn>
                <TableColumn id="spend">{header("Spend")}</TableColumn><TableColumn id="actions">Actions</TableColumn>
              </TableHeader>
              <TableBody>
                {sorted.slice((current - 1) * 8, current * 8).map(row => (
                  <TableRow key={row.id} id={row.id}>
                    <TableCell><Checkbox slot={null} aria-label={"Select " + row.name} isSelected={checked.includes(row.id)}
                      onChange={on => select(on ? [...checked,row.id] : checked.filter(id => id !== row.id))} /><p className="whitespace-normal text-body-medium">{row.name}</p><span className={secondary}>{row.channel}</span></TableCell>
                    <TableCell><Choice label={"Delivery for " + row.name} value={row.status} options={statuses}
                      change={status => save({ ...row, status })} /></TableCell>
                    <TableCell>{row.objective}</TableCell><TableCell>{row.updated}</TableCell>
                    <TableCell>{money(row.spend)}</TableCell>
                    <TableCell><Button size="small" variant="secondary" aria-label={"Edit " + row.name} onClick={() => setEditing(row)}>Edit</Button>{remove([row.id])}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {pages > 1 && <Pagination page={current} totalPages={pages} onChange={setPage} />}
          </Panel>
        </> : <p role="status" className="py-10 text-center text-body-medium">No campaigns match. Reset the filters to see all campaigns.</p>}
      </div>
      {editing && <CampaignEditor item={editing} save={save} close={() => setEditing(undefined)} />}
    </AppShell>
  );
}
