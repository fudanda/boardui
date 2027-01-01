"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { FileTrigger, Pressable } from "react-aria-components";
import { RiFileList3Line, RiUpload2Line } from "@remixicon/react";
import { useAttempt } from "@/components/application/auth/use-attempt";
import { Button } from "@/components/base/buttons/button";
import { CheckCard, type CheckCardOption } from "@/components/base/check-card/check-card";
import { Banner } from "@/components/base/feedback/feedback";
import { StatusTag } from "@/components/base/feedback/details";
import { fileProblem, formatFileSize } from "@/components/base/file-upload/file-model";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { DownloadLink } from "./download-link";
import { summarizeImport, type DownloadFile, type ImportPreview, type ImportSource, type ImportRow } from "./model";

export type { DownloadFile, ImportPreview, ImportRow, ImportSource };

export interface ImportDialogProps<T> {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: ReactNode;
  /** Change this key to discard a previous scope's file and preview. */
  scopeKey?: string;
  template?: DownloadFile;
  /** Accepted filename extensions without dots. */
  extensions?: readonly string[];
  maxBytes?: number;
  /** The first available strategy is selected initially. */
  strategies?: readonly CheckCardOption[];
  /** Validate without writing. Return the rows and a payload for the confirmed operation. */
  onPreview: (source: ImportSource, signal: AbortSignal) => Promise<ImportPreview<T> | { error: string }>;
  /** Commit the exact preview payload and return the final status of each row. */
  onCommit: (payload: T, signal: AbortSignal) => Promise<readonly ImportRow[] | { error: string }>;
  allowPartial?: boolean;
  combinedResults?: boolean;
  onRetryFailed?: (payload: T, failed: readonly ImportRow[], signal: AbortSignal) => Promise<File | { error: string }>;
  children?: ReactNode;
}

function Report({ rows, complete, allowPartial, combinedResults }: {
  rows: readonly ImportRow[]; complete: boolean; allowPartial?: boolean; combinedResults?: boolean;
}) {
  const t = useTranslate();
  const [limit, show] = useState(10);
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    // The footer action may have been disabled or removed by this result.
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [complete]);
  const { counts, canCommit } = summarizeImport(rows, allowPartial);
  const statuses = { create: t("New records"), update: t("Updates"), success: t(complete ? "Succeeded" : "Passed"), skip: t("Skipped"), error: t("Errors") };
  const keys: ImportRow["status"][] = combinedResults ? ["success", "skip", "error"] : ["create", "update", "skip", "error"];
  const issues = rows.filter(row => row.status === "error");
  const display = issues.length ? issues : rows;
  return <section data-slot="import-report" className="grid min-w-0 grid-cols-1 gap-3">
    <h3 ref={heading} tabIndex={-1} className="scroll-mt-6 text-headline-medium text-text-primary outline-none">
      {t(complete ? "Import results" : "Preflight results")}
    </h3>
    <div role="status" className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(7rem,1fr))]">
      {keys.map(key =>
        <div key={key} className="grid gap-1 rounded-xl bg-background-secondary-default p-3 text-body-2-regular text-text-secondary">
          {statuses[key]}<span className="text-title-3-semibold text-text-primary">{key === "success" ? counts.success + counts.create + counts.update : counts[key]}</span>
        </div>)}
    </div>
    {complete ? <Banner tone={issues.length ? "warning" : "success"}>{t(issues.length ?
      "Import finished with errors" : "Import complete")}</Banner> :
      canCommit && issues.length ? <Banner tone="warning">{t("The file contains errors. Valid rows can still be imported.")}</Banner> :
      !canCommit && <Banner tone={issues.length ? "error" : "info"}>{t(issues.length ?
        "Fix the errors and choose the corrected file." : "No changes to import")}</Banner>}
    <ul className="divide-y divide-separator-border">
      {display.slice(0, limit).map((row, index) => <li key={index} className="grid min-w-0 grid-cols-1 gap-1 py-2 text-body-2-regular">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-text-secondary">{t("Row")} {row.row}</span>
          {row.label && <bdi className="min-w-0 flex-1 wrap-anywhere text-text-primary">{row.label}</bdi>}
          <StatusTag color={row.status === "error" ? "rose" : row.status === "skip" ? "soft" : "blue"}>{statuses[row.status]}</StatusTag>
        </div>
        {row.message && <span className="wrap-anywhere text-text-secondary">{t(row.message)}</span>}
      </li>)}
    </ul>
    {display.length > limit && <Button size="small" variant="secondary" onClick={() => show(n => n + 20)}>
      {t("Show more rows")} · {display.length - limit}
    </Button>}
  </section>;
}

export function ImportDialog<T>(props: ImportDialogProps<T>) {
  return props.isOpen ? <ImportSession key={props.scopeKey} {...props} /> : null;
}

function ImportSession<T>({ title, description, template, extensions = ["csv"], maxBytes = 1024 * 1024,
  strategies, onOpenChange, onPreview, onCommit, onRetryFailed, allowPartial, combinedResults, children }: ImportDialogProps<T>) {
  const t = useTranslate();
  const options = strategies ?? [{ id: "skip", label: t("Skip duplicates") }, { id: "update", label: t("Update duplicates") }];
  const [choice, choose] = useState<string>();
  const strategy = options.find(item => item.id === choice && !item.disabled) ?? options.find(item => !item.disabled);
  const [file, pick] = useState<File>();
  const [review, setReview] = useState<{ strategy: string; preview: ImportPreview<T> }>();
  const [result, finish] = useState<readonly ImportRow[]>();
  const { run, pending, error, setError, cancel } = useAttempt();
  const preview = review?.strategy === strategy?.id ? review?.preview : undefined;
  const committing = pending && !!preview && !result;
  const allowed = !!file && !!strategy && (!preview || summarizeImport(preview.rows, allowPartial).canCommit);
  const failed = result?.filter(row => row.status === "error") ?? [];

  function retryFailed() {
    if (!onRetryFailed || !failed.length || !preview || !strategy || pending) return;
    void run(async signal => {
      const next = await onRetryFailed(preview.payload, failed, signal);
      signal.throwIfAborted();
      if ("error" in next) return next;
      const problem = fileProblem(next, extensions, maxBytes);
      if (problem) return { error: problem };
      const checked = await onPreview({ file: next, strategy: strategy.id }, signal);
      if ("error" in checked) return checked;
      return { file: next, checked };
    }, value => {
      if ("error" in value) { setError(value.error); return; }
      pick(value.file);
      setReview({ strategy: strategy.id, preview: value.checked });
      finish(undefined);
    }, "Could not recheck failed rows.");
  }

  function select(next: File) {
    if (pending) return;
    const problem = fileProblem(next, extensions, maxBytes);
    pick(problem ? undefined : next);
    setError(problem ?? "");
    setReview(undefined);
  }

  function proceed() {
    if (!file || !strategy || !allowed || result || pending) return;
    if (preview) {
      void run(signal => onCommit(preview.payload, signal), value => {
        if ("error" in value) {
          setReview(undefined);
          setError(value.error);
        } else finish(value);
      }, "Import failed. Retry to submit the same preview.");
    } else {
      void run(signal => onPreview({ file, strategy: strategy.id }, signal), value => {
        if ("error" in value) setError(value.error);
        else setReview({ strategy: strategy.id, preview: value });
      }, "Preflight failed. Try again.");
    }
  }

  function close() {
    if (committing) return;
    cancel();
    onOpenChange(false);
  }

  return <Modal size="lg" isOpen isDismissable={!committing} isKeyboardDismissDisabled={committing}
    onOpenChange={open => { if (!open) close(); }}>
    <ModalHeader title={title ?? t("Import")} description={description} showCloseButton={!committing} />
    <ModalBody>
      <div data-slot="import-dialog" aria-busy={pending} className="grid min-w-0 grid-cols-1 gap-4">
        {result ? <Report rows={result} complete combinedResults={combinedResults} /> : <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-body-medium text-text-primary">{t("Source file")}</span>
            {template && <DownloadLink template file={template} label={t("Download template")} />}
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-3 rounded-2xl border border-dashed border-border-button-default bg-background-secondary-default p-3">
            <RiFileList3Line aria-hidden className="size-6 shrink-0 text-foreground-icon-secondary" />
            <div className="grid min-w-0 flex-1 basis-36 grid-cols-1 gap-1">
              <bdi className="wrap-anywhere text-body-medium text-text-primary">{file?.name ?? t("Choose a file")}</bdi>
              <span className="text-body-2-regular text-text-secondary">
                {file ? formatFileSize(file.size) : extensions.join(", ").toUpperCase() + " · " + t("File size limit") + " " + formatFileSize(maxBytes)}
              </span>
            </div>
            <FileTrigger acceptedFileTypes={extensions.map(ext => "." + ext)} onSelect={files => { if (files?.[0]) select(files[0]); }}>
              <Pressable isDisabled={pending}><Button size="small" disabled={pending} variant="secondary" leadingIcon={RiUpload2Line}>
                {t(file ? "Change file" : "Select file")}
              </Button></Pressable>
            </FileTrigger>
          </div>
          <CheckCard label={t("Duplicate handling")} options={options} isDisabled={pending} value={strategy?.id ?? ""}
            onChange={next => { choose(next); setReview(undefined); setError(""); }} />
          {children && <div inert={pending}>{children}</div>}
          {preview && <Report rows={preview.rows} complete={false} combinedResults={combinedResults} allowPartial={allowPartial} />}
        </>}
        {error && <Banner tone="error">{t(error)}</Banner>}
      </div>
    </ModalBody>
    <ModalFooter>
      <Button variant="secondary" disabled={committing} onClick={close}>{t(result ? "Done" : "Cancel")}</Button>
      {onRetryFailed && failed.length > 0 && <Button pending={pending} onClick={retryFailed}>
        {t(pending ? "Checking file…" : "Retry failed rows")}
      </Button>}
      {!result && <Button disabled={!allowed} pending={pending} onClick={proceed}>
        {t(pending ? (preview ? "Importing…" : "Checking file…") : preview ? "Confirm import" : "Run preflight")}
      </Button>}
    </ModalFooter>
  </Modal>;
}
