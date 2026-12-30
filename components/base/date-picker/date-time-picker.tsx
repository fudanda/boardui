"use client";

import { useState } from "react";
import { parseAbsolute, Time, toCalendarDate, toCalendarDateTime, toTime, toZoned, type CalendarDate } from "@internationalized/date";
import { Button } from "@/components/base/buttons/button";
import { TimeField } from "@/components/base/time-field/time-field";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { DatePicker } from "./date-picker";

export interface DateTimePickerProps {
  label: string;
  /** UTC ISO timestamp or null. Input and display use the specified IANA zone. */
  value: string | null;
  onChange: (next: string | null) => void;
  timeZone: string;
  hourCycle?: 12 | 24;
  isDisabled?: boolean;
}

export function DateTimePicker({ label, value, onChange, timeZone, hourCycle = 24, isDisabled }: DateTimePickerProps) {
  const t = useTranslate();
  const [error, report] = useState(false);
  const current = value ? parseAbsolute(value, timeZone) : null;
  const day = current && toCalendarDate(current);
  const time = current && toTime(current);
  function update(date: CalendarDate | null, clock: Time | null) {
    report(false);
    if (!date) return onChange(null);
    const local = toCalendarDateTime(date, clock ?? new Time(9));
    let next;
    try {
      next = toZoned(local, timeZone, "reject");
    } catch {
      report(true);
      return;
    }
    onChange(next.toAbsoluteString());
  }
  return <div role="group" aria-label={label} data-slot="date-time-picker" className="grid min-w-0 gap-2">
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-body-medium text-text-primary">{label}</span>
      <bdi dir="ltr" className="text-body-2-regular text-text-secondary">{timeZone}</bdi>
    </div>
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <DatePicker aria-label={label} value={day} isDisabled={isDisabled} onChange={date => update(date, time)} />
      <TimeField aria-label={t("Time")} value={time} hourCycle={hourCycle} granularity="minute"
        isDisabled={!day || isDisabled} className="w-auto min-w-0" isInvalid={error}
        onChange={next => update(day, next)} />
      {value && <Button size="small" variant="ghost" disabled={isDisabled} onClick={() => update(null, null)}>{t("Clear")}</Button>}
    </div>
    {error && <span role="alert" className="text-body-2-regular text-text-error-primary">{t("This local time is missing or ambiguous. Choose another time.")}</span>}
  </div>;
}
