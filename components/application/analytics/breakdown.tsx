"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Empty } from "@/components/base/feedback/feedback";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { formatShare, formatValue, ink, numeric, type Amount, type Value } from "./model";
import { useInspect } from "./use-inspect";

type Mark = { label: string; detail: string; color: string };
type Inspect = ReturnType<typeof useInspect>;
export type Format = { format?: (n: number) => string };

export function Legend({ marks, inspect }: { marks: Mark[]; inspect: Inspect }) {
  const t = useTranslate();
  const [all, expand] = useState(false);
  const focus = marks[inspect.active ?? -1];
  return <div data-slot="chart-legend" className="grid min-w-0 grid-cols-1 gap-2">
    {focus && <div aria-live="polite" className="wrap-anywhere rounded-lg bg-background-secondary-default p-2 text-body-2-medium text-text-primary">
      <bdi>{focus.label}</bdi> · <bdi>{focus.detail}</bdi>
    </div>}
    <div className="flex min-w-0 flex-wrap gap-2">
      {marks.slice(0, all ? undefined : 8).map((mark, i) => <Button key={i} size="small" variant="secondary"
        className={cx("h-auto max-w-full whitespace-normal py-1 text-start [&>[data-slot=button-label]]:max-w-full",
          inspect.active === i && "ring-2 ring-border-focus-ring")} {...inspect.control(i)}>
        <span className="me-2 size-2 shrink-0 rounded-full" style={{ background: mark.color }} />
        <bdi className="min-w-0 wrap-anywhere">{mark.label} · {mark.detail}</bdi>
      </Button>)}
      {marks.length > 8 && <Button size="small" variant="ghost" onClick={() => expand(!all)}>
        {t(all ? "Collapse" : "Show more rows")}</Button>}
    </div>
  </div>;
}

export function PieChart({ items, donut, format }: Format & { items: readonly Amount[]; donut?: boolean }) {
  const inspect = useInspect();
  const t = useTranslate();
  const weights = items.map(item => numeric(item.value) && item.value > 0 ? item.value : 0);
  const total = weights.reduce((sum, n) => sum + n, 0);
  const radius = donut ? 74 : 47;
  let offset = 0;
  if (!total || !Number.isFinite(total)) return <Empty title={t("No positive values")} />;
  const marks = items.map((item, i) => ({ label: item.label, color: ink(i),
    detail: formatValue(item.value, { format }) + (numeric(item.value) && item.value >= 0 ? " · " + formatShare(weights[i], total) : "") }));
  return <div data-slot="pie-chart" className="grid min-w-0 grid-cols-1 gap-3">
    <svg viewBox="0 0 200 200" className="mx-auto h-52 max-w-full" aria-hidden>
      {items.map((item, i) => {
        const share = weights[i] / total;
        const start = offset;
        offset += share;
        return share > 0 && <circle key={item.id} cx={100} cy={100} r={radius} pathLength={1}
          transform="rotate(-90 100 100)" fill="none" stroke={ink(i)} strokeWidth={donut ? 40 : 94}
          strokeDasharray={share + " 1"} strokeDashoffset={-start} opacity={inspect.active == null || i === inspect.active ? 1 : .4}
          {...inspect.pointer(i)}><title>{item.label + " · " + marks[i].detail}</title></circle>;
      })}
      {donut && <text x="100" y="100" dominantBaseline="central" textAnchor="middle" className="fill-text-primary text-headline-medium">
        {formatValue(total, { format }).slice(0, 12)}</text>}
    </svg>
    <Legend marks={marks} inspect={inspect} />
  </div>;
}

export function HeatmapChart({ columns, rows, format, onSelect }: Format & {
  columns: readonly string[];
  rows: readonly { label: string; values: readonly Value[] }[];
  onSelect?: (row: number, column: number) => void;
}) {
  const t = useTranslate();
  const inspect = useInspect();
  if (!columns.length || !rows.length) return <Empty />;
  const max = rows.reduce((n, row) => row.values.reduce<number>((top, v) => numeric(v) ? Math.max(top, v) : top, n), 1);
  const detail = (r: number, c: number) => {
    const value = rows[r]?.values[c];
    return rows[r]?.label + " · " + columns[c] + " · " + (numeric(value) ? formatValue(value, { format }) : t("No sample"));
  };
  const i = inspect.active;
  return <div data-slot="heatmap-chart" className="grid min-w-0 grid-cols-1 gap-2">
    <div className="overflow-x-auto py-1">
      <div className="grid items-center gap-1 px-1 text-caption-1-medium text-text-secondary"
        style={{ gridTemplateColumns: "minmax(3rem, 5rem) repeat(" + columns.length + ", minmax(2rem, 1fr))" }}>
        <span />{columns.map((s, c) => <bdi key={c} title={s} className="truncate text-center">{s}</bdi>)}
        {rows.map((row, r) => <div key={r} className="contents">
          <bdi title={row.label} className="truncate">{row.label}</bdi>
          {columns.map((_, c) => {
            const value = row.values[c];
            const controls = inspect.control(r * columns.length + c);
            return <Button key={c} size="small" variant="ghost" aria-label={detail(r, c)} title={detail(r, c)}
              className="min-w-0 px-0 focus-visible:ring-inset" {...controls}
              onClick={() => { controls.onClick(); if (numeric(value)) onSelect?.(r, c); }}
              style={{ background: numeric(value) ? "color-mix(in srgb, var(--color-chart-1) " +
                (12 + 64 * Math.max(0, value) / max) + "%, var(--color-background-primary-default))" : "var(--color-background-tertiary-default)" }}>
              <span className="text-text-primary">{!numeric(value) ? "—" : value === 0 ? "0" : ""}</span>
            </Button>;
          })}
        </div>)}
      </div>
    </div>
    <span role="status" className="wrap-anywhere text-body-2-regular text-text-secondary">
      {i == null || !rows[Math.floor(i / columns.length)] ? t("Darker cells indicate more activity. A dash means no sample.") :
        detail(Math.floor(i / columns.length), i % columns.length)}
    </span>
  </div>;
}
