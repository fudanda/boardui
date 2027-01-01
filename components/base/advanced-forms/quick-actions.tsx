"use client";

import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { RiCheckLine, RiCloseLine, RiEditLine } from "@remixicon/react";
import { Popover as AriaPopover } from "react-aria-components";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Popover, PopoverHeader, PopoverTrigger } from "@/components/base/popover/popover";
import { useDirection } from "@/components/foundations/direction/direction";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export type InlineEditProps = {
  label: string;
  value: string;
  disabled?: boolean;
  validate?: (draft: string) => string | undefined;
  onSave: (draft: string) => void | Promise<void>;
};

export function InlineEdit({ label, value, disabled, validate, onSave }: InlineEditProps) {
  const t = useTranslate();
  const [draft, setDraft] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  function close() {
    setDraft(undefined);
    setError("");
    requestAnimationFrame(() => trigger.current?.focus());
  }
  async function save() {
    if (draft === undefined || busy || disabled) return;
    const problem = validate?.(draft);
    if (problem) {
      setError(problem);
      field.current?.focus();
      return;
    }
    if (value === draft) return close();
    setBusy(true);
    try {
      await onSave(draft);
      close();
    } catch {
      setError(t("Save failed. Try again."));
    } finally {
      setBusy(false);
    }
  }
  if (draft === undefined) return <Button ref={trigger} variant="ghost" disabled={disabled}
    trailingIcon={RiEditLine} aria-label={label + " · " + (value || t("Edit value"))}
    className="h-auto min-w-0 max-w-full py-2 text-start [&_[data-slot=button-label]]:whitespace-normal [&_[data-slot=button-label]]:wrap-anywhere"
    onClick={() => setDraft(value)}>{value || t("Edit value")}</Button>;
  return <div data-slot="inline-edit" className="flex min-w-0 flex-wrap items-start gap-2" onKeyDown={event => {
    if (event.nativeEvent.isComposing || (event.key !== "Enter" && event.key !== "Escape")) return;
    if (event.key === "Enter" && event.target !== field.current) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === "Enter") void save();
    else if (!busy) close();
  }}>
    <div className="min-w-0 flex-[1_1_8rem]">
      <Input ref={field} autoFocus aria-label={label} value={draft} onChange={v => { setDraft(v); setError(""); }}
        isDisabled={disabled || busy} isInvalid={!!error} errorMessage={error} />
    </div>
    <div className="flex gap-1">
      <Button iconOnly leadingIcon={RiCheckLine} aria-label={t("Save")} pending={busy} disabled={disabled} onClick={save} />
      <Button iconOnly leadingIcon={RiCloseLine} aria-label={t("Cancel")} variant="secondary" disabled={busy} onClick={close} />
    </div>
  </div>;
}

export type PopConfirmProps = {
  children: ReactElement;
  title: string;
  description?: string;
  danger?: boolean;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
};

export function PopConfirm({ children, title, description, danger, confirmLabel, onConfirm, onCancel }: PopConfirmProps) {
  const t = useTranslate();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  function toggle(next: boolean) {
    if (busy) return;
    if (!next && open) onCancel?.();
    setFailed(false);
    setOpen(next);
  }
  async function confirm() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await onConfirm();
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return <PopoverTrigger isOpen={open} onOpenChange={toggle}>
    {children}
    <Popover showArrow placement="top" aria-label={title}>
      <PopoverHeader title={title} description={description} />
      {failed && <span role="alert" className="text-body-2-regular text-text-error-primary">{t("Action failed. Try again.")}</span>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button size="small" variant="secondary" disabled={busy} onClick={() => toggle(false)}>{t("Cancel")}</Button>
        <Button size="small" variant={danger ? "danger" : "primary"} pending={busy} onClick={confirm}>{confirmLabel ?? t("Confirm")}</Button>
      </div>
    </Popover>
  </PopoverTrigger>;
}

export type HoverCardProps = {
  trigger: ReactNode;
  label: string;
  children: ReactNode;
  delay?: number;
};

export function HoverCard({ trigger, label, children, delay = 250 }: HoverCardProps) {
  const direction = useDirection();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  function schedule(next: boolean, wait: number) {
    stop();
    timer.current = setTimeout(() => setOpen(next), wait);
  }
  function change(next: boolean) {
    stop();
    setOpen(next);
  }
  return <>
    <Button ref={button} variant="ghost" aria-expanded={open} aria-label={label} className="min-w-0 max-w-full"
      onPointerEnter={event => { if (event.pointerType !== "touch") schedule(true, delay); }}
      onPointerLeave={() => schedule(false, 180)}
      onFocus={event => { if (event.currentTarget.matches(":focus-visible")) schedule(true, delay); }}
      onBlur={() => schedule(false, 180)} onClick={() => change(!open)}
      onKeyDown={event => { if (event.key === "Escape") change(false); }}>{trigger}</Button>
    <AriaPopover isNonModal isOpen={open} onOpenChange={change} triggerRef={button} dir={direction} placement="bottom start"
      className="z-110 w-80 max-w-[calc(100vw-2rem)] rounded-3xl border border-border-button-default bg-background-primary-default p-4 text-text-primary shadow-dropdown"
      onPointerEnter={stop} onPointerLeave={() => schedule(false, 180)}>
      <section aria-label={label} onFocus={stop} onBlur={() => schedule(false, 180)} className="min-w-0 wrap-anywhere">{children}</section>
    </AriaPopover>
  </>;
}
