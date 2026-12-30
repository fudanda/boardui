"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Choice } from "@/components/application/choice";
import { cx } from "@/utils/cx";
import { colors, count, money, Panel, percent, secondary } from "./panels";
import { ratio } from "./model";
import { fraction, goals, skills, type Axis, type Goal } from "./analytics-model";
import { Arc, Dot, KeyRow, useInspect } from "./chart-parts";
import styles from "./advanced.module.css";

const modes = ["Filled", "Outline", "Dotted", "Score"];
const series = ["current", "previous"] as const;

export function RadarCard({ axes = skills, title = "Radar chart" }: { axes?: Axis[]; title?: string }) {
  const t = useTranslate();
  const [mode, setMode] = useState(modes[0]);
  const inspect = useInspect();
  const selected = inspect.active === undefined ? null : axes[inspect.active];
  if (axes.length < 3 || axes.some(a => series.some(key => fraction(a[key], a.max) === null))) {
    return <Panel title={t(title)}><p className={secondary}>{t("Provide three or more axes with positive scales.")}</p></Panel>;
  }
  const score = (key: typeof series[number]) => axes.reduce((n, a) => n + fraction(a[key], a.max)!, 0) / axes.length;
  function point(i: number, distance: number) {
    const angle = Math.PI * 2 * i / axes.length;
    // Keep SSR and browser geometry identical despite engine-specific trig rounding.
    return [100 + Math.sin(angle) * distance, 100 - Math.cos(angle) * distance].map(n => Math.round(n * 1000) / 1000);
  }
  function polygon(scale: (axis: Axis) => number) {
    return axes.map((axis, i) => point(i, 84 * scale(axis)).join(",")).join(" ");
  }
  const current = selected ? fraction(selected.current, selected.max)! : score("current");
  const previous = selected ? fraction(selected.previous, selected.max)! : score("previous");
  return <Panel title={t(title)} value={percent(current)}
    description={selected ? selected.label + " · " + count(selected.current) + " of " + count(selected.max) : t("Team performance · Average score")}
    tools={<Choice label={t("Radar style")} options={modes} value={mode} change={setMode} />}>
    <div className={styles.radar} dir="ltr">
      <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
        {[1, .75, .5, .25].map(scale => <polygon key={scale} points={polygon(() => scale)} fill="none" stroke="var(--color-chart-cursor)" />)}
        {axes.map((axis, i) => {
          const [x, y] = point(i, 84);
          return <line key={axis.label} x1="100" y1="100" x2={x} y2={y}
            stroke={i === inspect.active ? "var(--color-text-primary)" : "var(--color-chart-cursor)"} />;
        })}
        {series.map((key, s) => <g key={key}>
          <polygon points={polygon(axis => fraction(axis[key], axis.max)!)} stroke={colors[s * 2]}
            strokeWidth="2" strokeDasharray={mode === "Dotted" ? "3 3" : undefined}
            fill={colors[s * 2]} fillOpacity={mode === "Filled" || mode === "Score" ? .22 : 0} />
          {axes.map((axis, i) => {
            const [x, y] = point(i, 84 * fraction(axis[key], axis.max)!);
            return <circle className={inspect.active === i ? "motion-safe:animate-pulse" : undefined} key={axis.label} cx={x} cy={y} r={inspect.active === i ? 5 : 2.8} fill={colors[s * 2]}
              stroke="var(--color-background-primary-default)" {...inspect.pointer(i)} />;
          })}
        </g>)}
        {axes.map((axis, i) => {
          const [x, y] = point(i, 86);
          return <line key={axis.label} x1="100" y1="100" x2={x} y2={y} stroke="transparent" strokeWidth="18" {...inspect.pointer(i)} />;
        })}
      </svg>
      {mode === "Score" && <span className={styles.center}><span className="rounded-full bg-background-primary-default px-2 py-1 text-headline-medium">{count(current * 100)}</span></span>}
      {axes.map(({ label, current, previous, max }, i) => {
        const [x, y] = point(i, 101);
        const left = Math.min(101, Math.max(-1, 50 + (x - 100) * .6));
        return <Button key={label} variant="ghost" size="xs" className={styles.axis}
          data-active={inspect.active === i || undefined} aria-label={t(label) + " · " + t("Current") + " " + count(current) + " / " + max + " · " + t("Previous") + " " + count(previous) + " / " + max}
          style={{ left: left + "%", top: y / 2 + "%" }} {...inspect.control(i)}>{t(label)}</Button>;
      })}
    </div>
    <div className={styles.legend}>
      <Dot color={colors[0]} label={"Current " + percent(current)} />
      <Dot color={colors[2]} label={"Previous " + percent(previous)} />
    </div>
  </Panel>;
}

const layouts = ["Rings", "Labels", "Grid", "Single", "Half rings", "Gauge", "Thin", "Solid", "Stacked half"];

export function RadialCard({ items = goals, title = "Radial chart" }: { items?: Goal[]; title?: string }) {
  const t = useTranslate();
  const [layout, setLayout] = useState(layouts[0]);
  const inspect = useInspect();
  const selected = inspect.active === undefined ? undefined : items[inspect.active];
  const total = items.reduce((sum, row) => sum + row.value, 0);
  const category = title === "Expenses by category";
  const target = category ? total : items.reduce((sum, row) => sum + row.target, 0);
  const current = selected ?? { label: category ? "All categories" : "All teams", value: total, target };
  const stacked = layout === "Stacked half";
  const half = stacked || layout === "Half rings" || layout === "Gauge";
  const single = layout === "Thin" || layout === "Solid" || layout === "Single" || layout === "Gauge";
  const tracks = single ? [current] : items;
  const gap = Math.min(16, 56 / Math.max(1, tracks.length));
  const portion = ratio(current.value, current.target);
  return <Panel title={t(title)} value={money(current.value)}
    description={current.label + (category ? " · Total " : " · Budget ") + money(current.target)}
    tools={<Choice label={t("Radial layout")} options={layouts} value={layout} change={setLayout} />}>
    <div className={styles.split}>
      <div className={cx(styles.dial, half && styles.half)}>
        <svg viewBox={half ? "0 0 200 112" : "0 0 200 200"} className="w-full" aria-hidden>
          {tracks.map((item, i) => {
            const index = single ? inspect.active ?? 0 : i;
            const r = stacked ? 82 : layout === "Solid" ? 64 : 87 - gap * i;
            const offset = items.slice(0,i).reduce((sum,row) => sum + row.value,0) / (total || 1);
            return <g key={item.label}>
              <Arc r={r} width={stacked ? 22 : layout === "Thin" ? 7 : layout === "Solid" ? 62 : single ? 20 : gap * .75}
                portion={stacked ? 1 : fraction(item.value, item.target)}
                start={stacked ? 180 + offset*180 : half ? 180 : -90}
                sweep={stacked ? Math.max(.01,180*item.value/(total || 1) - 2) : half ? 180 : 360} color={colors[index % colors.length]}
                events={single ? undefined : inspect.pointer(index)} dim={!!selected && item !== selected} />
              {layout === "Labels" && <text x="100" y={100 - r} dominantBaseline="central" textAnchor="middle"
                className="fill-text-primary text-caption-1-medium" paintOrder="stroke"
                stroke="var(--color-background-primary-default)" strokeWidth="3" {...inspect.pointer(i)}>{percent(ratio(item.value, item.target))}</text>}
            </g>;
          })}
          {layout === "Grid" && Array.from({ length: 12 }, (_, i) => <line key={i}
            x1="100" x2="100" y1="5" y2="64" transform={"rotate(" + (30 * i) + " 100 100)"}
            stroke="var(--color-background-primary-default)" strokeWidth="2" pointerEvents="none" />)}
        </svg>
        <span className={styles.center}><span className="text-title-3-semibold tabular-nums">{percent(portion)}</span></span>
      </div>
      <div className={styles.keys}>
        {items.map((row, i) => <KeyRow key={row.label} inspect={inspect} index={i} color={colors[i % colors.length]}
          label={t(row.label)} value={percent(ratio(row.value, row.target))} />)}
      </div>
    </div>
    <p className={secondary}>{stacked || category ? t("Share of total spending by category.") : t("Each ring shows spend against budget. The total uses the combined budget.")}</p>
  </Panel>;
}
