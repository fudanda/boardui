"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RiArrowDownSLine, RiArrowUpSLine, RiCloseLine, RiSearchLine } from "@remixicon/react";
import { DateRangePicker, type DateRangePickerProps } from "@/components/base/date-picker/date-range-picker";
import { Button } from "@/components/base/buttons/button";
import { SearchField } from "@/components/base/search-field/search-field";
import { Select, SelectItem } from "@/components/base/select/select";
import { ComboBox, ComboBoxItem } from "@/components/base/combobox/combobox";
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

export function KeywordInput({ label, value, onChange, onSubmit }: {
  label: string; value: string; onChange: (value: string) => void; onSubmit?: () => void;
}) {
  const t = useTranslate();
  const composing = useRef(false);
  return <div className="min-w-0 flex-[2_1_14rem]" onCompositionStart={() => composing.current = true}
    onCompositionEnd={() => composing.current = false}>
    <SearchField placeholder={label} clearLabel={t("Clear")} shape="rounded" value={value}
      onChange={onChange} onSubmit={() => { if (!composing.current) onSubmit?.(); }} />
  </div>;
}

type Option = { id: string; label: string; disabled?: boolean };
type Options = { label: string; options: readonly Option[]; allLabel?: string };
type Single = { multiple?: false; value: string; onChange: (id: string) => void };

export function FilterSelect(props: Options & (Single | {
  multiple: true; value: string[]; onChange: (ids: string[]) => void;
})) {
  const t = useTranslate();
  const { label, options, allLabel = t("All") } = props;
  if (props.multiple) return <ComboBox aria-label={label} placeholder={allLabel}
    selectionMode="multiple" value={props.value} onChange={keys => props.onChange(keys.map(String))}>
    {options.map(o => <ComboBoxItem key={o.id} id={o.id} isDisabled={o.disabled} textValue={o.label}>{o.label}</ComboBoxItem>)}
  </ComboBox>;
  return <Select aria-label={label} selectedKey={props.value} className="min-w-0 max-w-full"
    onSelectionChange={key => props.onChange(String(key ?? ""))}>
    <SelectItem id="">{allLabel}</SelectItem>
    {options.map(o => <SelectItem key={o.id} id={o.id} isDisabled={o.disabled}>{o.label}</SelectItem>)}
  </Select>;
}

export function StatusSelect(props: Options & Single) {
  return <FilterSelect {...props} />;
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

export function SearchToolbar({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>;
}

export type FilterChip<T> = { id: string; label: string; clear: Partial<T>; advanced?: boolean };
type Fields<T> = { draft: T; update: (patch: Partial<T>) => void; submit: () => void };

export function ActiveFilters<T>({ items, remove }: { items: FilterChip<T>[]; remove: (chip: FilterChip<T>) => void }) {
  const t = useTranslate();
  return <div className="flex flex-wrap gap-1">
    {items.map(item => <Button key={item.id} size="xs" variant="secondary" trailingIcon={RiCloseLine}
      className="max-w-full [&_span]:truncate" aria-label={t("Remove filter") + " " + item.label}
      onClick={() => remove(item)}>{item.label}</Button>)}
  </div>;
}

/** Treat value as an immutable applied snapshot. The draft can also be owned by the host. */
export function QueryFilter<T extends object>({ value, empty, onChange, children, advanced, describe, instant, delay = 300,
  validate, draft: controlled, onDraftChange }: {
  value: T; empty: T; onChange: (next: T) => void;
  children: (fields: Fields<T>) => ReactNode;
  advanced?: (fields: Fields<T>) => ReactNode;
  describe?: (value: T) => FilterChip<T>[];
  validate?: (draft: T) => boolean;
  instant?: boolean; delay?: number;
  draft?: T; onDraftChange?: (draft: T) => void;
}) {
  const t = useTranslate();
  const [expanded, expand] = useState(false);
  const [editing, setEditing] = useState({ base: value, next: value });
  const [composing, compose] = useState(false);
  const draft = controlled ?? (editing.base === value ? editing.next : value);
  const valid = !validate || validate(draft);
  const chips = describe?.(value) ?? [];
  const count = chips.filter(item => item.advanced).length;
  const apply = useRef(onChange);
  useEffect(() => { apply.current = onChange; }, [onChange]);
  useEffect(() => {
    if (!instant || composing || !valid || draft === value) return;
    const timer = window.setTimeout(() => apply.current(draft), delay);
    return () => window.clearTimeout(timer);
  }, [instant, composing, valid, draft, value, delay]);

  function edit(next: T) {
    setEditing({ base: value, next });
    onDraftChange?.(next);
  }
  function replace(next: T) {
    edit(next);
    onChange(next);
  }
  const fields: Fields<T> = {
    draft, update: patch => edit({ ...draft, ...patch }),
    submit: () => { if (valid && !composing && !instant) onChange(draft); },
  };
  return <div role="search" className="@container grid min-w-0 gap-3"
    onCompositionStart={() => compose(true)} onCompositionEnd={() => compose(false)}>
    <SearchToolbar>
      {children(fields)}
      <div className="ms-auto flex flex-wrap items-center gap-1 @xl:gap-2">
        {advanced && <Button size="small" variant="ghost" aria-expanded={expanded} trailingIcon={expanded ? RiArrowUpSLine : RiArrowDownSLine}
          onClick={() => expand(!expanded)}>{t("Advanced filters")}{count ? " (" + count + ")" : ""}</Button>}
        {!instant && <Button size="small" className="@max-xl:[&_svg]:hidden" disabled={!valid} onClick={fields.submit} leadingIcon={RiSearchLine}>{t("Search")}</Button>}
        <Button size="small" variant="secondary" onClick={() => replace(empty)}>{t("Reset")}</Button>
      </div>
    </SearchToolbar>
    {advanced && expanded && <div className="grid min-w-0 gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">{advanced(fields)}</div>}
    {!!chips.length && <ActiveFilters items={chips} remove={item => replace({ ...value, ...item.clear })} />}
  </div>;
}
