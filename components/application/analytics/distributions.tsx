"use client";

import { ResponsiveContainer, Sankey, type SankeyLinkProps, type SankeyNodeProps } from "recharts";
import { bubbleRadius, measureFlow } from "@/components/application/insights/analytics-model";
import { Empty, ErrorState } from "@/components/base/feedback/feedback";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { formatShare, formatValue, indexFlow, ink, numeric, treeTiles, type FlowLink, type FlowNode, type TreeNode } from "./model";
import { useInspect } from "./use-inspect";

import { Legend, type Format } from "./breakdown";
export { PieChart, HeatmapChart } from "./breakdown";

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
    <div className="h-56 min-w-0 overflow-clip" aria-hidden dir="ltr">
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
