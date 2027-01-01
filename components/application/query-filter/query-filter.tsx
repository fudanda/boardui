"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RiArrowDownSLine, RiArrowUpSLine, RiCloseLine, RiSearchLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { SearchField } from "@/components/base/search-field/search-field";
import { Select, SelectItem } from "@/components/base/select/select";
import { ComboBox, ComboBoxItem } from "@/components/base/combobox/combobox";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export interface KeywordInputProps {
  label: string; value: string; onChange: (value: string) => void; onSubmit?: () => void;
  maxLength?: number;
}

export function KeywordInput({ label, value, onChange, onSubmit, maxLength }: KeywordInputProps) {
  const t = useTranslate();
  const composing = useRef(false);
  return <div className="min-w-0 flex-[2_1_14rem]" onCompositionStart={() => composing.current = true}
    onCompositionEnd={() => composing.current = false}>
    <SearchField placeholder={label} clearLabel={t("Clear")} shape="rounded" value={value} maxLength={maxLength}
      onChange={onChange} onSubmit={() => { if (!composing.current) onSubmit?.(); }} />
  </div>;
}

type Option = { id: string; label: string; disabled?: boolean };
type Options = { label: string; options: readonly Option[]; allLabel?: string };
type Single = { multiple?: false; value: string; onChange: (id: string) => void };

export type FilterSelectProps = Options & (Single | {
  multiple: true; value: string[]; onChange: (ids: string[]) => void;
});

export function FilterSelect(props: FilterSelectProps) {
  const t = useTranslate();
  const { label, options, allLabel = t("All") } = props;
  if (props.multiple) return <ComboBox aria-label={label} placeholder={allLabel}
    emptyMessage={t("No results")} removeTagLabel={text => t("Remove filter") + " " + text}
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

export interface QueryFilterProps<T extends object> {
  value: T; empty: T; onChange: (next: T) => void;
  children: (fields: Fields<T>) => ReactNode;
  advanced?: (fields: Fields<T>) => ReactNode;
  describe?: (value: T) => FilterChip<T>[];
  validate?: (draft: T) => boolean;
  instant?: boolean; delay?: number;
  draft?: T; onDraftChange?: (draft: T) => void;
}

/** Treat value as an immutable applied snapshot. The draft can also be owned by the host. */
export function QueryFilter<T extends object>({ value, empty, onChange, children, advanced, describe, instant, delay = 300,
  validate, draft: controlled, onDraftChange }: QueryFilterProps<T>) {
  const t = useTranslate();
  const [expanded, expand] = useState(false);
  const [editing, setEditing] = useState({ base: value, next: value });
  const [composing, compose] = useState(false);
  // Discard a previous draft when the applied snapshot changes. A host can
  // later restore the same shared empty object from outside the toolbar.
  if (editing.base !== value) setEditing({ base: value, next: value });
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
