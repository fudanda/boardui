"use client";

import { useEffect, useState } from "react";
import { RiCloseLine, RiEyeLine, RiEyeOffLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { CopyButton } from "@/components/base/feedback/details";
import { PasswordInput } from "@/components/base/input/password";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { sensitiveChange, type SensitiveEdit } from "./security-model";

export { sensitiveChange, type SensitiveEdit } from "./security-model";

export type SensitiveTextProps = {
  resourceKey: string;
  masked: string;
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
  canView: boolean;
  onReveal: (signal: AbortSignal) => Promise<string | null>;
  label?: string;
};

function Revealed({ onReveal, canCopy }: Pick<SensitiveTextProps, "onReveal"> & { canCopy?: boolean }) {
  const t = useTranslate();
  const [request] = useState(() => onReveal);
  const [value, setValue] = useState<string | null>();
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      await Promise.resolve();
      if (controller.signal.aborted) return;
      let text = null;
      try { text = await request(controller.signal); } catch { /* Never echo a provider's error. */ }
      if (!controller.signal.aborted) setValue(text);
    }
    void load();
    return () => controller.abort();
  }, [request]);
  if (value === undefined) return <span role="status">{t("Loading…")}</span>;
  if (value === null) return <span role="alert" className="text-text-error-primary">{t("Access denied")}</span>;
  return <>
    <bdi dir="ltr" className="min-w-0 flex-1 basis-32 wrap-anywhere select-all">{value}</bdi>
    {canCopy && <CopyButton value={value} />}
  </>;
}

function Disclosure({ resourceKey, masked, visible, onVisibleChange, canView, onReveal, label, canCopy }:
  SensitiveTextProps & { canCopy?: boolean }) {
  const t = useTranslate();
  const shown = visible && canView;
  return <div data-slot="sensitive-text" className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-body-2-regular text-text-primary">
    {label && <span className="basis-full text-body-2-medium text-text-secondary">{label}</span>}
    {shown ? <Revealed key={resourceKey} onReveal={onReveal} canCopy={canCopy} /> :
      <bdi dir="ltr" className="min-w-0 flex-1 basis-32 wrap-anywhere">{masked}</bdi>}
    {canView ? <Button size="small" variant="secondary" leadingIcon={shown ? RiEyeOffLine : RiEyeLine}
      onClick={() => onVisibleChange(!shown)}>{t(shown ? "Hide value" : "Reveal value")}</Button> :
      <span role="status" className="text-caption-1-medium text-text-secondary">{t("Viewing restricted")}</span>}
  </div>;
}

export function SensitiveText(props: SensitiveTextProps) {
  return <Disclosure {...props} />;
}

export function SecretDisplay({ isOpen, onClose, canCopy = false, ...props }: SensitiveTextProps & {
  isOpen: boolean; onClose: () => void; canCopy?: boolean;
}) {
  const t = useTranslate();
  if (!isOpen) return null;
  return <div data-slot="secret-display" className="flex min-w-0 items-start gap-2 rounded-2xl bg-background-secondary-default p-3">
    <Disclosure {...props} canCopy={canCopy} />
    <Button variant="ghost" size="small" iconOnly leadingIcon={RiCloseLine} aria-label={t("Close secret")}
      onClick={() => { props.onVisibleChange(false); onClose(); }} />
  </div>;
}

export function SensitiveInput({ label, masked, value, onChange, isDisabled, allowClear = true }: {
  label: string; masked: string; value: SensitiveEdit; onChange: (next: SensitiveEdit) => void;
  isDisabled?: boolean; allowClear?: boolean;
}) {
  const t = useTranslate();
  return <div data-slot="sensitive-input" role="group" aria-label={label} className="grid min-w-0 grid-cols-1 gap-2">
    {value.action === "replace" ? <PasswordInput label={label} autoComplete="off" isDisabled={isDisabled}
      value={value.value} onChange={text => onChange({ action: "replace", value: text })}
      isInvalid={!sensitiveChange(value, masked)} errorMessage={t("Enter a new value, not the mask")} /> :
      <div className="grid gap-1 text-body-2-regular">
        <span className="text-text-secondary">{label}</span>
        {value.action === "clear" ? <span role="status" className="text-text-error-primary">{t("Will clear on save")}</span> :
          <bdi className="wrap-anywhere" dir="ltr">{masked}</bdi>}
      </div>}
    <div className="flex flex-wrap gap-2">
      {value.action !== "keep" && <Button variant="secondary" size="small" disabled={isDisabled}
        onClick={() => onChange({ action: "keep" })}>{t("Keep existing")}</Button>}
      {value.action !== "replace" && <Button variant="secondary" size="small" disabled={isDisabled}
        onClick={() => onChange({ action: "replace", value: "" })}>{t("Replace value")}</Button>}
      {allowClear && value.action !== "clear" && <Button variant="secondary" size="small" disabled={isDisabled}
        onClick={() => onChange({ action: "clear" })}>{t("Clear value")}</Button>}
    </div>
  </div>;
}
