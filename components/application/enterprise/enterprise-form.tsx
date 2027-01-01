"use client";

import { useId, useImperativeHandle, useLayoutEffect, type Ref } from "react";
import { TokenReceipt } from "@/components/application/auth/access-tokens";
import { FormField } from "@/components/application/pro-form/fields";
import { type FormGuard, type FormHandler, type FormState } from "@/components/application/pro-form/form";
import { DrawerForm } from "@/components/application/pro-form/pro-form";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export type EnterpriseFormValues = {
  name: string;
  mode: "existing" | "new";
  administrator: string;
};

export interface EnterpriseFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** Omit to create an enterprise. A named enterprise only accepts an existing administrator. */
  enterpriseName?: string;
  onSubmit: FormHandler<EnterpriseFormValues>;
  onSaved?: (values: EnterpriseFormValues) => void;
  guardRef?: Ref<FormGuard>;
  onDirtyChange?: (dirty: boolean) => void;
  onSavingChange?: (saving: boolean) => void;
}

function EnterpriseFields({ form, guardRef, onDirtyChange, onSavingChange }: {
  form: FormState<EnterpriseFormValues>;
} & Pick<EnterpriseFormProps, "guardRef" | "onDirtyChange" | "onSavingChange">) {
  const t = useTranslate();
  const label = useId();
  const { values, patch, errors, dirty, busy, requestLeave } = form;
  useImperativeHandle(guardRef, () => ({ requestLeave }), [requestLeave]);
  useLayoutEffect(() => {
    onDirtyChange?.(dirty);
    return () => { if (dirty) onDirtyChange?.(false); };
  }, [dirty, onDirtyChange]);
  useLayoutEffect(() => {
    onSavingChange?.(busy);
    return () => { if (busy) onSavingChange?.(false); };
  }, [busy, onSavingChange]);
  return <>
    {form.mode === "create" && <>
      <div className="grid min-w-0 gap-2">
        <span id={label} className="text-body-medium text-text-primary">{t("First administrator")}</span>
        <RadioGroup name="mode" aria-labelledby={label} value={values.mode} isInvalid={!!errors.mode}
          className="flex min-w-0 flex-row flex-wrap gap-3" onChange={mode =>
            patch({ mode: mode === "new" ? "new" : "existing" }, ["mode", "administrator"])}>
          <Radio value="existing">{t("Use an existing account")}</Radio>
          <Radio value="new">{t("Create a new account")}</Radio>
        </RadioGroup>
        {errors.mode && <span role="alert" className="text-body-2-regular text-text-error-primary">{errors.mode}</span>}
      </div>
      <FormField name="name" label={t("Enterprise name")} required maxLength={128}
        value={values.name} onChange={name => patch({ name })} />
    </>}
    <FormField name="administrator" label={t("Administrator account")} required maxLength={32}
      value={values.administrator} onChange={administrator => patch({ administrator })} />
  </>;
}

function normalize(values: EnterpriseFormValues): EnterpriseFormValues {
  return { ...values, name: values.name.trim(), administrator: values.administrator.trim() };
}

export function EnterpriseForm({ enterpriseName, isOpen, onOpenChange, onSubmit, onSaved, ...guard }: EnterpriseFormProps) {
  const t = useTranslate();
  const create = enterpriseName === undefined;
  return <DrawerForm<EnterpriseFormValues> isOpen={isOpen} onOpenChange={onOpenChange}
    recordKey={enterpriseName} mode={create ? "create" : "edit"} description={enterpriseName}
    title={t(create ? "Create independent enterprise" : "Assign enterprise administrator")}
    initialValues={{ name: enterpriseName ?? "", administrator: "", mode: "existing" }}
    onSubmit={(draft, signal) => onSubmit(normalize(draft), signal)} toSavedValues={normalize} onSaved={onSaved}>
    {form => <EnterpriseFields form={form} {...guard} />}
  </DrawerForm>;
}

/** The host clears the link on close and owns issuance and expiry. */
export function EnterpriseSetupReceipt({ link, onClose }: { link: string; onClose: () => void }) {
  const t = useTranslate();
  if (!link) return null;
  return <Modal isOpen onOpenChange={open => { if (!open) onClose(); }}>
    <ModalHeader title={t("Initial password setup link")} />
    <ModalBody>
      <TokenReceipt title={t("Share privately with the administrator")}
        description={t("This link works once within 24 hours. Issuing a new link invalidates the previous one.")}
        label={t("Password setup link")} value={link} copyLabel={t("Copy setup link")} />
    </ModalBody>
    <ModalFooter><Button onClick={onClose}>{t("Close")}</Button></ModalFooter>
  </Modal>;
}
