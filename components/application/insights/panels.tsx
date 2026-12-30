"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { useCountUp } from "@/hooks/use-count-up";
import { useDirection } from "@/components/foundations/direction/direction";
import { cx } from "@/utils/cx";
import { intensity, ratio, type Amount, type Series } from "./model";
import styles from "./insights.module.css";

export const count = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
export const money = (n: number) => "$" + count(n);
export const percent = (n: number | null) => n === null ? "—" : count(n * 100) + "%";
import { colors } from "@/components/application/analytics/model";
export { colors };
export const secondary = "text-body-2-regular text-text-secondary";
export const heading = "text-headline-medium text-text-primary";

export function Segments<T extends string>({ label, items, value, onChange }: {
  label: string; items: readonly T[]; value: T; onChange: (key: T) => void;
}) {
  const t = useTranslate();
  return (
    <SegmentedControl aria-label={t(label)} selectedKeys={[value]} className={styles.segments}
      onSelectionChange={keys => {
        const key = items.find(item => keys.has(item));
        if (key) onChange(key);
      }}>
      {items.map(item => <SegmentedControlItem key={item} id={item}>{t(item)}</SegmentedControlItem>)}
    </SegmentedControl>
  );
}

export function Panel({ title, value, description, tools, children }: {
  title: string; value?: ReactNode; description?: string; tools?: ReactNode; children: ReactNode;
}) {
  const t = useTranslate();
  return (
    <section data-slot="insight-card" aria-label={t(title)} className={styles.panel}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className={heading}>{t(title)}</h2>
          {value != null && <div className="text-title-1-medium text-text-primary tabular-nums">{typeof value === "string" ? t(value) : value}</div>}
          {description && <p className={secondary}>{t(description)}</p>}
        </div>
        {tools}
      </div>
      {children}
    </section>
  );
}

export function NumberValue({ value, format = count }: { value: number; format?: (n: number) => string }) {
  const shown = useCountUp(value);
  return <span data-value={value}>{format(Math.round(shown))}</span>;
}

export function Spend({ half, rows, title = "Spend by channel", summary = "All matching campaigns" }: { half?: boolean; rows: Amount[]; title?: string; summary?: string }) {
  const t = useTranslate();
  const [label, setLabel] = useState("");
  const current = rows.find(row => row.label === label);
  const total = rows.reduce((s, r) => s + r.value, 0);
  let offset = 0;
  return (
    <Panel title={t(title)} value={<NumberValue value={current?.value ?? total} format={money} />}
      description={current ? current.label : summary}>
      <div className={styles.donut}>
        <div className="relative mx-auto w-full max-w-48">
          <svg viewBox={half ? "0 0 120 60" : "0 0 120 120"} className="w-full" aria-hidden>
            <circle cx="60" cy="60" r="48" stroke="var(--color-chart-track)" strokeWidth="16" fill="none" />
            {rows.map(({ label: key, value }, i) => {
              const size = (half ? 50 : 100) * (ratio(value, total) ?? 0);
              const start = offset;
              offset += size;
              return size > 0 && <circle key={key} cx="60" cy="60" r="48" pathLength="100" fill="none" transform={half ? "rotate(180 60 60)" : "rotate(-90 60 60)"}
                stroke={colors[i] ?? "var(--color-text-secondary)"} strokeWidth={label === key ? 20 : 16}
                strokeDasharray={Math.max(0.1, size - 0.5) + " 100"} strokeDashoffset={-start}
                onPointerEnter={() => setLabel(key)} onPointerLeave={() => setLabel("")} />;
            })}
          </svg>
          <span className="pointer-events-none absolute inset-0 grid place-items-center text-title-3-semibold">
            {percent(ratio(current?.value ?? total, total))}
          </span>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          {rows.map((row, i) => (
            <Button key={row.label} variant="ghost" size="small" className={styles.stage}
              onFocus={() => setLabel(row.label)} onBlur={() => setLabel("")} onMouseEnter={() => setLabel(row.label)}
              onMouseLeave={() => setLabel("")} onClick={() => setLabel(row.label)}>
              <span className="flex flex-wrap items-center gap-2">
                <span className="size-2 rounded-full" style={{ background: colors[i] ?? "var(--color-text-secondary)" }} />
                {t(row.label)}<span className="ms-auto">{money(row.value)}</span>
              </span>
            </Button>
          ))}
        </div>
      </div>
    </Panel>
  );
}

export function BarList({ groups, title = "Sessions" }: { title?: string; groups: Record<string, Amount[]> }) {
  const t = useTranslate();
  const names = Object.keys(groups);
  const [group, setGroup] = useState(names[0]);
  const [expanded, setExpanded] = useState(false);
  const rows = groups[group] ?? [];
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return (
    <Panel title={t(title)} value={<NumberValue value={total} />}
      tools={<Segments label={t("Rank by")} items={names} value={group} onChange={g => { setGroup(g); setExpanded(false); }} />}>
      {rows.slice(0, expanded ? rows.length : 5).map(({ label, value }, i) => (
        <div key={label} style={{ opacity: !expanded && i === 4 && rows.length > 5 ? .7 : 1 }} className="relative flex items-center justify-between gap-2 px-2 py-1.5 text-body-medium">
          <span aria-hidden className="absolute inset-y-0 start-0 rounded-md bg-chart-1 opacity-20"
            style={{ width: (ratio(value, total) ?? 0) * 100 + "%" }} />
          <span className="relative truncate" title={t(label)}>{t(label)}</span>
          <span className="relative shrink-0 tabular-nums">{count(value)} · {percent(ratio(value, total))}</span>
        </div>
      ))}
      {!rows.length && <p className={secondary}>{t("No records")}</p>}
      {rows.length > 5 && <Button variant="secondary" size="small" aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}>{expanded ? t("Show less") : t("Show all") + " (" + rows.length + ")"}</Button>}
    </Panel>
  );
}

export function StageBars({ stages, funnel = false, title, unit = "visits" }: { title?: string; unit?: string; stages: Amount[]; funnel?: boolean }) {
  const t = useTranslate();
  const [active, setActive] = useState(-1);
  const current = stages[active] ?? stages[0];
  const base = stages[0]?.value ?? 0;
  const share = (n: number) => ratio(n, base);
  return (
    <Panel title={title ?? (funnel ? "Acquisition funnel" : "Conversion stages")}
      value={current ? <NumberValue value={current.value} /> : "—"}
      description={current && current.label + " · " + percent(share(current.value)) + " of " + unit}>
      {funnel && stages.length > 0 && <svg className="h-32 w-full" viewBox={"0 0 " + stages.length * 100 + " 100"} preserveAspectRatio="none" aria-hidden>
        {stages.map((stage, i) => {
          const height = (v: number) => Math.min(50, 50 * (share(v) ?? 0));
          const left = height(stage.value);
          const right = height(stages[i + 1]?.value ?? stage.value);
          return <polygon key={stage.label} transform={"translate(" + i * 100 + " 0)"}
            points={"0," + (50-left) + " 99," + (50-right) + " 99," + (50+right) + " 0," + (50+left)}
            fill={colors[i % colors.length]} opacity={active === -1 || active === i ? 1 : .45}
            onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(-1)} />;
        })}
      </svg>}
      <div className={cx("grid gap-1.5", funnel && styles.steps)}>
        {stages.map((stage, i) => (
          <Button key={stage.label} variant="ghost" className={styles.stage}
            style={{ opacity: active < 0 || active === i ? 1 : .56 }}
            onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(-1)}
            onFocus={() => setActive(i)} onBlur={() => setActive(-1)} onClick={() => setActive(i)}>
            <span className="flex w-full flex-wrap items-center justify-between gap-x-2">
              {t(stage.label)}<span>{count(stage.value)} <span className="rounded-full bg-background-inner-default px-2 py-1 text-caption-1-medium">{percent(share(stage.value))}</span></span>
            </span>
            {!funnel && <span className="block h-2 overflow-hidden rounded-full bg-chart-track">
              <span className={styles.grow} style={{ width: Math.min(100, 100 * (share(stage.value) ?? 0)) + "%", background: colors[i % colors.length] }} />
            </span>}
          </Button>
        ))}
      </div>
    </Panel>
  );
}

export function Heatmap({ rows, columns, title = "Activity by day", unit = "events" }: { title?: string; unit?: string; rows: Series[]; columns: string[] }) {
  const t = useTranslate();
  const [active, setActive] = useState<[number, number]>();
  const [tabStop, setTabStop] = useState(0);
  const forward = useDirection() === "rtl" ? -1 : 1;
  const max = Math.max(0, ...rows.flatMap(row => row.values.map(n => n ?? 0)));
  const [y, x] = active ?? [-1, -1];
  const current = rows[y]?.values[x];
  return (
    <Panel title={t(title)} value={active ? current == null ? "Missing" : count(current) : count(max)}
      description={rows[y] && columns[x] ? rows[y].label + " · " + columns[x] + " UTC" : "Peak " + unit + " · UTC"}>
      <div className={styles.matrix} style={{ gridTemplateColumns: "auto repeat(" + columns.length + ", minmax(0, 1fr))" }}>
        <span />
        {columns.map((column, i) => <span key={column} className={i === x ? "text-text-primary" : undefined}>{t(column)}</span>)}
        {rows.map((row, j) => (
          <div key={row.label} className="contents">
            <span className={j === y ? "text-text-primary" : undefined}>{t(row.label)}</span>
            {columns.map((column, i) => {
              const v = row.values[i] ?? null;
              const level = intensity(v, max);
              return (
                <Button key={column} aria-label={t(row.label) + " " + column + " UTC · " + (v ?? t("Missing"))} variant="ghost"
                  className={cx(styles.tile, i === x && j === y && "ring-2 ring-border-focus-ring")}
                  tabIndex={j * columns.length + i === tabStop ? 0 : -1}
                  onFocus={() => { setTabStop(j * columns.length + i); setActive([j, i]); }}
                  onBlur={() => setActive(undefined)}
                  onKeyDown={event => {
                    let row = j, col = i;
                    switch (event.key) {
                      case "ArrowLeft": col -= forward; break;
                      case "ArrowRight": col += forward; break;
                      case "ArrowUp": row--; break;
                      case "ArrowDown": row++; break;
                      case "Home": col = 0; break;
                      case "End": col = columns.length - 1; break;
                      default: return;
                    }
                    event.preventDefault();
                    if (rows[row] && columns[col] !== undefined) {
                      event.currentTarget.closest("section")?.querySelectorAll("button")[row * columns.length + col]?.focus();
                    }
                  }}
                  onMouseEnter={() => setActive([j, i])} onMouseLeave={() => setActive(undefined)} onClick={() => setActive([j, i])}>
                  {level === null ? "–" : <span className="absolute inset-0 bg-accent-500" style={{ opacity: level }} />}
                </Button>
              );
            })}
          </div>
        ))}
      </div>
      <p className={secondary}>{t("Stronger colors show more")} {t(unit)}{t(". A dash marks missing data. Use arrow keys to explore.")}</p>
    </Panel>
  );
}
