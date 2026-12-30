"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RiLogoutBoxRLine } from "@remixicon/react";
import { DashboardSidebarMenu } from "@/components/application/dashboard/dashboard-sidebar";
import { useDemoAccount } from "@/components/application/team-settings/workspace";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { Dropdown, DropdownDivider, DropdownItem, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { Modal, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { personalGroup } from "./starter-routes";

export function AccountMenu({ base, selected, onNavigate }: { base: string; selected: string; onNavigate?: (href: string) => void }) {
  const t = useTranslate();
  const account = useDemoAccount();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const group = personalGroup(base);
  const avatar = <Avatar size="sm" color="blue" src={account.photo || undefined}
    initials={account.name.slice(0, 1).toUpperCase()} alt={account.name} />;
  return <>
    <Dropdown isOpen={open} onOpenChange={setOpen}>
      <DropdownTrigger aria-label={t("Account menu")}
        className="ms-1 flex size-9 items-center justify-center rounded-full hover:bg-background-secondary-hover">
        {avatar}
      </DropdownTrigger>
      <DropdownPopover aria-label={t(group.label)} placement="bottom end" className="max-w-[calc(100vw-24px)]">
        <div className="flex items-center gap-2 px-2 py-1">
          {avatar}
          <div className="min-w-0">
            <p className="truncate text-body-medium text-text-primary" dir="auto">{account.name === "Mertcan" ? t(account.name) : account.name}</p>
            <p className="truncate text-caption-1-medium text-text-secondary" dir="ltr">{account.email}</p>
          </div>
        </div>
        <DropdownDivider />
        <DashboardSidebarMenu items={group.items.map(item => ({ ...item, label: t(item.label) }))} selected={selected}
          onItemSelect={key => {
            setOpen(false);
            const href = group.items.find(item => item.key === key)?.href;
            if (!onNavigate || !href) return false;
            onNavigate(href);
            return true;
          }} />
        <DropdownDivider />
        <DropdownItem onSelect={() => { setOpen(false); setConfirm(true); }}>
          <RiLogoutBoxRLine className="size-5 rtl:-scale-x-100" aria-hidden />{t("Sign out")}
        </DropdownItem>
      </DropdownPopover>
    </Dropdown>
    <Modal isOpen={confirm} onOpenChange={setConfirm}>
      <ModalHeader title={t("Leave the demo?")} description={t("Return to sign in and discard temporary changes. No live account is connected.")} />
      <ModalFooter>
        <Button variant="secondary" onClick={() => setConfirm(false)}>{t("Cancel")}</Button>
        <Button onClick={() => router.replace(base + "/login")}>{t("Sign out")}</Button>
      </ModalFooter>
    </Modal>
  </>;
}
