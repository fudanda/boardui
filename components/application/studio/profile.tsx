"use client";

import { useState } from "react";
import { RiUserStarLine } from "@remixicon/react";
import { AppShell, useStarterBase } from "@/components/application/app-shell/app-shell";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { BarList, count, Panel, secondary } from "@/components/application/insights/panels";
import { TimeSeries } from "@/components/application/insights/timeseries";
import { months } from "@/components/application/insights/business";
import layout from "@/components/application/insights/insights.module.css";
import { Creator, Face, useIdentity } from "./identity";
import { usage } from "./sessions";
import styles from "./studio.module.css";

export function Profile() {
  const { agent, save, error } = useIdentity();
  const [editing, edit] = useState(false);
  const [month, change] = useState(11);
  const [active, inspect] = useState<number>();
  const base = useStarterBase();
  const rows = usage(2026, month);
  const offset = (new Date(Date.UTC(2026, month, 1)).getUTCDay() + 6) % 7;
  const total = rows.reduce((s, r) => s + r.total, 0);
  const labels = [agent.name, "Jules", "Lena"].map((s, i) => s + [" · Strategy", " · Design", " · Data"][i]);
  const groups = labels.map((label, i) => ({ label, value: rows.reduce((s, r) => s + r.values[i], 0) })).sort((a, b) => b.value - a.value);
  const move = (n: number) => { change(month + n); inspect(undefined); };
  return <AppShell title="AI profile" icon={RiUserStarLine} showOffer={false}>
    <div className={layout.content}>
      <section className={styles.cover} aria-label="Agent profile">
        <Face agent={agent} /><div className="min-w-0 flex-1 basis-48 wrap-anywhere">
          <h2 className="text-title-1-medium">{agent.name}</h2><p className="text-body-medium">{agent.role}</p>
          <p className={secondary}>{agent.language} · {agent.voice} voice · Notifications {agent.notices}</p>
        </div>
        <Button variant="secondary" onClick={() => edit(true)}>Edit agent</Button>
        <ButtonLink href={base + "/multi-agent"}>Open chat</ButtonLink>
      </section>
      {error && <p role="status">{error}</p>}
      <div className={styles.tools}>
        <Button size="small" variant="secondary" disabled={month === 0} onClick={() => move(-1)}>Previous month</Button>
        <span className="text-headline-medium">{months[month]} 2026</span>
        <Button size="small" variant="secondary" disabled={month === 11} onClick={() => move(1)}>Next month</Button>
        <span className={secondary}>Sample usage · {rows.filter(r => r.total).length} active days</span>
      </div>
      <div className={layout.grid}>
        <Panel title="Contributions" value={count(active === undefined ? total : rows[active].total)}
          description={active === undefined ? "Tokens this month" : months[month] + " " + (active + 1) + " · " + (rows[active].total ? "tokens" : "Idle")}>
          <div className="grid grid-cols-7 gap-1">
            {["Mo","Tu","We","Th","Fr","Sa","Su"].map(d => <span key={d} className="text-center text-caption-1-medium">{d}</span>)}
            {rows.map((r, i) => <Button key={r.label} size="small" variant="ghost" className="min-w-0! px-0!"
              aria-label={months[month] + " " + r.label + " · " + r.total + " tokens"}
              onMouseEnter={() => inspect(i)} onMouseLeave={() => inspect(undefined)} onFocus={() => inspect(i)}
              onClick={() => inspect(i)} onBlur={() => inspect(undefined)}
              style={{ gridColumnStart: !i ? offset + 1 : undefined,
                background: "color-mix(in srgb, var(--color-accent-500) " + Math.round(r.total / 150) + "%, var(--color-background-primary-default))" }}>{r.label}</Button>)}
          </div>
        </Panel>
        <BarList title="Active agents" groups={{ Tokens: groups, Days: labels.map((label, i) =>
          ({ label, value: rows.filter(r => r.values[i]).length })) }} />
      </div>
      <TimeSeries title="Token usage" kind="area" rows={rows} labels={labels} />
    </div>
    {editing && <Creator agent={agent} save={save} close={() => edit(false)} />}
  </AppShell>;
}
