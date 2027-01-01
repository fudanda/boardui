"use client";

import { useState, type ReactNode } from "react";
import { RiDownload2Line, RiFileCheckLine } from "@remixicon/react";
import { useAttempt } from "@/components/application/auth/use-attempt";
import { Button } from "@/components/base/buttons/button";
import { CheckCard, type CheckCardOption } from "@/components/base/check-card/check-card";
import { Banner, LoadingState } from "@/components/base/feedback/feedback";
import { formatFileSize } from "@/components/base/file-upload/file-upload";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { DownloadLink } from "./download-link";
import type { DownloadFile } from "./model";

export type { DownloadFile };

export interface ExportButtonProps {
  label?: string;
  /** Place the export command in a menu while retaining the same guarded export session. */
  renderTrigger?: (open: () => void, disabled: boolean) => ReactNode;
  title?: string;
  disabled?: boolean;
  /** Change the key when the filters, data or access scope changes. */
  scopeKey?: string;
  scope?: ReactNode;
  /** Describe which fields the host masks or omits before delivery. */
  notice?: ReactNode;
  formats: readonly CheckCardOption[];
  /** Prepare the authorized file. A retry uses the selected format again. */
  onExport: (format: string, signal: AbortSignal) => Promise<DownloadFile>;
  children?: ReactNode;
}

export function ExportButton(props: ExportButtonProps) {
  const t = useTranslate();
  const [open, show] = useState(false);
  const disabled = props.disabled || !props.formats.some(option => !option.disabled);
  const start = () => { if (!disabled) show(true); };
  return <>
    {props.renderTrigger ? props.renderTrigger(start, disabled) :
      <Button size="small" variant="secondary" leadingIcon={RiDownload2Line} disabled={disabled}
        onClick={start}>{props.label ?? t("Export")}</Button>}
    {open && !disabled && <ExportSession key={props.scopeKey} {...props} close={() => show(false)} />}
  </>;
}

function ExportSession({ title, scope, formats, notice, onExport, children, close }: ExportButtonProps & { close: () => void }) {
  const t = useTranslate();
  const { run, pending, error, setError, cancel } = useAttempt();
  const [selected, select] = useState<string>();
  const format = formats.find(item => item.id === selected && !item.disabled) ?? formats.find(item => !item.disabled);
  const [ready, deliver] = useState<{ format: string; file: DownloadFile }>();
  const file = format?.id === ready?.format ? ready?.file : undefined;
  function dismiss() {
    cancel();
    close();
  }
  return <Modal isOpen onOpenChange={open => { if (!open) dismiss(); }}>
    <ModalHeader title={title ?? t("Export")} description={scope} />
    <ModalBody>
      <div data-slot="export-dialog" className="grid min-w-0 grid-cols-1 gap-4">
        <CheckCard label={t("File format")} options={formats} value={format?.id ?? ""} isDisabled={pending}
          onChange={id => { setError(""); deliver(undefined); select(id); }} />
        {notice && <Banner>{notice}</Banner>}
        {!file && children && <div inert={pending}>{children}</div>}
        {pending && <LoadingState inline label={t("Preparing export")} />}
        {error && <Banner tone="error">{t(error)}</Banner>}
        {file && <div role="status" className="flex items-center gap-3 rounded-xl bg-background-secondary-default p-3">
          <RiFileCheckLine className="size-6 shrink-0 text-foreground-icon-secondary" aria-hidden />
          <div className="min-w-0">
            <p className="text-body-medium text-text-primary">{t("Ready to download")}</p>
            <bdi className="wrap-anywhere text-body-2-regular text-text-secondary">{file.name} · {formatFileSize(file.blob.size)}</bdi>
          </div>
        </div>}
      </div>
    </ModalBody>
    <ModalFooter>
      <Button variant="secondary" onClick={dismiss}>{t(file ? "Done" : "Cancel")}</Button>
      {file ? <DownloadLink file={file} label={t("Download")} /> :
        <Button pending={pending} disabled={!format} onClick={() => {
          if (format) void run(signal => onExport(format.id, signal), result => deliver({ format: format.id, file: result }),
            "Export failed. Check the selection and retry.");
        }}>{t(error ? "Retry" : "Prepare export")}</Button>}
    </ModalFooter>
  </Modal>;
}
