"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { TrendCard } from "./trend-card";

import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { change, periods, ranges, type Period, type Point } from "./dashboard-data";
import styles from "./home.module.css";

export interface PeriodControl {
  period: Period;
  onPeriod: (period: Period) => void;
}

export function PeriodPicker({ label, period, onPeriod }: PeriodControl & { label: string }) {
  const t = useTranslate();
  return (
    <SegmentedControl aria-label={t(label)} selectedKeys={[period]}
      className={styles.period} onSelectionChange={keys => {
        const next = periods.find(key => keys.has(key));
        if (next && next !== period) onPeriod(next);
      }}>
      {periods.map(key => <SegmentedControlItem key={key} id={key}>{t(key)}</SegmentedControlItem>)}
    </SegmentedControl>
  );
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const axisMoney = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1,
});
export function EarningsChartCard({ data, period, onPeriod, metric = "earnings" }: PeriodControl & {
  data: Point[];
  metric?: "earnings" | "revenue";
}) {
  const t = useTranslate();
  const bars = metric === "earnings";
  const title = bars ? "Earned so far" : "Revenue";
  const name = bars ? "Earnings" : "Revenue";

  return <TrendCard compact data={data} bars={bars} period={period} title={title} name={name}
    toolbar={<PeriodPicker label={t(name + " period")} period={period} onPeriod={onPeriod} />}
    format={money.format} axisFormat={axisMoney.format} rangeLabel={ranges[period].label}
    emptyText={t("No completed purchases in this period.")}
    comparison={(amount, active) => {
      const previous = data[active]?.previous ?? data.reduce((sum, point) => sum + point.previous, 0);
      return { ...change(amount, previous), title: t(ranges[period].comparison + " · " + money.format(previous)) };
    }}
    footer={<>{t(ranges[period].label)} · {bars ? t("After 15% demo fee") : t("Completed sales")}</>}
  />;
}
