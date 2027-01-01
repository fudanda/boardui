"use client";

import { useState } from "react";
import { Area, Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, type MouseHandlerDataParam } from "recharts";
import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { Empty } from "@/components/base/feedback/feedback";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { formatValue, ink, numeric, seriesRows, type Point, type Series } from "./model";
export type { Point, Series };

export interface SeriesChartProps {
  points: readonly Point[];
  series: readonly Series[];
  onSelect?: (point: Point, index: number) => void;
}

export interface BarChartProps extends SeriesChartProps {
  horizontal?: boolean;
  stacked?: boolean;
}

export interface MixedChartProps extends Omit<SeriesChartProps, "series"> {
  bars: Series;
  line: Series;
}

export function LineChart(props: SeriesChartProps) {
  return <Cartesian {...props} kind="line" />;
}
export function AreaChart(props: SeriesChartProps) {
  return <Cartesian {...props} kind="area" />;
}
export function BarChart(props: BarChartProps) {
  return <Cartesian {...props} kind="bar" />;
}
export function MixedChart({ bars, line, ...props }: MixedChartProps) {
  return <Cartesian {...props} series={[bars, line]} kind="mixed" />;
}

const axis = { tickLine: false, axisLine: false, tick: { fill: "var(--color-text-secondary)", fontSize: 12 } };
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const numberTick = (n: number) => compact.format(n);
const short = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) ? s.slice(5) : s.length > 9 ? s.slice(0, 8) + "…" : s;

function Cartesian({ kind, series, points, horizontal, stacked, onSelect }: BarChartProps & {
  kind: "line" | "area" | "bar" | "mixed";
}) {
  const t = useTranslate();
  const [cursor, set] = useState<number>();
  const [muted, mute] = useState<string[]>([]);
  const data = seriesRows(points, series);
  if (!data.some(item => item.plot.some(numeric))) return <Empty />;
  const active = cursor != null && data[cursor] ? cursor : data.length - 1;
  const mixed = kind === "mixed";
  const shown = series.filter(s => !muted.includes(s.id));
  function inspect(state: MouseHandlerDataParam, pick = false) {
    const i = state.activeTooltipIndex == null ? -1 : Number(state.activeTooltipIndex);
    if (!points[i]) return;
    set(i);
    if (pick) onSelect?.(points[i], i);
  }
  return <div data-slot="series-chart" data-kind={kind} className="grid min-w-0 grid-cols-1 gap-3">
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <bdi className="wrap-anywhere text-body-2-medium text-text-primary">{data[active].label}</bdi>
      {series.map((s, i) => {
        const hidden = shown.length > 0 && muted.includes(s.id);
        return <Button key={s.id} size="small" variant="secondary" aria-pressed={!hidden}
          className="h-auto max-w-full whitespace-normal py-1 text-start [&>[data-slot=button-label]]:max-w-full"
          onClick={() => mute(hidden ? muted.filter(id => id !== s.id) :
            shown.length <= 1 ? [] : [...muted, s.id])}>
          <span className="me-2 size-2 shrink-0 rounded-full" style={{ background: hidden ? "var(--color-text-tertiary)" : ink(i) }} />
          <span className="min-w-0 wrap-anywhere">{s.label} · {formatValue(data[active].plot[i], s)}</span>
        </Button>;
      })}
    </div>
    <div dir="ltr" className="h-56 min-w-0 overflow-clip text-caption-1-medium" style={horizontal ? { height: Math.max(176, points.length * 36) } : undefined}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <ComposedChart data={data} layout={horizontal ? "vertical" : "horizontal"} stackOffset="sign"
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }} onMouseMove={e => inspect(e)}
          onClick={e => inspect(e, true)} onMouseLeave={() => set(undefined)}>
          <CartesianGrid stroke="var(--color-separator-border)" vertical={!!horizontal} horizontal={!horizontal} strokeDasharray="3 3" />
          {horizontal ? <XAxis {...axis} type="number" tickFormatter={numberTick} /> :
            <XAxis {...axis} dataKey="label" minTickGap={12} tickFormatter={short} />}
          {horizontal ? <YAxis {...axis} type="category" dataKey="label" tickFormatter={short} width={72} /> :
            <YAxis {...axis} width={38} tickFormatter={numberTick} />}
          {mixed && <YAxis {...axis} width={38} yAxisId={1} orientation="right" tickFormatter={numberTick} />}
          <Tooltip filterNull={false} cursor={{ stroke: "var(--color-text-secondary)", fill: "var(--color-chart-track)" }}
            content={({ active, label, payload }) => !active || !payload?.length ? null :
              <div className="grid max-w-[min(16rem,65vw)] gap-1 wrap-anywhere rounded-xl border border-border-button-default bg-background-primary-default p-2 text-body-2-regular text-text-primary shadow-card">
                <bdi>{label}</bdi>
                {series.map((s, i) => shown.length && muted.includes(s.id) ? null :
                  <bdi key={s.id}>{s.label} · {formatValue(payload[0].payload.plot[i], s)}</bdi>)}
              </div>} />
          {series.map((s, i) => {
            const attrs = { dataKey: "plot[" + i + "]", name: s.label, hide: shown.length > 0 && muted.includes(s.id), isAnimationActive: false };
            if (kind === "bar" || mixed && i === 0)
              return <Bar key={s.id} {...attrs} stackId={stacked ? "total" : undefined} fill={ink(i)} maxBarSize={42} radius={3} />;
            if (kind === "area") return <Area key={s.id} {...attrs} type="monotone" stroke={ink(i)}
              strokeWidth={2} fill={ink(i)} fillOpacity={0.22} connectNulls={false} dot={{ r: 2 }} />;
            return <Line key={s.id} {...attrs} type="linear" yAxisId={mixed ? 1 : 0} stroke={ink(i)}
              strokeWidth={2} dot={{ r: 3, fill: ink(i) }} connectNulls={false} />;
          })}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
    {onSelect && (points.length > 14 ? <Select size="sm" aria-label={t("Inspect interval")}
      placeholder={t("Inspect interval")} selectedKey={null} onSelectionChange={key => {
        if (key == null) return;
        const i = Number(key);
        if (points[i]) { set(i); onSelect(points[i], i); }
      }}>
      {points.map((point, i) => <SelectItem key={i} id={i}>{point.label}</SelectItem>)}
    </Select> : <div aria-label={t("Inspect interval")} role="group" className="flex flex-wrap gap-1">
      {points.map((point, i) => <Button size="xs" variant="secondary" className="max-w-full" key={i}
        onClick={() => { set(i); onSelect(point, i); }}>{point.label}</Button>)}
    </div>)}
  </div>;
}
