"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import Link from "next/link";
import { useState } from "react";
import { useStarterBase } from "@/components/application/app-shell/app-shell";
import { counts } from "@/components/application/team-members/team";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { Meter } from "@/components/base/meter/meter";
import { Pagination } from "@/components/base/pagination/pagination";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Switch } from "@/components/base/switch/switch";
import {
  BILLING_PLANS, MODEL_USAGE, findPlan, renewalTotal, type BillingCycle,
} from "@/components/application/settings/settings-billing-data";
import { groupedUsage } from "./model";
import { useSection, useWorkspace } from "./workspace";
import { Action, Choice, Field, Page, Row, Section } from "./shared";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR" });
const cards = ["Visa •••• 4242", "Mastercard •••• 5555"];
const cycles: Record<string, BillingCycle> = { Monthly: "monthly", Yearly: "yearly" };
const displayCycle = (cycle: BillingCycle) => cycle === "monthly" ? "Monthly" : "Yearly";

function Subscription() {
  const t = useTranslate();
  const [b, patch] = useSection("billing");
  const { data: { people } } = useWorkspace();
  const active = counts(people).Members;
  const [plan, setPlan] = useState(b.plan);
  const [cycle, setCycle] = useState(b.cycle);
  const [seats, setSeats] = useState(b.seats);
  const selected = findPlan(plan);
  const current = findPlan(b.plan);
  const capacity = selected.maxSeats ?? 50;
  const valid = seats >= active && seats <= capacity && !!selected.price;
  return (
    <Section title={t("Current plan")} description={b.cancelled ? t("Access ends on 14 Jan 2027.") : t("Your plan renews on 14 Jan 2027.")}>
      <Row label={current.name} description={money.format(current.price?.[b.cycle] ?? 0) + " per seat per month"}>
        <Action label={b.cancelled ? t("Resume plan") : t("Cancel plan")} title={b.cancelled ? t("Resume renewal?") : t("Cancel renewal?")}
          danger={!b.cancelled} description={t("Update the renewal status for this demo workspace.")}
          onConfirm={() => patch({ cancelled: !b.cancelled })} />
        <Action label={t("Change plan")} title={t("Change plan")} description={t("Preview the new renewal amount. No payment will be made.")}
          onOpen={() => { setPlan(b.plan); setCycle(b.cycle); setSeats(b.seats); }}
          valid={valid} disabled={b.cancelled} confirm={t("Apply plan")} onConfirm={() => patch({ plan, cycle, seats })}>
          <Choice showLabel label={t("Plan")} value={selected.name} options={BILLING_PLANS.map(item => item.name)}
            change={name => {
              const item = BILLING_PLANS.find(p => p.name === name)!;
              setPlan(item.id);
              setSeats(Math.min(b.seats, item.maxSeats ?? b.seats));
            }} />
          <Choice showLabel label={t("Billing cycle")} value={displayCycle(cycle)} change={value => setCycle(cycles[value])} options={Object.keys(cycles)} />
          {selected.price && capacity >= active && <Choice showLabel label={t("Seats")} value={String(seats)} change={value => setSeats(Number(value))}
            options={Array.from({ length: capacity - active + 1 }, (_, i) => String(i + active))} />}
          <p className="text-body-medium text-text-primary">
            {!selected.price ? t("Enterprise requires a custom quote.") : capacity < active ?
              "This plan supports only " + capacity + " seats. You have " + active + " active members." :
              seats + " seats · " + money.format(renewalTotal({ plan, cycle }, seats) ?? 0)}
          </p>
        </Action>
      </Row>
      <Row label={t("Billing cycle")}>{t(displayCycle(b.cycle))}</Row>
      <Row label={t("Seats in use")}>{active} {t("of")} {b.seats} {t("seats")}</Row>
      <Row label={t("Next renewal")} description={b.cancelled ? t("Cancelled") : [b.card,current.name,b.seats + " seats",b.cycle,money.format(current.price?.[b.cycle] ?? 0) + " / month per seat"].join(" · ")}>
        <strong className="text-title-3-semibold">{money.format(b.cancelled ? 0 : (renewalTotal(b, b.seats) ?? 0))}</strong>
      </Row>
    </Section>
  );
}

function Usage() {
  const t = useTranslate();
  const [b, patch] = useSection("billing");
  const [by, setBy] = useState<"model" | "member">("model");
  const groups = groupedUsage(by, MODEL_USAGE);
  const total = groups.reduce((sum, [, count]) => sum + count, 0);
  const max = (b.plan === "starter" ? 20000 : 100000) + b.extra;
  return (
    <Section title={t("Usage this cycle")} description={t("Credits used since 14 Nov. The next cycle starts on 14 Dec 2026.")}>
      <Row label={total.toLocaleString("en-US") + " of " + max.toLocaleString("en-US") + " credits"}>
        <Action label={t("Buy credits")} title={t("Add 25,000 credits?")} description={t("This adds a €20 example invoice. No charge will be made.")}
          onConfirm={() => patch({ extra: b.extra + 25000, invoices: [{
            id: "PACK-" + (b.extra / 25000 + 1), amount: 20, date: "2026-12-03", status: "Paid",
          }, ...b.invoices] })} />
      </Row>
      <div className="flex flex-col gap-3 py-3 pe-3">
        <Meter aria-label={t("Credits used")} value={Math.min(total, max)} maxValue={max} />
        <SegmentedControl aria-label={t("Group usage")} selectedKeys={[by]} onSelectionChange={keys => setBy(keys.has("member") ? "member" : "model")}>
          <SegmentedControlItem id="model">{t("By model")}</SegmentedControlItem>
          <SegmentedControlItem id="member">{t("By member")}</SegmentedControlItem>
        </SegmentedControl>
        {groups.map(([name, value]) => <Meter key={name} label={name} value={value} maxValue={total} valueLabel={value.toLocaleString("en-US")} />)}
      </div>
    </Section>
  );
}

function Payment() {
  const t = useTranslate();
  const [b, patch] = useSection("billing");
  const [card, setCard] = useState(b.card);
  const { data: { company } } = useWorkspace();
  const base = useStarterBase();
  return (
    <Section title={t("Payment method")} description={t("Sample payment and invoice details. Only demo cards are available.")}>
      <Row label={b.card} description={t("Default payment method")}>
        <Action label={t("Update card")} title={t("Update payment method")} description={t("Choose a demo card.")} onOpen={() => setCard(b.card)}
          valid={card !== b.card} onConfirm={() => patch({ card })}>
          <Choice showLabel label={t("Card")} value={card} options={cards} change={setCard} />
        </Action>
      </Row>
      <Row label={t("Auto top-up")} description={t("Add credits when fewer than 5,000 remain.")}>
        <Switch aria-label={t("Auto top-up")} isSelected={b.topUp} onChange={topUp => patch({ topUp })} />
      </Row>
      <Row label={t("Email receipts")}><Switch aria-label={t("Email receipts")} isSelected={b.receipts} onChange={receipts => patch({ receipts })} /></Row>
      <Field label={t("Billing email")} kind="email" value={b.email} change={email => patch({ email })} />
      <Row label={t("Billing address")} description={t([company.street, company.postal, company.city, company.country].join(", "))}>
        <Link href={base + "/settings/company"} className="text-body-medium underline">{t("Edit in Company")}</Link>
      </Row>
      <Row label={t("Tax ID")}><bdi dir="ltr">{company.tax || "—"}</bdi></Row>
    </Section>
  );
}

function Invoices() {
  const t = useTranslate();
  const [{ invoices }, patch] = useSection("billing");
  const [sort, order] = useState("Newest");
  const [sent, mark] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [page, setPage] = useState(1);
  const rows = invoices.filter(row => status === "All statuses" || row.status === status)
    .sort((a,b) => sort === "Amount" ? b.amount-a.amount : (sort === "Newest" ? -1 : 1)*a.date.localeCompare(b.date));
  const pages = Math.ceil(rows.length / 8);
  const current = Math.min(page, Math.max(1, pages));
  const csv = ["Invoice,Date,Amount (EUR),Status", ...rows.map(row => [row.id, row.date, row.amount, row.status].join(","))].join("\r\n");
  return (
    <Section title={t("Invoices")} description={rows.length + (rows.length === 1 ? " matching invoice" : " matching invoices") + " · Export includes all filtered pages."}>
      <div className="flex flex-wrap items-center justify-between gap-2 py-3 pe-3">
        <Choice label={t("Invoice order")} value={sort} options={["Newest","Oldest","Amount"]} change={v => { order(v); setPage(1); }} />
        <Choice label={t("Invoice status")} options={["All statuses", "Paid", "Due", "Failed", "Processing", "Refunded"]}
          value={status} change={value => { setPage(1); setStatus(value); }} />
        {!!rows.length && <a download="demo-invoices.csv" href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
          className="text-body-medium text-text-primary underline">{t("Export CSV")}</a>}
      </div>
      {rows.slice((current - 1) * 8, current * 8).map(row => (
        <Row key={row.id} label={row.id} description={row.date}>
          <span className="text-body-medium">{money.format(row.amount)}</span>
          <Chip color={row.status === "Failed" ? "rose" : row.status === "Paid" ? "lime" : "neutral"}>{t(row.status)}</Chip>
          <a className="underline" download={row.id + ".txt"} href={"data:text/plain;charset=utf-8," + encodeURIComponent(
            ["Demo invoice " + row.id,row.date,money.format(row.amount),row.status].join("\n"))}>{t("Download")}</a>
          <Button size="small" variant="secondary" onClick={() => mark(row.id)}>{sent === row.id ? t("Queued locally") : t("Email")}</Button>
          {row.status === "Paid" && <Action label={t("Refund")} title={"Refund " + row.id + "?"} danger description={t("Demo invoice only. No funds move.")}
            onConfirm={() => patch({ invoices: invoices.map(item => item === row ? { ...item, status: "Refunded" } : item) })} />}
          {["Failed", "Due"].includes(row.status) &&
            <Action label={row.status === "Failed" ? t("Retry payment") : t("Pay now")} title={"Simulate payment for " + row.id + "?"}
              description={"Mark " + money.format(row.amount) + " as paid in this demo."}
              onConfirm={() => patch({ invoices: invoices.map(item => item === row ? { ...item, status: "Paid" } : item) })} />}
        </Row>
      ))}
      {!rows.length && <p className="py-4 text-body-regular text-text-secondary">{t("No invoices match this filter.")}</p>}
      {pages > 1 && <div className="py-3 pe-3"><Pagination page={current} totalPages={pages} onChange={setPage} /></div>}
    </Section>
  );
}

export function Billing() {
  const t = useTranslate();
  const { data: { billing } } = useWorkspace();
  const failed = billing.invoices.find(invoice => invoice.status === "Failed");
  return (
    <Page active="billing">
      {failed && <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-error-default p-3">
        <p className="text-body-medium text-text-error-primary">{t("Payment failed for")} {failed.id} · {money.format(failed.amount)}</p>
        <Button size="small" variant="secondary" onClick={() => document.querySelector('section[aria-label="Invoices"]')?.scrollIntoView()}>{t("Review invoices")}</Button>
      </div>}
      <Subscription /><Usage /><Payment /><Invoices />
    </Page>
  );
}
