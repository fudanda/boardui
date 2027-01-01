"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { CheckCard, type CheckCardOption } from "@/components/base/check-card/check-card";
import { StatusTag } from "@/components/base/feedback/details";
import { clientName, type Client } from "@/components/base/feedback/session-client";
import { SessionClientTag } from "@/components/base/feedback/session-client-tag";
import { Banner, Empty } from "@/components/base/feedback/feedback";
import { AlertDialog, Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { useAttempt, type Submit } from "./use-attempt";

export { SessionClientTag };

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
  title?: string;
  description?: string;
  onConfirm: Submit<string>;
} & ({
  session: DeviceSession;
  options: readonly CheckCardOption[];
} | {
  // A server that allows only replacement must not offer a keep-both choice.
  sessions: readonly DeviceSession[];
  action: { id: string; label: string };
});

export function SessionConflictDialog({ isOpen, ...props }: SessionConflict & {
  isOpen: boolean; onCancel: () => void; onResolved: () => void;
}) {
  return isOpen ? <Conflict key={"session" in props ? props.session.id : JSON.stringify(props.sessions.map(s => s.id))} {...props} /> : null;
}

function Conflict(props: SessionConflict & {
  onCancel: () => void; onResolved: () => void;
}) {
  const t = useTranslate();
  const { title, description, onConfirm, onResolved, onCancel } = props;
  const [choice, select] = useState("");
  const { pending, run, error, setError } = useAttempt();
  const direct = "action" in props;
  const valid = direct || props.options.some(option => option.id === choice && !option.disabled);
  return <Modal isOpen size="sm" isDismissable={!pending} isKeyboardDismissDisabled={pending}
    onOpenChange={open => { if (!open && !pending) onCancel(); }}>
    <ModalHeader title={title ?? t("Session conflict")} description={description ?? t("This account is active on another device.")} showCloseButton={false} />
    <ModalBody>
      <div className="grid min-w-0 grid-cols-1 gap-4">
        {direct ? <ul aria-label={t("Session list")} className="divide-y divide-separator-border">
          {props.sessions.map(session => <li key={session.id} className="py-2"><Device session={session} /></li>)}
        </ul> : <>
        <Device session={props.session} />
        <CheckCard label={t("Choose how to continue")} options={props.options.map(item => ({ ...item, label: t(item.label) }))}
          value={valid ? choice : ""}
          onChange={id => { select(id); setError(""); }} isDisabled={pending} />
        </>}
        {error && <Banner tone="error">{error}</Banner>}
      </div>
    </ModalBody>
    <ModalFooter>
      <Button variant="secondary" disabled={pending} onClick={onCancel}>{t("Cancel")}</Button>
      <Button disabled={!valid} variant={direct ? "danger" : "primary"} pending={pending} onClick={() => {
        if (valid) void run(signal => onConfirm(direct ? props.action.id : choice, signal), result => {
          if (result) setError(result.error);
          else onResolved();
        }, t("Could not resolve the conflict. Try again."));
      }}>{direct ? props.action.label : t("Continue")}</Button>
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
