"use client";

import { useState } from "react";
import { RiCloseLine, RiStarFill, RiStarLine } from "@remixicon/react";
import { Button, buttonStyles } from "@/components/base/buttons/button";
import { Dropdown, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { Select, SelectItem } from "@/components/base/select/select";
import { ProgressBar } from "@/components/base/progress/progress";
import { SelectionList } from "@/components/application/organization/selection-list";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import type { NavigationState } from "./model";

type Destination = { key: string; label: string; disabled?: boolean };

export function FavoriteMenus({ items, value, active, onChange, onSelect }: {
  items: readonly Destination[]; value: readonly string[]; active?: string;
  onChange: (next: string[]) => void; onSelect: (key: string) => void;
}) {
  const [open, show] = useState(false);
  const t = useTranslate();
  const title = t("Favorites");
  const pages = new Map(items.map(item => [item.key, item]));
  const current = active && pages.get(active);
  function remove(key: string) {
    onChange(value.filter(id => id !== key));
  }
  return <Dropdown isOpen={open} onOpenChange={show}>
    <DropdownTrigger aria-label={title} className={cx(buttonStyles.base, buttonStyles.size.small,
      buttonStyles.iconOnlySize.small, buttonStyles.variant.ghost)}>
      {active && value.includes(active) ? <RiStarFill aria-hidden className="size-4" /> : <RiStarLine aria-hidden className="size-4" />}
    </DropdownTrigger>
    <DropdownPopover aria-label={title} placement="bottom end" className="max-w-[calc(100vw-2rem)]">
      {current && !current.disabled && !value.includes(current.key) &&
        <Button size="small" variant="secondary" leadingIcon={RiStarLine} onClick={() => onChange([...value, current.key])}>
          {t("Favorite current page")}
        </Button>}
      <SelectionList label={title} query="">
        {value.map(key => {
          const page = pages.get(key);
          const unavailable = !page || page.disabled;
          const name = unavailable ? t("Unavailable") : page.label;
          return <div key={key} className="flex min-w-0 items-center gap-1">
            <Button variant="ghost" size="small" disabled={unavailable} aria-current={active === key ? "page" : undefined}
              className="min-w-0 flex-1 justify-start text-start" onClick={() => { show(false); onSelect(key); }}>{name}</Button>
            <Button size="small" variant="ghost" iconOnly leadingIcon={RiCloseLine}
              aria-label={t("Remove favorite") + " · " + name} onClick={() => remove(key)} />
          </div>;
        })}
        {!value.length && <p className="p-2 text-body-regular text-text-tertiary">{t("No favorites yet")}</p>}
      </SelectionList>
    </DropdownPopover>
  </Dropdown>;
}

export function OrganizationSwitcher({ organizations, value, onChange, pending, error, label }: {
  organizations: readonly Destination[]; value: string; onChange: (key: string) => void;
  pending?: boolean; error?: string; label?: string;
}) {
  const t = useTranslate();
  return <div data-slot="organization-switcher" aria-busy={pending} className="grid min-w-0 max-w-full grid-cols-1 gap-1">
    <Select aria-label={label ?? t("Switch organization")} size="sm" isDisabled={pending} selectedKey={value}
      triggerClassName="max-w-44 justify-between" onSelectionChange={key => {
        if (typeof key === "string" && key !== value && organizations.some(item => item.key === key && !item.disabled)) onChange(key);
      }}>
      {organizations.map(item => <SelectItem key={item.key} id={item.key} isDisabled={item.disabled}>{item.label}</SelectItem>)}
    </Select>
    {pending && <span role="status" className="text-caption-1-medium text-text-secondary">{t("Switching organization…")}</span>}
    {error && <span role="alert" className="max-w-44 wrap-anywhere text-caption-1-medium text-text-error-primary">{error}</span>}
  </div>;
}

export function NavigationProgress({ state, error }: { state: NavigationState; error?: string }) {
  const t = useTranslate();
  if (state.status === "done") return null;
  return state.status === "failed" ?
    <p role="alert" className="px-3 py-1 text-body-2-regular text-text-error-primary">{error ?? t("Navigation failed")}</p> :
    <ProgressBar key={state.id} aria-label={t("Opening page")} isIndeterminate size="sm" className="shrink-0" />;
}
