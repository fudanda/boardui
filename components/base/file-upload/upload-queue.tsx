"use client";

import { RiCloseLine, RiFileExcel2Line, RiFileImageLine, RiFileMusicLine, RiFilePdf2Line, RiFileTextLine,
  RiFileLine, RiFileVideoLine, RiFileZipLine, RiFolder3Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ProgressBar } from "@/components/base/progress/progress";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { fileKind, formatFileSize, type FileKind, type UploadTask } from "./file-model";

const icons = { image: RiFileImageLine, folder: RiFolder3Line, pdf: RiFilePdf2Line, text: RiFileTextLine,
  sheet: RiFileExcel2Line, archive: RiFileZipLine, audio: RiFileMusicLine, video: RiFileVideoLine, other: RiFileLine };

export function FileTypeIcon({ name, kind, className }: { name: string; kind?: FileKind; className?: string }) {
  const Icon = icons[kind ?? fileKind(name)] ?? icons.other;
  return <Icon className={cx("size-6 shrink-0 text-foreground-icon-secondary", className)} aria-hidden />;
}

export interface UploadQueueProps {
  tasks: readonly UploadTask[];
  resumable?: boolean;
  onCancel?: (id: string) => void;
  onRetry?: (id: string) => void;
  onRemove?: (id: string) => void;
}

export function UploadQueue({ tasks, resumable, onCancel, onRetry, onRemove }: UploadQueueProps) {
  const t = useTranslate();
  if (!tasks.length) return null;
  return <ul aria-label={t("Upload queue")} data-slot="upload-queue" className="grid min-w-0 grid-cols-1 divide-y divide-separator-border">
    {tasks.map(({ id, file, progress, status, error, discarding }) => <li key={id} data-status={status}
      className="grid min-w-0 grid-cols-1 gap-2 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <FileTypeIcon name={file.name} />
        <div className="grid min-w-0 flex-1 basis-28 grid-cols-1 gap-1">
          <bdi className="truncate text-body-medium text-text-primary" title={file.name}>{file.name}</bdi>
          <span role="status" className={cx("text-body-2-regular", error ? "text-text-error-primary" : "text-text-secondary")}>
            {formatFileSize(file.size)} · {discarding ? t("Discarding upload…") : error ? t(error) : status === "complete" ? t("Uploaded successfully!") :
              status === "cancelled" ? t(resumable ? "Paused" : "Cancelled") : progress + "%"}
          </span>
        </div>
        {status === "uploading" ? onCancel && <Button size="small" variant="secondary" onClick={() => onCancel(id)}>{t(resumable ? "Pause" : "Cancel")}</Button> :
          <div className="flex items-center gap-1">
            {onRetry && (status === "cancelled" || status === "failed") &&
              <Button size="small" variant="secondary" disabled={discarding} onClick={() => onRetry(id)}>{t(resumable && status === "cancelled" ? "Resume" : "Retry")}</Button>}
            {onRemove && <Button size="small" variant="ghost" iconOnly leadingIcon={RiCloseLine}
              disabled={discarding} aria-label={t(resumable && (status === "cancelled" || status === "failed") ? "Discard upload" : "Remove from queue") + " " + file.name} onClick={() => onRemove(id)} />}
          </div>}
      </div>
      {status === "uploading" && <ProgressBar aria-label={file.name} value={progress} size="sm" />}
    </li>)}
  </ul>;
}
