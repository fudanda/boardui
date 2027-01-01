"use client";

import type { ReactNode } from "react";
import { RiBarChartBoxLine } from "@remixicon/react";
import { Pressable } from "react-aria-components";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { Empty, ErrorState, LoadingState } from "@/components/base/feedback/feedback";
import { Select, SelectItem } from "@/components/base/select/select";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { formatValue, position, type Value } from "./model";

export function AnalyticsLayout({ children }: { children: ReactNode }) {
  return <div data-slot="analytics-layout" className="@container grid min-w-0 grid-cols-1 gap-4 px-1 py-2">{children}</div>;
}

export function ChartPair({ children }: { children: ReactNode }) {
  return <div data-slot="chart-pair" className="grid min-w-0 grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">{children}</div>;
}

export type Metric = Pick<Stat, "label" | "tone" | "trend" | "caption" | "series" | "seriesLabels" | "format"> & {
  id: string;
  value: string | number;
  icon?: Stat["icon"];
  delta?: string;
  deltaColor?: Stat["deltaColor"];
  visible?: boolean;
  onClick?: () => void;
};

export function StatCard({ metric, compact }: { metric: Metric; compact?: boolean }) {
  const t = useTranslate();
  if (metric.visible === false) return null;
  const stat: Stat = { ...metric, icon: metric.icon ?? RiBarChartBoxLine, value: String(metric.value), label: t(metric.label),
    delta: metric.delta ?? "—", deltaColor: metric.deltaColor ?? "neutral", caption: t(metric.caption ?? "Change") };
  const card = <StatCards stats={[stat]} columns={1} variant={metric.series?.length ? "sparkline" : "footer"}
    compact={compact} className={cx("h-full", !compact && "[&_[data-slot=stat-card]_p]:truncate")} />;
  if (!metric.onClick) return <div data-slot="metric" className="min-w-0">{card}</div>;
  // Preserve pointer movement on the embedded sparkline as well as keyboard activation.
  return <Pressable onPress={metric.onClick}>
    <div data-slot="metric" role="button" tabIndex={0} aria-label={stat.label + " · " + metric.value}
      className="min-w-0 cursor-pointer rounded-[var(--fanoquench-ui-app-card,var(--radius-2xl))] outline-none hover:ring-2 hover:ring-border-button-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring">
      {card}
    </div>
  </Pressable>;
}

export function StatGrid({ items, loading, placeholders = 3, compact, className }: {
  items: readonly Metric[]; loading?: boolean; placeholders?: number; compact?: boolean; className?: string;
}) {
  const t = useTranslate();
  const visible = items.filter(item => item.visible !== false);
  if (!visible.length && !loading) return null;
  return <div data-slot="stat-grid" aria-busy={!!loading} className={cx(
    "grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-3", className)}>
    {loading ? <><span role="status" className="sr-only">{t("Loading")}</span>
      {Array.from({ length: placeholders }, (_, i) => <Skeleton key={i} className={cx("w-full rounded-2xl", compact ? "h-30" : "h-36")} />)}</> :
      visible.map(metric => <StatCard compact={compact} key={metric.id} metric={metric} />)}
  </div>;
}

export interface ChartStateProps {
  loading?: boolean;
  empty?: boolean;
  error?: string;
  onRetry?: () => void;
  summary?: ReactNode;
  children?: ReactNode;
}

export function ChartState({ loading, error, empty, onRetry, summary, children }: ChartStateProps) {
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (empty) return <Empty />;
  return <>{children}{summary != null && <p data-slot="chart-summary" className="wrap-anywhere text-body-2-regular text-text-secondary">{summary}</p>}</>;
}

export interface ChartPanelProps extends ChartStateProps {
  title: string;
  unit?: string;
  toolbar?: ReactNode;
  range?: { value: string; options: readonly { id: string; label: string }[]; onChange: (key: string) => void };
}

export function ChartPanel({ title, unit, toolbar, range, ...state }: ChartPanelProps) {
  const t = useTranslate();
  return <section aria-label={title} data-slot="chart-panel"
    className="grid min-w-0 grid-cols-1 content-start gap-4 rounded-[var(--fanoquench-ui-panel-radius,var(--radius-3xl))] border border-border-button-default bg-background-primary-default p-3 sm:p-4">
    <header className="flex min-w-0 flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 flex-wrap items-baseline gap-2">
        <h2 className="wrap-anywhere text-headline-medium text-text-primary">{title}</h2>
        {unit && <span className="wrap-anywhere text-body-2-regular text-text-secondary">{unit}</span>}
      </div>
      {(toolbar || range) && <div className="flex min-w-0 flex-wrap items-center gap-2">
        {range && <Select size="sm" aria-label={t("Time range")} selectedKey={range.value}
          onSelectionChange={key => { if (key != null) range.onChange(String(key)); }}>
          {range.options.map(item => <SelectItem id={item.id} key={item.id}>{item.label}</SelectItem>)}
        </Select>}
        {toolbar}
      </div>}
    </header>
    <ChartState {...state} />
  </section>;
}

export function DataBar({ value, min = 0, max = 100, format }: {
  value: Value; min?: number; max?: number; format?: (n: number) => string;
}) {
  const portion = position(value, min, max);
  return <div data-slot="data-bar" className="flex min-w-0 items-center gap-2">
    <div aria-hidden className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-background-tertiary-default">
      {portion != null && <div className="h-full rounded-full bg-chart-1" style={{ width: portion * 100 + "%" }} />}
    </div>
    <bdi className="min-w-0 wrap-anywhere text-body-2-medium text-text-primary tabular-nums">{formatValue(value, { format })}</bdi>
  </div>;
}
