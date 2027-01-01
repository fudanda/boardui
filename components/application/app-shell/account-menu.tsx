"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AccountMenu as WorkspaceAccountMenu } from "@/components/application/workspace/account-menu";
import { useDemoAccount } from "@/components/application/team-settings/workspace";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { personalGroup } from "./starter-routes";

export function AccountMenu({ base, selected, onNavigate }: { base: string; selected: string; onNavigate?: (href: string) => void }) {
  const t = useTranslate();
  const account = useDemoAccount();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const group = personalGroup(base);
  return <>
    <WorkspaceAccountMenu name={account.name === "Mertcan" ? t(account.name) : account.name}
      email={account.email} photo={account.photo || undefined} selected={selected} label={t(group.label)}
      items={group.items.map(item => ({ ...item, label: t(item.label) }))}
      onSelect={item => {
        if (!onNavigate || !item.href) return false;
        onNavigate(item.href);
        return true;
      }} onSignOut={() => setConfirm(true)} />
    <Modal isOpen={confirm} onOpenChange={setConfirm}>
      <ModalHeader title={t("Leave the demo?")} description={t("Return to sign in and discard temporary changes. No live account is connected.")} />
      <ModalFooter>
        <Button variant="secondary" onClick={() => setConfirm(false)}>{t("Cancel")}</Button>
        <Button onClick={() => router.replace(base + "/login")}>{t("Sign out")}</Button>
      </ModalFooter>
    </Modal>
  </>;
}
