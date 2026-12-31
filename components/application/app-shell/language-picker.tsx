"use client";

import { useState } from "react";
import { RiCheckLine, RiTranslate2 } from "@remixicon/react";
import { Dropdown, DropdownItem, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { Select, SelectItem } from "@/components/base/select/select";
import { setSiteLocale, useSiteLocale } from "@/components/foundations/language/language";
import { languages } from "@/components/foundations/language/messages";

export function LanguagePicker({ field = false }: { field?: boolean }) {
  const locale = useSiteLocale();
  const [open, setOpen] = useState(false);
  const label = locale === "zh-CN" ? "切换语言" : "Switch language";
  if (field) return <Select size="sm" aria-label={label} selectedKey={locale}
    onSelectionChange={key => {
      const match = languages.find(item => item.id === key);
      if (match) setSiteLocale(match.id);
    }}>
    {languages.map(item => <SelectItem id={item.id} key={item.id} textValue={item.label}>
      <span lang={item.id} translate="no">{item.label}</span>
    </SelectItem>)}
  </Select>;
  return <Dropdown isOpen={open} onOpenChange={setOpen}>
    <DropdownTrigger aria-label={label} className="flex size-9 shrink-0 items-center justify-center rounded-[var(--fanoquench-ui-control-radius,var(--radius-xl))] text-foreground-icon-secondary hover:bg-background-secondary-hover">
      <span title={label}><RiTranslate2 aria-hidden className="size-5" /></span>
    </DropdownTrigger>
    <DropdownPopover aria-label={label} placement="bottom end" className="w-44">
      {languages.map(item => <DropdownItem key={item.id} selected={locale === item.id}
        onSelect={() => { setSiteLocale(item.id); setOpen(false); }}>
        <span lang={item.id} translate="no">{item.label}</span>
        {locale === item.id && <RiCheckLine aria-hidden className="ms-auto size-4" />}
      </DropdownItem>)}
    </DropdownPopover>
  </Dropdown>;
}
