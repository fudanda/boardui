"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cronPreview } from "./cron";

export interface CronEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  after?: Date;
  isDisabled?: boolean;
}

const presets = [
  ["Every 15 minutes", "*/15 * * * *"],
  ["Hourly", "0 * * * *"],
  ["Daily at midnight", "0 0 * * *"],
  ["Weekdays at 09:00", "0 9 * * 1-5"],
] as const;

export function CronEditor({ label, value, onChange, after, isDisabled }: CronEditorProps) {
  const t = useTranslate();
  const hint = useId();
  const [clock, setClock] = useState<Date>();
  useEffect(() => {
    if (after) return;
    setClock(new Date());
    const timer = setInterval(() => setClock(new Date()), 60000);
    return () => clearInterval(timer);
  }, [after]);
  const anchor = after ?? clock;
  const next = useMemo(() => anchor && cronPreview(value, anchor), [value, anchor]);
  const error = next === null ? t("Use five numeric cron fields with valid ranges.") :
    next?.length === 0 ? t("This schedule has no matching date.") : null;
  return <section data-slot="cron-editor" aria-label={label} className="grid min-w-0 grid-cols-1 gap-4">
    <div dir="ltr">
      <Input label={label} fieldClassName="font-mono" value={value} onChange={onChange} isDisabled={isDisabled}
        aria-describedby={hint} isInvalid={!!error} errorMessage={error} />
    </div>
    <p id={hint} className="text-body-2-regular text-text-secondary">{t("Minute · Hour · Day · Month · Weekday (0–7, Sunday is 0 or 7)")}</p>
    <div className="flex flex-wrap gap-2">{presets.map(([name, pattern]) =>
      <Button key={pattern} size="small" variant={pattern === value ? "primary" : "secondary"}
        aria-pressed={pattern === value} disabled={isDisabled} onClick={() => onChange(pattern)}>{t(name)}</Button>)}</div>
    {!error && <div aria-live="polite" className="grid gap-3 rounded-2xl bg-background-secondary-default p-4">
      <div className="flex items-center gap-2 text-body-medium text-text-primary"><RiTimeLine className="size-4" aria-hidden />{t("Next runs in UTC")}</div>
      {next?.length ? <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2">
        {next.map(time => <li key={time.getTime()}><time dateTime={time.toISOString()} dir="ltr"
          className="text-body-2-regular text-text-secondary tabular-nums">{time.toISOString().slice(0, 16).replace("T", " ")}</time></li>)}
      </ol> : <span className="text-body-2-regular text-text-secondary">…</span>}
    </div>}
  </section>;
}
