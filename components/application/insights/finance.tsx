"use client";

import { useState } from "react";
import { RiWallet3Line, RiArrowLeftDownLine, RiArrowRightUpLine, RiBankLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { money, Panel, secondary, Segments, colors, Spend } from "./panels";
import { ScatterCard, SankeyCard } from "./distributions";
import { Metrics, Records } from "./records";
import { financeReport } from "./business";
import { Button } from "@/components/base/buttons/button";
import { useInspect } from "./chart-parts";
import styles from "./insights.module.css";

const periods = ["7 days", "14 days", "31 days"] as const;

function SpendingCalendar({ daily }: { daily: ReturnType<typeof financeReport>["daily"] }) {
  const inspect = useInspect();
  const max = Math.max(...daily.map(d => d.value));
  const day = daily[inspect.active ?? -1];
  return <Panel title="Daily spending" value={money(day?.value ?? max)} description={day?.label ?? "Highest daily spend"}>
    <div className="grid grid-cols-7 gap-1">
      {["Mo","Tu","We","Th","Fr","Sa","Su"].map(label => <span key={label} className="text-center text-caption-1-medium">{label}</span>)}
      {daily.map(({ label, value }, i) => <Button key={label} variant="ghost" aria-label={label + " · " + money(value)}
        className="min-w-0! px-0!" style={{ gridColumnStart: !i ? (32 - daily.length) % 7 + 1 : undefined,
          background: "color-mix(in srgb, " + colors[0] + " " + Math.round(50 * value / max) + "%, var(--color-background-primary-default))" }}
        {...inspect.control(i)}>{label.slice(4)}</Button>)}
    </div>
  </Panel>;
}

export function Finance() {
  const [period, setPeriod] = useState<typeof periods[number]>("31 days");
  const data = financeReport(parseInt(period));
  return <AppShell title="Finance" heading="Finance dashboard" icon={RiWallet3Line} showOffer={false}>
    <div className={styles.content}>
      <div className={styles.filters}>
        <Segments label="Ledger period" items={periods} value={period} onChange={setPeriod} />
        <span className={secondary}>Dec {32 - parseInt(period)}–31, 2026 · USD · Sample ledger</span>
      </div>
      <Metrics items={[
        ["Balance", money(data.balance), RiWallet3Line, "Dec 31"],
        ["Income", money(data.income), RiArrowLeftDownLine, period],
        ["Expenses", money(data.spend), RiArrowRightUpLine, period],
        ["Opening balance", money(data.opening), RiBankLine, data.daily[0].label],
      ]} />
      <div key={"charts-" + period} className={styles.grid}>
        <SankeyCard data={data.flow} />
        <Spend rows={data.expenses} title="Expenses by category" summary={period} />
        <SpendingCalendar daily={data.daily} />
        <ScatterCard />
      </div>
      <p className={secondary}>Portfolio risk and return reflect a separate Dec 31 snapshot. Filters below apply to transactions only.</p>
      <Records key={period} title="Transactions" groups={["Income", "Expense"]} columns={["Reference", "Category", "Date", "Amount"]}
        rows={data.rows.map(r => ({ id: r.id, text: r.id + " " + r.name, group: r.amount > 0 ? "Income" : "Expense",
          cells: [r.id, r.name, "Dec " + r.day, (r.amount > 0 ? "+" : "−") + money(Math.abs(r.amount))] }))} />
    </div>
  </AppShell>;
}
