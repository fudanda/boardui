"use client";

import { Select, SelectItem } from "@/components/base/select/select";

export function Choice({ label, options, value, change, disabled, showLabel }: {
  label: string; options: readonly string[]; value: string; change: (value: string) => void; disabled?: boolean;
  showLabel?: boolean;
}) {
  return (
    <Select aria-label={label} label={showLabel ? label : undefined} size="sm" selectedKey={value || null} isDisabled={disabled} className="min-w-0 max-w-full"
      onSelectionChange={key => { if (key != null) change(String(key)); }}>
      {options.map(text => <SelectItem key={text} id={text}>{text}</SelectItem>)}
    </Select>
  );
}
