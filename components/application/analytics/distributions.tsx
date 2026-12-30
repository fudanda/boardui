"use client";

import { useState } from "react";
import { ResponsiveContainer, Sankey, type SankeyLinkProps, type SankeyNodeProps } from "recharts";
import { bubbleRadius, measureFlow } from "@/components/application/insights/analytics-model";
import { Button } from "@/components/base/buttons/button";
import { Empty, ErrorState } from "@/components/base/feedback/feedback";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { formatShare, formatValue, indexFlow, ink, numeric, treeTiles, type Amount, type FlowLink, type FlowNode, type TreeNode, type Value } from "./model";
import { useInspect } from "./use-inspect";

type Mark = { label: string; detail: string; color: string };
type Inspect = ReturnType<typeof useInspect>;
type Format = { format?: (n: number) => string };

function Legend({ marks, inspect }: { marks: Mark[]; inspect: Inspect }) {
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

export type ScatterPoint = { label: string; x: number; y: number; size?: number };
export function ScatterChart({ points, xLabel = "X", yLabel = "Y", format }: Format & {
  points: readonly ScatterPoint[]; xLabel?: string; yLabel?: string;
}) {
  const inspect = useInspect();
  const data = points.filter(p => numeric(p.x) && numeric(p.y));
  if (!data.length) return <Empty />;
  const xs = data.map(p => p.x);
  const ys = data.map(p => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const maxSize = data.reduce((n, p) => numeric(p.size) ? Math.max(n, p.size) : n, 0);
  const scale = (n: number, low: number, high: number) => low === high ? .5 : (n - low) / (high - low);
  const marks = data.map((p, i) => ({ label: p.label, color: ink(i), detail:
    xLabel + " " + p.x + " · " + yLabel + " " + formatValue(p.y, { format }) + (numeric(p.size) ? " · " + p.size : "") }));
  return <div data-slot="scatter-chart" className="grid min-w-0 grid-cols-1 gap-3">
    <div className="flex flex-wrap justify-between gap-1 text-body-2-regular text-text-secondary">
      <bdi>{xLabel} · {minX} – {maxX}</bdi><bdi>{yLabel} · {formatValue(minY, { format })} – {formatValue(maxY, { format })}</bdi>
    </div>
    <svg viewBox="0 0 400 215" aria-hidden className="mx-auto w-full max-w-lg">
      {[25, 80, 135, 190].map(y => <path key={y} d={`M24 ${y} H376`} stroke="var(--color-separator-border)" strokeDasharray="4 3" />)}
      {data.map((p, i) => <circle key={i} cx={25 + 350 * scale(p.x, minX, maxX)} cy={190 - 165 * scale(p.y, minY, maxY)}
        fill={ink(i)} fillOpacity={inspect.active === i ? 1 : .68} stroke={ink(i)} r={Math.max(4, bubbleRadius(p.size, maxSize))}
        {...inspect.pointer(i)}><title>{p.label + " · " + marks[i].detail}</title></circle>)}
    </svg>
    <Legend marks={marks} inspect={inspect} />
  </div>;
}

export function SankeyChart({ nodes, links, format }: Format & { nodes: readonly FlowNode[]; links: readonly FlowLink[] }) {
  const inspect = useInspect();
  const t = useTranslate();
  const data = indexFlow(nodes, links);
  const flow = data && measureFlow(data);
  if (!links.length) return <Empty />;
  if (!flow || !data) return <ErrorState message={t("No valid flow. Check for missing nodes, cycles or unbalanced transfers.")} />;
  const marks = data.links.map(({ source, target, value }) => ({ label: data.nodes[source].name + " → " + data.nodes[target].name,
    color: ink(source), detail: formatValue(value, { format }) }));
  function link({ sourceX, sourceY, targetX, targetY, sourceControlX, targetControlX, linkWidth, index }: SankeyLinkProps) {
    return <path d={`M${sourceX},${sourceY} C${sourceControlX},${sourceY} ${targetControlX},${targetY} ${targetX},${targetY}`}
      fill="none" stroke={marks[index].color} strokeWidth={Math.max(1, linkWidth)}
      strokeOpacity={inspect.active === index ? .86 : .32} {...inspect.pointer(index)}>
      <title>{marks[index].label + " · " + marks[index].detail}</title>
    </path>;
  }
  function node({ x, y, width, height, index }: SankeyNodeProps) {
    const end = flow!.ends.includes(index);
    return <g><rect x={x} y={y} width={width} height={height} rx={3} fill={ink(index)} />
      <text x={end ? x - 4 : x + width + 4} y={y + height / 2} textAnchor={end ? "end" : "start"} dominantBaseline="central"
        className="pointer-events-none fill-text-primary text-caption-1-semibold" paintOrder="stroke"
        stroke="var(--color-background-primary-default)" strokeWidth={2}>{data!.nodes[index].name.slice(0, 14)}</text></g>;
  }
  return <div data-slot="sankey-chart" className="grid min-w-0 grid-cols-1 gap-3">
    <div className="h-56 min-w-0" aria-hidden dir="ltr">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <Sankey data={data} node={node} link={link} nodeWidth={10} nodePadding={Math.min(14, 96 / nodes.length)}
          iterations={12} sort={false} accessibilityLayer={false} />
      </ResponsiveContainer>
    </div>
    <Legend marks={marks} inspect={inspect} />
  </div>;
}

export function TreemapChart({ nodes, format }: Format & { nodes: readonly TreeNode[] }) {
  const inspect = useInspect();
  const tiles = treeTiles(nodes);
  const total = tiles.reduce((sum, tile) => sum + tile.value, 0);
  if (!total) return <Empty />;
  const marks = tiles.map(tile => ({ label: tile.path.join(" / "), color: ink(tile.group),
    detail: formatValue(tile.value, { format }) + " · " + formatShare(tile.value, total) }));
  return <div data-slot="treemap-chart" className="grid min-w-0 grid-cols-1 gap-3">
    <div dir="ltr" className="relative h-56 overflow-hidden rounded-xl" aria-hidden>
      {tiles.map((tile, i) => <div key={i} {...inspect.pointer(i)} title={marks[i].label + " · " + marks[i].detail}
        className="absolute grid place-items-center overflow-hidden rounded-lg border border-background-primary-default"
        style={{ width: tile.w + "%", height: tile.h + "%", left: tile.x + "%", top: tile.y + "%",
          background: marks[i].color, opacity: inspect.active == null || inspect.active === i ? 1 : .5 }}>
        {tile.w > 15 && tile.h > 16 && <bdi className="max-w-full truncate rounded-md bg-background-primary-default px-2 py-1 text-body-2-medium text-text-primary">
          {tile.path.at(-1)}
        </bdi>}
      </div>)}
    </div>
    <Legend marks={marks} inspect={inspect} />
  </div>;
}
