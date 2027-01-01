"use client";

import { useRef, useState } from "react";
import { RiFullscreenExitLine, RiFullscreenLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Drawer } from "@/components/base/drawer/drawer";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { Form, useFormControls, type ControlledFormProps, type FormProps, type FormGuard, type FormState } from "./form";

export function FormActions({ saveLabel, showReset = true, compact = false }: {
  saveLabel?: string; showReset?: boolean; compact?: boolean;
}) {
  const t = useTranslate();
  const { busy, dirty, readOnly, reset, cancel } = useFormControls();
  const size = compact ? "small" : "medium";
  return <div data-slot="form-actions" className="flex w-full min-w-0 flex-wrap items-center justify-end gap-2 max-sm:gap-1.5">
    {showReset && !readOnly && <Button size={size} className="me-auto" variant="ghost" disabled={!dirty || busy}
      onClick={event => {
        const form = event.currentTarget.form;
        reset();
        // Reset disables this button and replaces the inputs. Keep keyboard focus in the new form.
        requestAnimationFrame(() => form?.querySelector<HTMLElement>(
          'input:not([type="hidden"],:disabled,[readonly]),textarea:not(:disabled),[type=submit]',
        )?.focus());
      }}>{t("Reset")}</Button>}
    <Button size={size} variant="secondary" disabled={busy} onClick={cancel}>{t(readOnly ? "Close" : "Cancel")}</Button>
    {!readOnly && <Button size={size} type="submit" pending={busy}>{saveLabel ?? t("Save")}</Button>}
  </div>;
}

type ManagedProFormProps<T extends object> = FormProps<T> & {
  saveLabel?: string;
  showReset?: boolean;
  inOverlay?: boolean;
};

export type ControlledProFormProps<T extends object> = ControlledFormProps<T> & {
  fieldsClassName?: string;
  /** Leave empty to submit from a button outside the form via form={id}. */
  actions?: (form: FormState<T>) => React.ReactNode;
};

export type ProFormProps<T extends object> = ManagedProFormProps<T> | ControlledProFormProps<T>;

export function ProForm<T extends object>(options: ProFormProps<T>) {
  if ("values" in options) {
    const { children, actions, className, fieldsClassName, ...controlled } = options;
    return <Form {...controlled} className={cx("flex min-h-0 flex-col gap-[var(--fq-form-gap,1.25rem)]", className)}>
      {form => <>
        <div key={form.revision} inert={form.busy} className={cx("grid min-w-0 grid-cols-1 gap-[var(--fq-form-gap,1.25rem)]", fieldsClassName)}>
          {children(form)}
        </div>
        {actions?.(form)}
      </>}
    </Form>;
  }
  const { saveLabel, showReset, children, inOverlay, className, ...props } = options;
  return <Form {...props} className={cx("flex min-h-0 flex-col", inOverlay ? "flex-1 gap-2" : "gap-[var(--fq-form-gap,1.25rem)]", className)}>
    {form => {
      const fields = <div key={form.revision} inert={form.busy} className="grid min-w-0 grid-cols-1 gap-[var(--fq-form-gap,1.25rem)]">
        {children(form)}
      </div>;
      const actions = <FormActions saveLabel={saveLabel} showReset={showReset} />;
      return inOverlay ? <>
        <ModalBody className="scroll-py-3">{fields}</ModalBody>
        <ModalFooter className="mt-1 border-t border-separator-border pt-3">{actions}</ModalFooter>
      </> : <>{fields}{actions}</>;
    }}
  </Form>;
}

export type OverlayFormProps<T extends object> = Omit<ManagedProFormProps<T>, "inOverlay" | "guardRef" | "label"> & {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
};

function OverlayForm<T extends object>({ drawer, title, description, isOpen, onOpenChange, onSaved,
  onCancel, ...form }: OverlayFormProps<T> & { drawer: boolean }) {
  const t = useTranslate();
  const [full, setFull] = useState(false);
  const guard = useRef<FormGuard>(null);
  function cancel() {
    onCancel?.();
    onOpenChange(false);
  }
  function dismiss(open: boolean) {
    if (!open) guard.current?.requestLeave(cancel);
  }
  const toggle = t(full ? "Exit full screen" : "Full screen");
  const content = <>
    <ModalHeader title={<span className="flex min-w-0 items-center justify-between gap-2"><span className="min-w-0 wrap-anywhere">{title}</span>
      {!drawer && <Button variant="ghost" size="small" iconOnly aria-pressed={full} aria-label={toggle} title={toggle}
        leadingIcon={full ? RiFullscreenExitLine : RiFullscreenLine} onClick={() => setFull(!full)} />}
    </span>} description={description} />
    <ProForm {...form} inOverlay label={title} guardRef={guard} onCancel={cancel}
      onSaved={next => { onSaved?.(next); onOpenChange(false); }} />
  </>;
  return drawer ? <Drawer isOpen={isOpen} size="lg" onOpenChange={dismiss}>{content}</Drawer> :
    <Modal isOpen={isOpen} size="lg" onOpenChange={dismiss} className={full ? "h-full rounded-none" : undefined}
      overlayClassName={full ? "p-0 sm:p-0 [&_[data-slot=modal-panel]]:h-full [&_[data-slot=modal-panel]]:max-w-none" : undefined}>
      {content}
    </Modal>;
}

export function ModalForm<T extends object>(props: OverlayFormProps<T>) {
  return <OverlayForm {...props} drawer={false} />;
}

export function DrawerForm<T extends object>(props: OverlayFormProps<T>) {
  return <OverlayForm {...props} drawer />;
}
