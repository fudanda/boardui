"use client";

import { RiCloseLine } from "@remixicon/react";
import { DateRangePicker, type DateRangePickerProps } from "@/components/base/date-picker/date-range-picker";
import { Button } from "@/components/base/buttons/button";
import { NumberField } from "@/components/base/number-field/number-field";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export { type DateRangeValue } from "@/components/base/date-picker/date-range-picker";

type DateFilterProps = Omit<DateRangePickerProps, "defaultValue"> & Required<Pick<DateRangePickerProps, "value" | "onChange">>;

export function DateRangeFilter({ value, onChange, ...props }: DateFilterProps) {
  const t = useTranslate();
  return <div className="flex min-w-0 items-center gap-1">
    <DateRangePicker {...props} value={value} onChange={onChange} />
    {value && <Button size="xs" variant="ghost" iconOnly leadingIcon={RiCloseLine}
      disabled={props.isDisabled} aria-label={t("Clear date range")} onClick={() => onChange(null)} />}
  </div>;
}

export type NumberRange = { min?: number; max?: number };

export function invalidRange({ min, max }: NumberRange) {
  return min != null && max != null && min > max;
}

export function NumberRangeFilter({ label, value, onChange }: {
  label: string; value: NumberRange; onChange: (value: NumberRange) => void;
}) {
  const t = useTranslate();
  const invalid = invalidRange(value);
  return <div role="group" aria-label={label} className="grid min-w-0 grid-cols-2 gap-2">
    {(["min", "max"] as const).map(key => {
      const hint = t(key === "min" ? "Minimum" : "Maximum");
      return <NumberField key={key} aria-label={label + " " + hint} placeholder={hint} hideSteppers isInvalid={invalid}
        value={value[key] ?? NaN} onChange={n => onChange({ ...value, [key]: Number.isFinite(n) ? n : undefined })} />;
    })}
    {invalid && <span role="alert" className="col-span-full text-caption-1-medium text-text-error-primary">{t("Minimum exceeds maximum")}</span>}
  </div>;
}
