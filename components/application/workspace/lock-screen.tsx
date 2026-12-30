"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Form } from "react-aria-components";
import { RiLockLine } from "@remixicon/react";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export type LockScreenProps = {
  locked: boolean;
  identity?: ReactNode;
  hint?: string;
  onUnlock: (input: string, signal: AbortSignal) => Promise<boolean>;
  onUnlocked: () => void;
};

export function LockScreen({ locked, ...props }: LockScreenProps) {
  return locked ? <Challenge {...props} /> : null;
}

function Challenge({ identity, hint, onUnlock, onUnlocked }: Omit<LockScreenProps, "locked">) {
  const t = useTranslate();
  const [input, type] = useState("");
  const [pending, setPending] = useState(false);
  const [error, failed] = useState(false);
  const request = useRef<AbortController | null>(null);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => () => request.current?.abort(), []);
  async function submit() {
    if (request.current || !input) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    failed(false);
    let accepted = false;
    try { accepted = await onUnlock(input, controller.signal); } catch { /* Keep the workspace locked. */ }
    if (controller.signal.aborted) return;
    request.current = null;
    type("");
    setPending(false);
    if (accepted) onUnlocked();
    else { failed(true); field.current?.focus(); }
  }
  return <Modal isOpen isDismissable={false} isKeyboardDismissDisabled size="sm"
    overlayClassName="bg-background-full! [&_[data-slot=modal-backdrop]]:bg-background-full!">
    <ModalHeader icon={RiLockLine} title={t("Workspace locked")} showCloseButton={false} />
    <ModalBody>
      <Form className="grid min-w-0 grid-cols-1 gap-4" onSubmit={event => { event.preventDefault(); void submit(); }}>
        {identity}
        <Input autoFocus ref={field} label={t("Unlock code")} type="password" autoComplete="off" isReadOnly={pending}
          value={input} onChange={value => { type(value); failed(false); }} hint={hint} />
        {error && <p role="alert" className="text-body-regular text-text-error-primary">{t("Unlock failed. Try again.")}</p>}
        <Button type="submit" pending={pending} disabled={!input}>{t("Unlock")}</Button>
      </Form>
    </ModalBody>
  </Modal>;
}
