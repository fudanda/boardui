"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { SearchField } from "@/components/base/search-field/search-field";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { changeSelection, type Option } from "./model";

export function SelectionSearch({ label, value, onChange }: { label: string; value: string; onChange: (text: string) => void }) {
  const t = useTranslate();
  return <SearchField value={value} onChange={onChange} size="small" shape="rounded"
    placeholder={t("Search") + " · " + label} clearLabel={t("Clear search")}
    onKeyDown={event => { if (event.key === "Enter") event.preventDefault(); }} />;
}

export function SelectionList({ label, query, children }: { label: string; query: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { progress, onScroll, reset } = useScrollFade();
  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
    reset();
  }, [query, reset]);
  return <div className="relative min-w-0">
    <div data-slot="selection-list" ref={ref} tabIndex={0} role="group" aria-label={label} onScroll={onScroll}
      className="max-h-72 min-w-0 overflow-y-auto overscroll-contain rounded-xl p-1 outline-none [scrollbar-width:thin] focus-visible:ring-2 focus-visible:ring-border-focus-ring">
      {children}
    </div>
    <ScrollFade progress={progress} />
  </div>;
}

export function SelectVisible({ rows, value, onChange, label, isReadOnly }: {
  rows: readonly Option[]; value: readonly string[]; onChange: (keys: string[]) => void; label: string; isReadOnly?: boolean;
}) {
  const t = useTranslate();
  const allowed = rows.filter(row => !row.disabled);
  const count = allowed.filter(row => value.includes(row.id)).length;
  return <Checkbox size="sm" isDisabled={!allowed.length} isReadOnly={isReadOnly}
    aria-label={t("Select visible") + " · " + label} isSelected={!!count && count === allowed.length}
    isIndeterminate={!!count && count < allowed.length} onChange={checked => onChange(changeSelection(value, allowed, checked))}>
    {t("Select visible")} · {count}/{allowed.length}
  </Checkbox>;
}

export function OptionRow({ row, value, onChange, isReadOnly, children }: {
  row: Option; value: readonly string[]; onChange: (keys: string[]) => void; isReadOnly?: boolean; children?: ReactNode;
}) {
  const t = useTranslate();
  return <Checkbox aria-label={row.label} isSelected={value.includes(row.id)} isDisabled={row.disabled} isReadOnly={isReadOnly}
    onChange={checked => onChange(changeSelection(value, [row], checked))}
    className="flex min-w-0 items-center rounded-lg p-2 hover:bg-background-secondary-hover">
    <span className="grid min-w-0 grid-cols-1 gap-0.5 wrap-anywhere">
      {children ?? <bdi>{row.label}</bdi>}
      {row.disabled && <span className="text-caption-1-regular text-text-secondary">{row.disabledReason || t("Unavailable")}</span>}
    </span>
  </Checkbox>;
}
