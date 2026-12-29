"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useId, useState } from "react";
import {
  Area, Bar, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
  type BarShapeProps, type MouseHandlerDataParam,
} from "recharts";

import { Chip } from "@/components/base/badges/chip";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { useCountUp } from "@/hooks/use-count-up";
import { cx } from "@/utils/cx";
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
const axisTick = { fill: "var(--color-text-secondary)", fontSize: 12 };
const fill = "var(--color-chart-2)";
const emphasis = "var(--color-chart-2-active)";

function Amount({ value }: { value: number }) {
  const display = useCountUp(value);
  return <span data-amount={value} className="text-title-1-medium text-text-primary tabular-nums">{money.format(display)}</span>;
}

function bar({ x, y, width, height, index }: BarShapeProps, active: boolean) {
  return (
    <rect data-earnings-bar={index} data-active={active || undefined} x={x} y={y} width={width}
      height={Math.max(0, height)} rx={Math.min(9, width / 2, height / 2)}
      fill={active ? emphasis : fill} stroke={active ? "var(--color-text-primary)" : "none"} strokeWidth={2} />
  );
}

export function EarningsChartCard({ data, period, onPeriod, metric = "earnings" }: PeriodControl & {
  data: Point[];
  metric?: "earnings" | "revenue";
}) {
  const t = useTranslate();
  const bars = metric === "earnings";
  const title = bars ? "Earned so far" : "Revenue";
  const name = bars ? "Earnings" : "Revenue";
  const gradient = useId();
  // A selection belongs to one result set. A filter or period change invalidates it immediately.
  const [selection, setSelection] = useState<{ series: Point[]; index: number } | null>(null);
  const active = selection?.series === data ? selection.index : -1;
  const point = data[active];
  const amount = point?.current ?? data.reduce((total, item) => total + item.current, 0);
  const previous = point?.previous ?? data.reduce((total, item) => total + item.previous, 0);
  const delta = change(amount, previous);
  const empty = !data.some(item => item.current > 0);

  function highlight(index: number) {
    if (data[index] && active !== index) setSelection({ series: data, index });
  }

  function readPosition(state: MouseHandlerDataParam) {
    if (state.activeTooltipIndex != null) highlight(Number(state.activeTooltipIndex));
  }

  return (
    <section data-slot={bars ? "earnings-chart-card" : "revenue-chart-card"} aria-label={t(name)}
      className={cx(styles.card, styles.chart)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-body-medium text-text-secondary">{point ? t(name + " · " + point.label) : t(title)}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Amount key={empty ? "empty" : "value"} value={amount} />
            <Chip color={delta.color} variant="bold" title={t(ranges[period].comparison + " · " + money.format(previous))}>
              {delta.label}
            </Chip>
          </div>
        </div>
        <PeriodPicker label={t(name + " period")} period={period} onPeriod={onPeriod} />
      </div>
      {empty ? (
        <div className="flex flex-1 items-center justify-center py-10 text-body-regular text-text-secondary">
          {t("No completed purchases in this period.")}
        </div>
      ) : (
        <div role="slider" tabIndex={0} aria-label={t(name + " by period")}
          aria-valuemin={0} aria-valuemax={data.length} aria-valuenow={active + 1}
          aria-valuetext={t((point?.label ?? ranges[period].label) + " · " + money.format(amount))}
          className="relative min-h-44 min-w-0 flex-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          onBlur={() => setSelection(null)} onMouseLeave={() => setSelection(null)}
          onKeyDown={event => {
            switch (event.key) {
              case "ArrowRight": case "ArrowUp": highlight(Math.min(active + 1, data.length - 1)); break;
              case "ArrowLeft": case "ArrowDown": highlight(active < 0 ? data.length - 1 : Math.max(0, active - 1)); break;
              case "Home": highlight(0); break;
              case "End": highlight(data.length - 1); break;
              case "Escape": setSelection(null); break;
              default: return;
            }
            event.preventDefault();
          }}>
          <div className="absolute inset-0" aria-hidden>
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <ComposedChart key={period} data={data} accessibilityLayer={false} margin={{ top: 6, right: 8, bottom: 2, left: 0 }}
                onMouseMove={readPosition} onClick={readPosition} onTouchMove={readPosition}>
                <YAxis width={48} tickCount={4} tickFormatter={axisMoney.format} tickLine={false} axisLine={false} tick={axisTick} />
                <XAxis dataKey="label" tickFormatter={t} tickLine={false} axisLine={false} tickMargin={10}
                  interval="preserveStartEnd" minTickGap={6} tick={axisTick} />
                <Tooltip cursor={false} content={() => null} />
                {bars ? (
                  <Bar dataKey="current" maxBarSize={38} fill={fill} isAnimationActive={false}
                    background={{ fill: "var(--color-chart-track)", radius: 9 }}
                    shape={(props: BarShapeProps) => bar(props, props.index === active)} />
                ) : (
                  <>
                    <defs>
                      <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor={fill} stopOpacity={0.28} />
                        <stop offset="100%" stopColor={fill} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area dataKey="current" type="monotone" stroke={emphasis} strokeWidth={2}
                      fill={"url(#" + gradient + ")"} isAnimationActive={false}
                      activeDot={false} dot={({ cx: x, cy: y, index }) => (
                        <circle key={index} cx={x} cy={y} r={index === active ? 5 : 0} fill={emphasis} />
                      )} />
                  </>
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
      <p className="text-caption-1-medium text-text-secondary">
        {t(ranges[period].label)} · {bars ? t("After 15% demo fee") : t("Completed sales")}
      </p>
    </section>
  );
}
