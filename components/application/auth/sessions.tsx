"use client";

import { useEffect, useState, type ReactNode } from "react";
import { RiDeviceLine, RiMacbookLine, RiSmartphoneLine, RiTabletLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { CheckCard, type CheckCardOption } from "@/components/base/check-card/check-card";
import { StatusTag } from "@/components/base/feedback/details";
import { Banner, Empty } from "@/components/base/feedback/feedback";
import { AlertDialog, Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { clientName, type Client } from "./security-model";
import { useAttempt, type Submit } from "./use-attempt";

const icons = { Desktop: RiMacbookLine, Mobile: RiSmartphoneLine, Tablet: RiTabletLine, Unknown: RiDeviceLine };

export function SessionClientTag({ device, os, browser }: Client) {
  const t = useTranslate();
  const name = clientName(device);
  const Icon = icons[name];
  const detail = [os, browser].filter(value => value && value !== "—").join(" · ");
  return <span data-slot="session-client-tag" className="flex min-w-0 items-center gap-2">
    <Icon className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
    <span className="grid min-w-0 gap-0.5 text-body-2-medium wrap-anywhere">
      {t(name)}
      {detail && <bdi dir="auto" className="text-caption-1-medium text-text-secondary">{detail}</bdi>}
    </span>
  </span>;
}

export type DeviceSession = Client & { id: string; current?: boolean; detail?: ReactNode; disabled?: boolean };

function Device({ session }: { session: DeviceSession }) {
  const t = useTranslate();
  return <div className="grid min-w-0 flex-1 basis-40 grid-cols-1 gap-1">
    <div className="flex flex-wrap items-center gap-2">
      <SessionClientTag {...session} />
      {session.current && <StatusTag color="blue">{t("Current device")}</StatusTag>}
    </div>
    {session.detail && <div className="text-caption-1-regular wrap-anywhere text-text-secondary">{session.detail}</div>}
  </div>;
}

export type SessionConflict = {
  session: DeviceSession;
  options: readonly CheckCardOption[];
  onConfirm: Submit<string>;
};

export function SessionConflictDialog({ isOpen, ...props }: SessionConflict & {
  isOpen: boolean; onCancel: () => void; onResolved: () => void;
}) {
  return isOpen ? <Conflict key={props.session.id} {...props} /> : null;
}

function Conflict({ session, options, onConfirm, onResolved, onCancel }: SessionConflict & {
  onCancel: () => void; onResolved: () => void;
}) {
  const t = useTranslate();
  const [choice, select] = useState("");
  const { pending, run, error, setError } = useAttempt();
  const valid = options.some(option => option.id === choice && !option.disabled);
  return <Modal isOpen size="sm" isDismissable={!pending} isKeyboardDismissDisabled={pending}
    onOpenChange={open => { if (!open && !pending) onCancel(); }}>
    <ModalHeader title={t("Session conflict")} description={t("This account is active on another device.")} showCloseButton={false} />
    <ModalBody>
      <div className="grid min-w-0 grid-cols-1 gap-4">
        <Device session={session} />
        <CheckCard label={t("Choose how to continue")} options={options.map(item => ({ ...item, label: t(item.label) }))}
          value={valid ? choice : ""}
          onChange={id => { select(id); setError(""); }} isDisabled={pending} />
        {error && <Banner tone="error">{error}</Banner>}
      </div>
    </ModalBody>
    <ModalFooter>
      <Button variant="secondary" disabled={pending} onClick={onCancel}>{t("Cancel")}</Button>
      <Button disabled={!valid} pending={pending} onClick={() => {
        if (valid) void run(signal => onConfirm(choice, signal), result => {
          if (result) setError(result.error);
          else onResolved();
        }, t("Could not resolve the conflict. Try again."));
      }}>{t("Continue")}</Button>
    </ModalFooter>
  </Modal>;
}

export function SessionList({ sessions, onSignOut }: {
  sessions: readonly DeviceSession[];
  onSignOut: (id: string) => Promise<void>;
}) {
  const t = useTranslate();
  const [target, select] = useState<string>();
  const [failed, fail] = useState(false);
  const selected = sessions.find(session => session.id === target && !session.current && !session.disabled);
  useEffect(() => { if (!selected) select(undefined); }, [selected]);
  return <div data-slot="session-list">
    {!sessions.length ? <Empty title={t("No active sessions")} /> :
      <ul aria-label={t("Session list")} className="divide-y divide-separator-border">
        {sessions.map(session => <li key={session.id} className="flex flex-wrap items-center gap-3 py-4">
          <Device session={session} />
          {!session.current && <Button size="small" variant="secondary" disabled={session.disabled}
            aria-label={t("Sign out") + " · " + t(clientName(session.device)) + " · " + session.id}
            onClick={() => { fail(false); select(session.id); }}>{t("Sign out")}</Button>}
        </li>)}
      </ul>}
    {selected && <AlertDialog isOpen onOpenChange={open => { if (!open) select(undefined); }}
      title={t("Sign out this device?")} confirmLabel={t("Sign out")} cancelLabel={t("Cancel")} pendingLabel={t("Signing out…")}
      onConfirm={() => { fail(false); return onSignOut(selected.id); }} onConfirmError={() => fail(true)}>
      <Device session={selected} />
      {failed && <Banner tone="error">{t("Sign out failed. Try again.")}</Banner>}
    </AlertDialog>}
  </div>;
}
