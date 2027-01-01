"use client";

import { cx } from "@/utils/cx";
import { useState, type ReactNode } from "react";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { StatGrid, type Metric } from "@/components/application/analytics/presentation";

export function DashboardMetrics({ items, loading, compact = true }: {
  items: Metric[]; loading?: boolean; compact?: boolean;
}) {
  const t = useTranslate();
  // Reserve a full row on phones for long labels, formatted totals and organization names.
  // The card itself wraps at any width, including when the translated text changes.
  const short = compact && items.every(item => item.visible === false ||
    (t(item.label).length <= 16 && String(item.value).length <= 10 && t(item.caption ?? "").length <= 20));
  return <StatGrid compact={compact} items={items} loading={loading} placeholders={4}
    className={cx("grid-cols-1 gap-[var(--fq-page-gap,1rem)] @sm:grid-cols-2",
      short ? "@min-[56rem]:grid-cols-4" : "@min-[58rem]:grid-cols-4",
      short && "@min-[22rem]:grid-cols-2 @max-sm:[[data-font-size=large]_&]:grid-cols-1")} />;
}

export function DashboardTrends({ children }: { children: ReactNode }) {
  return <div className="grid min-w-0 grid-cols-1 gap-[var(--fq-page-gap,1rem)] @min-[52rem]:grid-cols-2 [&>:only-child]:col-span-full">{children}</div>;
}

type ActivityRow = { label:string; hours:number[] };
export function DashboardActivity({ activity, title, toolbar, describe, peakLabel, emptyText }: {
  activity: ActivityRow[];
  title: string;
  toolbar?: ReactNode;
  describe: (day: string, hour: number, count: number) => string;
  peakLabel: (hour: string, count: number) => string;
  emptyText: string;
}) {
  const t = useTranslate();
  const [hover, setHover] = useState<{ activity: ActivityRow[]; text: string }>();
  const values = activity.flatMap(day => day.hours);
  const peak = Math.max(0, ...values);
  const total = values.reduce((sum, n) => sum + n, 0);
  const busiest = values.indexOf(peak);
  const peakHour = (activity[Math.floor(busiest / 24)]?.label ?? "") + " " + (busiest % 24) + ":00";
  return (
    <section data-slot="activity-card" aria-label={title} data-empty={!peak || undefined}
      className={cx("flex min-w-0 flex-col gap-3 rounded-[var(--fanoquench-ui-app-card,var(--radius-2xl))] bg-background-secondary-default p-4", !peak && "self-start")}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 wrap-anywhere">
          <h2 className="text-body-medium text-text-secondary">{title}</h2>
          <p className="text-title-1-medium text-text-primary tabular-nums">{total.toLocaleString("en-US")}</p>
        </div>
        {toolbar}
      </div>
      {!peak ? <p role="status" className="wrap-anywhere text-body-regular text-text-secondary">{emptyText}</p> :
      <figure className="flex min-h-36 flex-1 flex-col gap-1" onMouseLeave={() => setHover(undefined)}>
        {activity.map(day => (
          <div key={day.label} className={"grid flex-1 grid-cols-[2rem_repeat(24,minmax(0,1fr))] items-center gap-1 @max-sm:gap-0.5"}>
            <span className="text-caption-1-medium text-text-secondary">{t(day.label)}</span>
            {day.hours.map((count, hour) => {
              const text = describe(day.label, hour, count);
              return (
                <span key={hour} aria-hidden title={t(text)} onPointerEnter={() => setHover({ activity, text })}
                  className={cx("h-full rounded-sm", count ? "bg-chart-5-active" : "bg-chart-track")}
                  style={{ opacity: count ? 0.3 + 0.7 * count / peak : 0.6 }} />
              );
            })}
          </div>
        ))}
        <div className={"grid flex-1 grid-cols-[2rem_repeat(24,minmax(0,1fr))] items-center gap-1 @max-sm:gap-0.5"} aria-hidden>
          {[0, 6, 12, 18].map(hour => (
            <span key={hour} style={{ gridColumn: (hour + 2) + " / span 6" }} className="text-caption-1-medium text-text-secondary">
              {String(hour).padStart(2, "0")}:00
            </span>
          ))}
        </div>
        <figcaption className="mt-2 text-caption-1-medium text-text-secondary">
          {hover?.activity === activity ? hover.text : peakLabel(peakHour, peak)}
        </figcaption>
      </figure>}
    </section>
  );
}
