"use client";

import { useState } from "react";
import { RiQuestionLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Picker, type PickerProps } from "@/components/base/tree-select/picker";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";

export type IconOption = {
  id: string;
  label: string;
  category: string;
  icon: typeof RiQuestionLine;
  keywords?: string;
};

export interface IconPickerProps extends PickerProps {
  options: readonly IconOption[];
  value: string | null;
  onChange: (id: string | null) => void;
}

export function IconPicker({ options, value, onChange, ...props }: IconPickerProps) {
  const t = useTranslate();
  const [group, change] = useState<string | null>(null);
  const groups = [...new Set(options.map(item => item.category))];
  const active = group && groups.includes(group) ? group : null;
  const selected = options.find(item => item.id === value);
  const Icon = selected?.icon ?? RiQuestionLine;
  return <Picker {...props} display={value == null ? undefined : <>
    <Icon aria-hidden className="size-4 shrink-0" />
    <bdi className="truncate">{selected?.label ?? t("Unknown icon") + " · " + value}</bdi>
  </>} clear={value == null ? undefined : () => onChange(null)}
    toolbar={<div className="flex shrink-0 flex-wrap gap-1">
      {[null, ...groups].map(name => <Button key={name ?? ""} size="small" variant={name === active ? "primary" : "ghost"}
        aria-pressed={name === active} onClick={() => change(name)}>{name ?? t("All")}</Button>)}
    </div>}>
    {({ query, close }) => {
      const term = query.trim().toLowerCase();
      const visible = options.filter(item => (!active || item.category === active) &&
        [item.id, item.label, item.keywords].some(text => text?.toLowerCase().includes(term)));
      return visible.length ? <div data-slot="icon-options" className="grid grid-cols-4 gap-1 p-1">
        {visible.map(({ id, icon: Glyph, label }) => <Button key={id} variant="ghost" title={label} aria-pressed={value === id}
          className={cx("h-auto min-w-0 py-2 [&_[data-slot=button-label]]:min-w-0", value === id && "bg-accent-500/10 text-(--fanoquench-ui-emphasis)")}
          onClick={() => { onChange(id); close(); }}>
          <span className="grid min-w-0 justify-items-center gap-1">
            <Glyph className="size-5" aria-hidden />
            <span className="max-w-full truncate text-caption-1-medium">{label}</span>
          </span>
        </Button>)}
      </div> : <p role="status" className="p-4 text-center text-body-regular text-text-secondary">{t("No results")}</p>;
    }}
  </Picker>;
}
