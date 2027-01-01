"use client";

import { useState } from "react";
import { RiLogoutBoxRLine } from "@remixicon/react";
import { DashboardSidebarMenu, type DashboardNavItem } from "@/components/application/dashboard/navigation-menu";
import { Avatar } from "@/components/base/avatar/avatar";
import { Dropdown, DropdownDivider, DropdownItem, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export interface AccountMenuProps {
  name: string;
  email?: string;
  photo?: string;
  label?: string;
  items?: readonly DashboardNavItem[];
  selected?: string;
  onSelect?: (item: DashboardNavItem) => boolean | void;
  onSignOut?: () => void;
  signingOut?: boolean;
}

export function AccountMenu({ name, email, photo, label, items, selected, onSelect, onSignOut, signingOut }: AccountMenuProps) {
  const t = useTranslate();
  const [open, setOpen] = useState(false);
  const avatar = <Avatar size="sm" color="blue" src={photo || undefined}
    initials={Array.from(name.trim())[0]?.toUpperCase()} alt={name} />;
  return <Dropdown isOpen={open} onOpenChange={setOpen}>
    <DropdownTrigger aria-label={t("Account menu")}
      className="ms-1 flex size-9 items-center justify-center rounded-full hover:bg-background-secondary-hover">
      {avatar}
    </DropdownTrigger>
    <DropdownPopover aria-label={label ?? t("Account menu")} placement="bottom end" className="max-w-[calc(100vw-24px)]">
      <div className="flex items-center gap-2 px-2 py-1">
        {avatar}
        <div className="min-w-0">
          <p className="truncate text-body-medium text-text-primary" dir="auto">{name}</p>
          {email && <p className="truncate text-caption-1-medium text-text-secondary" dir="ltr">{email}</p>}
        </div>
      </div>
      {!!items?.length && <>
        <DropdownDivider />
        <DashboardSidebarMenu items={[...items]} selected={selected} onItemSelect={key => {
          setOpen(false);
          const item = items.find(item => item.key === key);
          return !!item && (onSelect?.(item) === true || !item.href);
        }} />
      </>}
      {onSignOut && <>
        <DropdownDivider />
        <DropdownItem disabled={signingOut} onSelect={() => { setOpen(false); onSignOut(); }}>
          <RiLogoutBoxRLine className="size-5 rtl:-scale-x-100" aria-hidden />{t("Sign out")}
        </DropdownItem>
      </>}
    </DropdownPopover>
  </Dropdown>;
}
