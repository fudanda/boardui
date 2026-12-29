"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { CartesianGrid, ReferenceLine, ResponsiveContainer, Sankey, Scatter, ScatterChart, XAxis, YAxis,
  type SankeyLinkProps, type SankeyNodeProps, type ScatterShapeProps } from "recharts";
import { Choice } from "@/components/application/choice";
import { colors, money, Panel, percent, secondary, Segments } from "./panels";
import { bubbleRadius, cashFlow, measureFlow, portfolio, type Flow, type Investment } from "./analytics-model";
import { Dot, KeyRow, useInspect } from "./chart-parts";
import styles from "./advanced.module.css";

export function SankeyCard({ data = cashFlow }: { data?: Flow }) {
  const t = useTranslate();
  const inspect = useInspect();
  const flow = measureFlow(data);
  if (!flow) return <Panel title={t("Sankey chart")}><p role="status" className={secondary}>
    {t("No valid flow. Check for missing nodes, cycles or unbalanced transfers.")}</p></Panel>;
  const { nodes, links } = data;
  const { total, amounts, ends } = flow;
  const active = inspect.active;
  const edge = active === undefined ? undefined : links[active - nodes.length];
  const node = active === undefined ? undefined : nodes[active];
  const amount = edge?.value ?? (active === undefined ? total : amounts[active] ?? total);
  const name = edge ? nodes[edge.source].name + " → " + nodes[edge.target].name : node?.name ?? "Cash flow";
  const labels = [...nodes.map(n => n.name), ...links.map(l => nodes[l.source].name + " → " + nodes[l.target].name)];
  const color = (index: number) => colors[ends.includes(index) ? ends.indexOf(index) % colors.length : (index + 1) % colors.length];
  function link({ sourceX, sourceY, targetX, targetY, sourceControlX, targetControlX, linkWidth, index }: SankeyLinkProps) {
    const item = links[index];
    const hit = edge === item || item.source === active || item.target === active;
    const d = "M" + sourceX + "," + sourceY + " C" + sourceControlX + "," + sourceY + " " +
      targetControlX + "," + targetY + " " + targetX + "," + targetY;
    return <path d={d} fill="none" strokeWidth={linkWidth} stroke={color(ends.includes(item.target) ? item.target : item.source)}
      className={styles.mark} opacity={hit ? .8 : active === undefined ? .42 : .1} {...inspect.pointer(nodes.length + index)} />;
  }
  function bar({ x, y, width, height, index }: SankeyNodeProps) {
    const end = ends.includes(index);
    const source = !links.some(l => l.target === index);
    return <g {...inspect.pointer(index)} className={styles.mark}>
      <rect x={x} y={y} width={width} height={height} rx={3} fill={color(index)}
        stroke={active === index ? "var(--color-text-primary)" : "none"} />
      {(end || source) && <text x={end ? x - 5 : x + width + 5} y={y + height / 2}
        textAnchor={end ? "end" : "start"} dominantBaseline="central"
        className="fill-text-primary text-caption-1-semibold" paintOrder="stroke"
        stroke="var(--color-background-primary-default)" strokeWidth="2">{t(nodes[index].name)}{active === index && " · " + percent(amounts[index] / total)}</text>}
    </g>;
  }
  return <Panel title={t("Sankey chart")} value={money(amount)}
    description={name + " · " + percent(amount / total) + " of total flow"}
    tools={<Choice label={t("Inspect flow")} options={["All flows", ...labels]} value={active === undefined ? "All flows" : labels[active]}
      change={label => inspect.select(labels.indexOf(label))} />}>
    <div className={styles.plot} dir="ltr" aria-hidden>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <Sankey data={data} node={bar} link={link} nodeWidth={10} nodePadding={18}
          sort={false} iterations={12} accessibilityLayer={false} />
      </ResponsiveContainer>
    </div>
    <div className={styles.breakdown}>
      {ends.map(i => <KeyRow key={i} label={nodes[i].name} value={percent(amounts[i] / total)}
        index={i} color={color(i)} inspect={inspect} />)}
    </div>
  </Panel>;
}

const plots = ["Bubbles", "Dots"] as const;
const tick = { fill: "var(--color-text-secondary)" };
const pct = (value: number) => value + "%";
export function ScatterCard({ records = portfolio }: { records?: Investment[] }) {
  const t = useTranslate();
  const [mode, setMode] = useState<typeof plots[number]>("Bubbles");
  const inspect = useInspect();
  const rows = records.filter(r => Number.isFinite(r.risk) && Number.isFinite(r.change));
  const groups = Array.from(new Set(rows.map(row => row.group)));
  const max = Math.max(0, ...rows.map(r => r.amount ?? 0));
  const current = inspect.active === undefined ? null : rows[inspect.active];
  const names = rows.map(row => row.name);
  function shape({ cx, cy, index }: ScatterShapeProps) {
    const item = rows[index];
    const radius = mode === "Dots" ? 6 : bubbleRadius(item.amount, max);
    return <circle cx={cx} cy={cy} r={radius} className={inspect.active === index ? "motion-safe:animate-pulse" : styles.mark}
      fill={colors[groups.indexOf(item.group) % colors.length]} fillOpacity={.82}
      opacity={current && current.group !== item.group ? .18 : 1}
      stroke={current === item ? "var(--color-text-primary)" : "var(--color-background-primary-default)"}
      strokeWidth={current === item ? 2 : 1} {...inspect.pointer(index)} />;
  }
  const risk = Math.max(1, ...rows.map(row => row.risk));
  return <Panel title={t("Scatter chart")} value={current ? current.name : rows.length + " assets"}
    description={current ? "Risk " + pct(current.risk) + " · Return " + pct(current.change) + " · " +
      (current.amount == null ? "No amount" : money(current.amount)) : "Risk (x) vs return (y) · " + (mode === "Dots" ? "Equal markers" : "Area by holding")}
    tools={<Segments label={t("Scatter style")} items={plots} value={mode} onChange={setMode} />}>
    {!rows.length ? <p className={secondary}>{t("No measurements")}</p> : <>
      <div className={styles.plot} dir="ltr" aria-hidden>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ScatterChart margin={{ top: 8, left: 0, right: 12, bottom: 2 }} accessibilityLayer={false}>
            <CartesianGrid stroke="var(--color-separator-border)" strokeDasharray="3 4" />
            <XAxis type="number" dataKey="risk" domain={[Math.min(0, ...rows.map(row => row.risk)), risk]}
              padding={{ left: 22, right: 22 }} tickFormatter={pct} tick={tick} axisLine={false} tickLine={false} />
            <YAxis type="number" dataKey="change" width={39} padding={{ top: 22, bottom: 22 }}
              domain={["dataMin", "dataMax"]} tickFormatter={pct} tick={tick} axisLine={false} tickLine={false} />
            <ReferenceLine y={0} stroke="var(--color-chart-cursor)" />
            <Scatter data={rows} isAnimationActive={false} shape={shape} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <p className={secondary}>{t("Horizontal · Risk (%) Vertical · Return (%)")}</p>
      <div className={styles.legend}>
        {groups.map((group, i) => <Dot key={group} label={group} color={colors[i % colors.length]} />)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={secondary}>{t("Inspect a holding")}</span>
        <Choice label={t("Holding")} value={current?.name ?? "All assets"} options={["All assets", ...names]}
          change={name => inspect.select(names.indexOf(name))} />
      </div>
    </>}
  </Panel>;
}
