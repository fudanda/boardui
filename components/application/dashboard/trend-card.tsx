"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useId, useState, type ReactNode } from "react";
import {
  Area, Bar, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
  type BarShapeProps, type MouseHandlerDataParam,
} from "recharts";

import { Chip } from "@/components/base/badges/chip";

import { useCountUp } from "@/hooks/use-count-up";
import { cx } from "@/utils/cx";

type Point = { label: string; current: number };
export interface TrendCardProps {
  data: Point[];
  name: string;
  title: string;
  bars?: boolean;
  /** Use shorter plot and empty-state heights for overview pages. */
  compact?: boolean;
  toolbar?: ReactNode;
  period: string;
  rangeLabel: string;
  emptyText: string;
  footer: ReactNode;
  format: (value: number) => string;
  axisFormat?: (value: number) => string;
  comparison?: (amount: number, index: number) => {color: "lime" | "rose" | "neutral"; label: string; title: string} | undefined;
}

const axisTick = { fill: "var(--color-text-secondary)", fontSize: 12 };
const fill = "var(--color-chart-2)";
const emphasis = "var(--color-chart-2-active)";

function Amount({ value, format }: { value: number; format: TrendCardProps["format"] }) {
  const display = useCountUp(value);
  return <span data-amount={value} className="text-title-1-medium text-text-primary tabular-nums">{format(display)}</span>;
}

function bar({ x, y, width, height, index }: BarShapeProps, active: boolean) {
  return (
    <rect data-earnings-bar={index} data-active={active || undefined} x={x} y={y} width={width}
      height={Math.max(0, height)} rx={Math.min(9, width / 2, height / 2)}
      fill={active ? emphasis : fill} stroke={active ? "var(--color-text-primary)" : "none"} strokeWidth={2} />
  );
}


export function TrendCard({ data, title, name, toolbar, bars, compact, period, rangeLabel, format, axisFormat, comparison, emptyText, footer }: TrendCardProps) {
  const t = useTranslate();
  const gradient = useId();
  // A selection belongs to one result set. A filter or period change invalidates it immediately.
  const [selection, setSelection] = useState<{ series: Point[]; index: number } | null>(null);
  const active = selection?.series === data ? selection.index : -1;
  const point = data[active];
  const amount = point?.current ?? data.reduce((total, item) => total + item.current, 0);
  const delta = comparison?.(amount, active);
  const empty = !data.some(item => item.current > 0);

  function highlight(index: number) {
    if (data[index] && active !== index) setSelection({ series: data, index });
  }

  function readPosition(state: MouseHandlerDataParam) {
    if (state.activeTooltipIndex != null) highlight(Number(state.activeTooltipIndex));
  }

  return (
    <section data-slot={bars ? "earnings-chart-card" : "revenue-chart-card"} aria-label={t(name)}
      data-empty={empty || undefined}
      className={cx("flex min-w-0 flex-col rounded-[var(--fanoquench-ui-app-card,var(--radius-2xl))] bg-background-secondary-default p-4",
        compact ? "gap-2" : "min-h-82 gap-4", compact && empty && "self-start")}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5 wrap-anywhere">
          <h2 className="text-body-medium text-text-secondary">{point ? t(name + " · " + point.label) : t(title)}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Amount key={empty ? "empty" : "value"} value={amount} format={format} />
            {delta && <Chip color={delta.color} variant="bold" title={delta.title}>{delta.label}</Chip>}
          </div>
        </div>
        {toolbar}
      </div>
      {empty ? (
        <div role="status" className={cx("wrap-anywhere text-body-regular text-text-secondary",
          !compact && "flex flex-1 items-center justify-center py-10")}>
          {emptyText}
        </div>
      ) : (
        <div role="slider" tabIndex={0} aria-label={t(name + " by period")}
          aria-valuemin={0} aria-valuemax={data.length} aria-valuenow={active + 1}
          aria-valuetext={t((point?.label ?? rangeLabel) + " · " + format(amount))}
          className={cx("relative min-w-0 flex-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
            compact ? "min-h-36" : "min-h-44")}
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
                <YAxis width={48} tickCount={4} tickFormatter={axisFormat ?? format} tickLine={false} axisLine={false} tick={axisTick} />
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
        {footer}
      </p>
    </section>
  );
}
