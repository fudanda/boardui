"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { Select, SelectItem } from "@/components/base/select/select";

export function Choice({ label, options, value, change, disabled, showLabel }: {
  label: string; options: readonly string[]; value: string; change: (value: string) => void; disabled?: boolean;
  showLabel?: boolean;
}) {
  const t = useTranslate();
  return (
    <Select aria-label={t(label)} label={showLabel ? t(label) : undefined} size="sm" selectedKey={value || null} isDisabled={disabled} className="min-w-0 max-w-full"
      onSelectionChange={key => { if (key != null) change(String(key)); }}>
      {options.map(text => <SelectItem key={text} id={text}>{t(text)}</SelectItem>)}
    </Select>
  );
}
