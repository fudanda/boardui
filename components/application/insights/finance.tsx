"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { RiWallet3Line, RiArrowLeftDownLine, RiArrowRightUpLine, RiBankLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Choice } from "@/components/application/choice";
import { RadialCard } from "./polar";
import { portfolio } from "./analytics-model";
import { money, Panel, secondary, Segments, colors } from "./panels";
import { ScatterCard, SankeyCard } from "./distributions";
import { Metrics, Records, Editor } from "./records";
import { categories, ledger, financeReport } from "./business";
import { Button } from "@/components/base/buttons/button";
import { useInspect } from "./chart-parts";
import styles from "./insights.module.css";

const periods = ["7 days", "14 days", "31 days"] as const;

function SpendingCalendar({ daily }: { daily: ReturnType<typeof financeReport>["daily"] }) {
  const t = useTranslate();
  const inspect = useInspect();
  const max = Math.max(...daily.map(d => d.value));
  const day = daily[inspect.active ?? -1];
  return <Panel title={t("Daily spending")} value={money(day?.value ?? max)} description={day?.label ?? "Highest daily spend"}>
    <div className="grid grid-cols-7 gap-1">
      {["Mo","Tu","We","Th","Fr","Sa","Su"].map(label => <span key={label} className="text-center text-caption-1-medium">{t(label)}</span>)}
      {daily.map(({ label, value }, i) => <Button key={label} variant="ghost" aria-label={t(label) + " · " + money(value)}
        className="min-w-0! px-0!" style={{ gridColumnStart: !i ? (32 - daily.length) % 7 + 1 : undefined,
          background: "color-mix(in srgb, " + colors[0] + " " + Math.round(50 * value / (max || 1)) + "%, var(--color-background-primary-default))" }}
        {...inspect.control(i)}>{label.slice(4)}</Button>)}
    </div>
  </Panel>;
}

const accounts = ["Checking","Savings","Business"];
const types = ["Subscriptions","Services",...categories];
const brackets = ["Under $500", "$500–1,499", "$1,500+"];
function Heat({ daily }: { daily: ReturnType<typeof financeReport>["daily"] }) {
  const t = useTranslate();
  const inspect = useInspect();
  const days = Array.from({ length: 84 }, (_,i) => daily[i-53] ?? {
    label: new Date(Date.UTC(2026,11,i-52)).toLocaleDateString("en-US",{ month:"short", day:"numeric", timeZone:"UTC" }),
    value: 240 + i*439 % 1950,
  });
  const max = Math.max(...days.map(d => d.value));
  const hovered = days[inspect.active ?? -1];
  return <Panel title={t("Spending · 12 weeks")} description={hovered?.label ?? "Oct 9 – Dec 31"} value={money(hovered?.value ?? max)}>
    <div className="grid grid-flow-col grid-cols-12 grid-rows-7 gap-1">
      {days.map((d,i) => <Button key={i} aria-label={t(d.label) + " " + money(d.value)} className={styles.tile}
        style={{ background: colors[0], opacity: .15 + .85*d.value/max }} {...inspect.control(i)} />)}
    </div>
  </Panel>;
}
export function Finance() {
  const t = useTranslate();
  const [period, setPeriod] = useState<typeof periods[number]>("31 days");
  const [book, update] = useState(ledger);
  const data = financeReport(parseInt(period), book);
  type Entry = typeof data.rows[number];
  function save(row: Entry) {
    update(prev => prev.map((day,i) => [...day.filter(t => t.id !== row.id), ...(i+1 === row.day ? [row] : [])]));
  }
  function editor(item?: Entry) {
    return <Editor label={item ? t("Edit") : t("Add transaction")} title={item ? t("Edit transaction") : t("Add transaction")}
      fields={{ Category: { value: item?.name ?? types[0], options: types }, Account: { value: item?.account ?? accounts[0], options: accounts },
        "December day": { value: String(item?.day ?? 31), options: book.map((_,i) => String(i+1)) },
        "Amount (USD)": { value: item ? String(Math.abs(item.amount)) : "" } }}
      check={d => /^[1-9]\d{0,6}$/.test(d["Amount (USD)"]) ? "" : "Enter a positive whole dollar amount up to 9,999,999."}
      save={d => {
        const day = Number(d["December day"]);
        if (day < 32-parseInt(period)) setPeriod("31 days");
        save({ id: item?.id ?? "TX-" + (Math.max(1029,...book.flat().map(t => Number(t.id.slice(3))))+1),
          day, account: d.Account, name: d.Category, amount: Number(d["Amount (USD)"]) * (categories.includes(d.Category) ? -1 : 1) });
      }} />;
  }
  return <AppShell title={t("Finance")} heading={t("Finance dashboard")} icon={RiWallet3Line} showOffer={false} actions={editor()}>
    <div className={styles.content}>
      <div className={styles.filters}>
        <Segments label={t("Ledger period")} items={periods} value={period} onChange={setPeriod} />
        <span className={secondary}>{t("Dec")} {32 - parseInt(period)}{t("–31, 2026 · USD · Sample ledger")}</span>
      </div>
      <Metrics items={[
        ["Balance", money(data.balance), RiWallet3Line, "Dec 31"],
        ["Income", money(data.income), RiArrowLeftDownLine, period],
        ["Expenses", money(data.spend), RiArrowRightUpLine, period],
        ["Opening balance", money(data.opening), RiBankLine, data.daily[0].label],
      ]} />
      <p className={secondary}>{t("Invested ·")} {money(portfolio.reduce((sum,r) => sum + (r.amount ?? 0),0))}</p>
      <div key={"charts-" + period} className={styles.grid}>
        <div className="col-span-full min-w-0">
        {data.rows.length ? <SankeyCard data={data.flow} /> : <p>{t("No cash flow")}</p>}</div>
        <RadialCard title={t("Expenses by category")} items={data.expenses.map(e => ({ ...e, target: data.spend }))} />
        <Heat daily={financeReport(31,book).daily} />
        <SpendingCalendar daily={data.daily} />
        <ScatterCard />
      </div>
      <p className={secondary}>{t("Portfolio risk and return reflect a separate Dec 31 snapshot. Filters below apply to transactions only.")}</p>
      <Records key={period} title={t("Transactions")} groups={["Income", "Expense"]} columns={["Reference","Category","Account","Date","Amount","Actions"]}
        filters={{ accounts, categories: types, amounts: brackets }} remove={ids => update(book.map(day => day.filter(t => !ids.includes(t.id))))}
        rows={data.rows.map(r => ({ id: r.id, text: [r.id,r.name,r.account,t(r.name),t(r.account)].join(" "), group: r.amount > 0 ? "Income" : "Expense",
          facets: [r.account,r.name,brackets[Number(Math.abs(r.amount)>=500)+Number(Math.abs(r.amount)>=1500)]],
          sort: [r.id,r.name,r.account,r.day,r.amount],
          cells: [r.id,t(r.name),<Choice key={r.id} label={t("Account") + " · " + r.id} value={r.account} options={accounts}
            change={account => save({ ...r, account })} />, t("Dec " + r.day),(r.amount > 0 ? "+" : "−") + money(Math.abs(r.amount)),editor(r)] }))} />
    </div>
  </AppShell>;
}
