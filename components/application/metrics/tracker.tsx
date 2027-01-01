"use client";

import { useState } from "react";
import { Radio } from "react-aria-components";
import { RadioGroup } from "@/components/base/radio/radio";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";

const states = {
  healthy: ["Operational", "bg-chart-1-active"],
  degraded: ["Degraded", "bg-chart-5-active"],
  down: ["Service outage", "bg-text-error-primary"],
  unknown: ["No data", "bg-background-tertiary-default"],
} as const;

export type TrackerPoint = { id: string; label: string; status: keyof typeof states; detail?: string };
export interface TrackerProps {
  label: string;
  points: readonly TrackerPoint[];
  value?: string;
  onChange?: (id: string) => void;
}

export function Tracker({ label, points, value, onChange }: TrackerProps) {
  const t = useTranslate();
  const [selected, set] = useState<string>();
  const [hover, inspect] = useState<string>();
  const current = points.find(point => point.id === (value ?? selected)) ?? points.at(-1);
  const active = points.find(point => point.id === hover) ?? current;
  if (!active || !current) return <p className="text-body-regular text-text-secondary">{label} · {t("No data")}</p>;
  return <section data-slot="tracker" className="@container grid min-w-0 grid-cols-1 gap-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-body-medium text-text-primary">{label}</h3>
      <div className="flex flex-wrap gap-3">
        {Object.entries(states).map(([status, [name, color]]) => {
          const count = points.filter(point => point.status === status).length;
          return count > 0 && <span key={name} className="flex items-center gap-1.5 text-caption-1-medium text-text-secondary">
            <span aria-hidden className={cx("size-2 rounded-full", color)} />{t(name)} {count}
          </span>;
        })}
      </div>
    </div>
    <RadioGroup aria-label={label} value={current.id} orientation="horizontal" onChange={id => {
      inspect(undefined); set(id); onChange?.(id);
    }} className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,1.125rem),1fr))] gap-1 @2xl:grid-cols-[repeat(auto-fit,minmax(min(100%,0.875rem),1fr))]">
      {points.map(point => <Radio key={point.id} value={point.id}
        aria-label={point.label + " · " + t(states[point.status][0])}
        onHoverStart={() => inspect(point.id)} onHoverEnd={() => inspect(undefined)}
        className={cx("h-10 min-w-0 cursor-pointer rounded-md outline-none transition-opacity data-[hovered]:opacity-75 data-[selected]:ring-2 data-[selected]:ring-text-secondary data-[focus-visible]:ring-2 data-[focus-visible]:ring-border-focus-ring",
          states[point.status][1])} />)}
    </RadioGroup>
    <output className="flex flex-wrap items-center gap-2 text-body-2-regular text-text-secondary">
      <bdi className="text-body-medium text-text-primary">{active.label}</bdi>
      {t(states[active.status][0])}{active.detail && <bdi className="min-w-0 wrap-anywhere">{active.detail}</bdi>}
    </output>
  </section>;
}
