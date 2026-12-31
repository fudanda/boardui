"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AppShell, useStarterBase } from "@/components/application/app-shell/app-shell";
import { personalGroup, teamGroup } from "@/components/application/app-shell/starter-routes";
import { teamSettingsNavKey, type TeamSettingsPageKey } from "@/components/application/dashboard/dashboard-team-links";
import { SettingsCard, SettingsRow } from "@/components/application/settings/settings-rows";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader, ModalTrigger } from "@/components/base/modal/modal";
import { cx } from "@/utils/cx";
import { validateField } from "./model";
import styles from "./settings.module.css";

type SettingsKey = TeamSettingsPageKey | "security" | "password";

function settingsPage(active: SettingsKey, base: string) {
  const key = active === "security" || active === "password" ? active : teamSettingsNavKey(active);
  const personal = active === "security" || active === "password" || active === "account" || active === "notifications";
  const { label, items } = personal ? personalGroup(base) : teamGroup(base);
  return { page: items.find(item => item.key === key)!, title: personal ? label : "Team settings", items };
}

export function SettingsNav({ active }: { active: SettingsKey }) {
  const t = useTranslate();
  const { title, page, items } = settingsPage(active, useStarterBase());
  return (
    <nav aria-label={t(title)} className={styles.nav}>
      {items.map(({ key, label, icon: Icon, href }) => (
        <Link key={key} href={href} aria-current={page.key === key ? "page" : undefined}
          className={cx("flex min-w-0 items-center justify-center gap-1.5 rounded-(--fanoquench-ui-menu-item-radius) px-2 py-2 text-center text-body-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
            page.key === key ? "bg-background-inner-default text-text-primary shadow-xs" : "text-text-secondary hover:bg-background-secondary-hover")}>
          <Icon className="size-4 shrink-0" aria-hidden />{t(label)}
        </Link>
      ))}
    </nav>
  );
}

export function Page({ active, actions, children }: {
  active: SettingsKey; actions?: ReactNode; children: ReactNode;
}) {
  const t = useTranslate();
  const { page, title } = settingsPage(active, useStarterBase());
  return (
    <AppShell title={t(page.label)} heading={t(title)} icon={page.icon} showOffer={false}
      actions={actions ?? null} columnClassName="max-w-[1120px]">
      <SettingsNav active={active} />
      <div data-slot="team-settings" className={styles.content}>
        <p className="text-caption-1-medium text-text-secondary">{t("Demo only · Changes reset when you refresh or leave settings. No external actions.")}</p>
        {children}
      </div>
    </AppShell>
  );
}

export function Section({ title, description, children, wide = false }: {
  title: string; description: string; children: ReactNode; wide?: boolean;
}) {
  const t = useTranslate();
  return (
    <section aria-label={t(title)} className={cx(styles.section, !wide && styles.split)}>
      <div className="flex flex-col gap-1">
        <h2 className="text-headline-medium text-text-primary">{t(title)}</h2>
        <p className="text-body-2-regular text-text-secondary">{t(description)}</p>
      </div>
      <SettingsCard className={styles.card}>{children}</SettingsCard>
    </section>
  );
}

export function Row({ label, description, children }: { label: string; description?: string; children: ReactNode }) {
  const t = useTranslate();
  return (
    <SettingsRow label={t(label)} description={description && t(description)}>
      <div className={styles.control}>{children}</div>
    </SettingsRow>
  );
}

export { Choice } from "@/components/application/choice";

// Keep drafts local. A blur commits only a changed, valid value. Never overwrite a newer edit.
export function Field({ label, value, change, kind = "text", description, validate }: {
  label: string; value: string; change: (value: string) => void; kind?: string; description?: string;
  validate?: (value: string) => string;
}) {
  const t = useTranslate();
  const [draft, setDraft] = useState<{ base: string; text: string }>();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const reset = () => { setDraft(undefined); setError(""); setSaved(false); };
  function commit() {
    if (!draft) return;
    const next = draft.text.trim();
    if (next === value) return reset();
    const problem = draft.base !== value ? "Updated elsewhere. Press Esc to reload." :
      validateField(kind, next) || validate?.(next);
    if (problem) return setError(problem);
    change(next);
    reset();
    setSaved(true);
  }
  return (
    <Row label={label} description={description}>
      <div className="w-full max-w-80">
        <Input aria-label={t(label)} size="small" type={kind === "email" ? "email" : "text"}
          inputDir={kind === "slug" || kind === "tax" ? "ltr" : undefined}
          value={draft?.text ?? value} onChange={text => {
            setDraft({ base: draft?.base ?? value, text }); setError(""); setSaved(false);
          }} onBlur={commit} onKeyDown={event => {
            if (event.key === "Escape") reset();
            if (event.key === "Enter" && !event.nativeEvent.isComposing) event.currentTarget.blur();
          }} isInvalid={!!error} errorMessage={t(error)} />
        {saved && <span role="status" className="text-caption-1-medium text-text-secondary">{t("Saved")}</span>}
      </div>
    </Row>
  );
}

export function Action({ label, title, description, confirm, danger, disabled, valid = true, children, onOpen, onConfirm }: {
  label: string; title: string; description: string; confirm?: string; danger?: boolean; disabled?: boolean;
  valid?: boolean; children?: ReactNode; onOpen?: () => void; onConfirm: () => void;
}) {
  const t = useTranslate();
  return (
    <ModalTrigger onOpenChange={open => { if (open) onOpen?.(); }}>
      <Button size="small" variant={danger ? "danger" : "secondary"} disabled={disabled}>{t(label)}</Button>
      <Modal size="sm">
        {({ close }) => (
          <>
            <ModalHeader title={t(title)} description={t(description)} />
            {children && <ModalBody><div className="flex flex-col gap-3">{children}</div></ModalBody>}
            <ModalFooter>
              <Button variant="secondary" onClick={close}>{t("Cancel")}</Button>
              <Button variant={danger ? "danger" : "primary"} disabled={!valid} onClick={() => { onConfirm(); close(); }}>
                {t(confirm ?? "Confirm")}
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </ModalTrigger>
  );
}
