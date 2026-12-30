"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { RiUserStarLine } from "@remixicon/react";
import { AppShell, useStarterBase } from "@/components/application/app-shell/app-shell";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { ContributionsCard } from "@/components/application/insights/contributions";
import { Editor } from "@/components/application/insights/records";
import { Segments, BarList, count, Panel, secondary } from "@/components/application/insights/panels";
import { TimeSeries } from "@/components/application/insights/timeseries";
import { months } from "@/components/application/insights/business";
import layout from "@/components/application/insights/insights.module.css";
import { Creator, Face, useIdentity } from "./identity";
import { usage } from "./sessions";
import styles from "./studio.module.css";

const years = [2024,2025,2026].map(y => months.map((_,m) => usage(y,m)));
const log = years.flat(2);
const amounts = log.map(day => day.total);
const lifetime = amounts.reduce((sum,n) => sum+n,0);
let streak = 0, best = 0;
for (const n of amounts) { streak = n ? streak+1 : 0; best = Math.max(best,streak); }
function contributions(ms: number) {
  const d = new Date(ms);
  return Math.ceil((years[d.getUTCFullYear()-2024]?.[d.getUTCMonth()]?.[d.getUTCDate()-1]?.total ?? 0)/500);
}

export function Profile() {
  const t = useTranslate();
  const { agent, save, error } = useIdentity();
  const [editing, edit] = useState(false);
  const [month, change] = useState(11);
  const [active, inspect] = useState<number>();
  const base = useStarterBase();
  const [user, update] = useState({ Name: "Mertcan Esmergül", Handle: "sitenley" });
  const profileName = user.Name === "Mertcan Esmergül" ? t(user.Name) : user.Name;
  const [feedback, tell] = useState("");
  const [range, selectRange] = useState<"Weekly"|"Monthly"|"Yearly">("Monthly");
  const rows = years[2][month];
  const trend = range === "Weekly" ? rows.slice(-7) : range === "Monthly" ? rows :
    years[2].map((days,i) => ({ label: months[i], total: days.reduce((s,d) => s+d.total,0) }));
  const offset = (new Date(Date.UTC(2026, month, 1)).getUTCDay() + 6) % 7;
  const total = rows.reduce((s, r) => s + r.total, 0);
  const labels = [agent.name, "Jules", "Lena"].map((s, i) => s + [" · Strategy", " · Design", " · Data"][i]);
  const groups = labels.map((label, i) => ({ label, value: rows.reduce((s, r) => s + r.values[i], 0) })).sort((a, b) => b.value - a.value);
  const move = (n: number) => { change(month + n); inspect(undefined); };
  return <AppShell title={t("AI profile")} icon={RiUserStarLine} showOffer={false} actions={<>
    <Button variant="secondary" onClick={async () => {
      try { await navigator.clipboard.writeText(location.href); tell("Link copied · Local edits are private to this tab"); }
      catch { tell("Unable to copy link"); }
    }}>{t("Share")}</Button>
    <Editor label={t("Edit profile")} title={t("Edit profile")} fields={{ Name: { value: profileName }, Handle: { value: user.Handle } }}
      check={d => /^[\w.-]{1,32}$/.test(d.Handle) ? "" : "Use up to 32 letters, digits, dots, underscores or hyphens."}
      save={d => update({ Name: d.Name === profileName ? user.Name : d.Name, Handle: d.Handle })} /></>}>
    <div className={layout.content}>
      <section className="overflow-hidden rounded-3xl bg-background-secondary-default">
        <img src="/carousel/sunrise.webp" alt="" className="h-36 w-full object-cover" />
        <div className="grid gap-1 p-5 wrap-anywhere">
          <h2 className="text-title-1-medium">{profileName} <span className="rounded-full bg-accent-100 px-2 py-1 text-caption-1-medium text-accent-900">{t("Pro")}</span></h2>
          <p className={secondary}>@{user.Handle} {t("· Sample usage since 2024")}</p>
          <p className={secondary} role="status">{t(feedback)}</p>
        </div>
      </section>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Lifetime tokens",count(lifetime)],["Peak daily tokens",count(Math.max(...amounts))],["Longest task","12h 54m"],["Top streak",best + " days"]].map(([title,value]) =>
          <Panel key={title} title={t(title)} value={value}>{null}</Panel>)}
      </div>
      <ContributionsCard read={contributions} />
      <section className={styles.cover} aria-label={t("Agent profile")}>
        <Face agent={agent} /><div className="min-w-0 flex-1 basis-48 wrap-anywhere">
          <h2 className="text-title-1-medium">{agent.name === "Milo" ? t(agent.name) : agent.name}</h2><p className="text-body-medium">{agent.role === "Product strategist" ? t(agent.role) : agent.role}</p>
          <p className={secondary}>{t(agent.language)} · {t(agent.voice)} {t("voice · Notifications")} {t(agent.notices)}</p>
        </div>
        <Button variant="secondary" onClick={() => edit(true)}>{t("Edit agent")}</Button>
        <ButtonLink href={base + "/multi-agent"}>{t("Open chat")}</ButtonLink>
      </section>
      {error && <p role="status">{t(error)}</p>}
      <div className={styles.tools}>
        <Button size="small" variant="secondary" disabled={month === 0} onClick={() => move(-1)}>{t("Previous month")}</Button>
        <span className="text-headline-medium">{t(months[month])} 2026</span>
        <Button size="small" variant="secondary" disabled={month === 11} onClick={() => move(1)}>{t("Next month")}</Button>
        <span className={secondary}>{t("Sample usage ·")} {rows.filter(r => r.total).length} {t("active days")}</span>
      </div>
      <div className={layout.grid}>
        <Panel title={t("Monthly calendar")} value={count(active === undefined ? total : rows[active].total)}
          description={active === undefined ? t("Tokens this month") : months[month] + " " + (active + 1) + " · " + (rows[active].total ? "tokens" : "Idle")}>
          <div className="grid grid-cols-7 gap-1">
            {["Mo","Tu","We","Th","Fr","Sa","Su"].map(d => <span key={d} className="text-center text-caption-1-medium">{t(d)}</span>)}
            {rows.map((r, i) => <Button key={r.label} size="small" variant="ghost" className="min-w-0! px-0!"
              aria-label={t(months[month] + " " + r.label) + " · " + r.total + " " + t("tokens")}
              onMouseEnter={() => inspect(i)} onMouseLeave={() => inspect(undefined)} onFocus={() => inspect(i)}
              onClick={() => inspect(i)} onBlur={() => inspect(undefined)}
              style={{ gridColumnStart: !i ? offset + 1 : undefined,
                background: "color-mix(in srgb, var(--color-accent-500) " + Math.round(r.total / 150) + "%, var(--color-background-primary-default))" }}>{t(r.label)}</Button>)}
          </div>
        </Panel>
        <BarList title={t("Active agents")} groups={{ Tokens: groups, Days: labels.map((label, i) =>
          ({ label, value: rows.filter(r => r.values[i]).length })) }} />
      </div>
      <Panel title={t("Daily agents")} description={months[month] + " · Prompt volume by agent"} value={active === undefined ? count(total) : count(rows[active].total)}>
        <div className="flex h-36 items-end gap-1">
          {rows.map((row,i) => <Button key={row.label} variant="ghost" aria-label={t("Daily usage") + " " + row.label + " · " + row.total}
            className="min-w-0! flex-1 p-0!" onFocus={() => inspect(i)} onBlur={() => inspect(undefined)} onMouseEnter={() => inspect(i)}
            onMouseLeave={() => inspect(undefined)} onClick={() => inspect(i)}
            style={{ height: Math.max(3,row.total / 80) + "%",background: row.total ? "var(--color-chart-1)" : "var(--color-chart-track)" }} />)}
        </div>
      </Panel>
      <Segments label={t("Profile range")} items={["Weekly","Monthly","Yearly"] as const} value={range} onChange={selectRange} />
      <TimeSeries title={t("Token usage")} kind="line" rows={trend.map(r => ({ label:r.label,values:[r.total] }))} labels={["Tokens"]} />
    </div>
    {editing && <Creator agent={agent} save={save} close={() => edit(false)} />}
  </AppShell>;
}
