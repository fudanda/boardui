"use client";

import { useState, type ReactNode } from "react";
import { RiDeleteBinLine, RiDownloadLine, RiMore2Fill } from "@remixicon/react";
import { DetailPanel } from "@/components/application/configuration/details";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Dropdown, DropdownItem, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { Banner, Empty } from "@/components/base/feedback/feedback";
import { formatFileSize, type FileEntry } from "@/components/base/file-upload/file-model";
import { FileTypeIcon } from "@/components/base/file-upload/upload-queue";
import { AlertDialog } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";

export interface FileActions {
  onPreview?: (file: FileEntry) => void;
  onDetail?: (file: FileEntry) => void;
  onDownload?: (file: FileEntry) => void;
  onRemove?: (file: FileEntry) => void;
}

export function FileNameCell({ file, onPreview, hideIcon }: {
  file: FileEntry; onPreview?: FileActions["onPreview"]; hideIcon?: boolean;
}) {
  const t = useTranslate();
  const name = <bdi title={file.name} className="block min-w-0 truncate text-body-medium">{file.name}</bdi>;
  return <div data-slot="file-name-cell" className="flex min-w-0 flex-1 items-center gap-2">
    {!hideIcon && <FileTypeIcon {...file} />}
    <div className="grid min-w-0 grid-cols-1 gap-0.5 text-text-primary">
      {onPreview ? <Button size="small" variant="ghost" className="h-auto min-w-0 justify-start bg-transparent px-0 py-0 text-start text-text-primary hover:text-accent-500 [&>[data-slot=button-label]]:max-w-full [&>[data-slot=button-label]]:min-w-0"
        onClick={() => onPreview(file)}>{name}</Button> : name}
      <span className="truncate text-body-2-regular text-text-tertiary">{file.kind === "folder" ? t("Folder") :
        file.size == null ? t("Size unknown") : formatFileSize(file.size)}</span>
    </div>
  </div>;
}

export interface FileGridCardProps extends FileActions {
  file: FileEntry;
  selected?: boolean;
  onSelect?: (selected: boolean) => void;
  list?: boolean;
}

export function FileGridCard({ file, selected, onSelect, onDetail, onPreview, onDownload, onRemove, list }: FileGridCardProps) {
  const t = useTranslate();
  const [failed, fail] = useState<string>();
  const [open, show] = useState(false);
  const src = !file.expired && (file.thumbnail || (file.kind === "image" ? file.url : undefined));
  const canDownload = onDownload && !file.expired && file.kind !== "folder";
  const canRemove = onRemove && file.kind !== "folder";
  const menu = !!(onDetail || canDownload || onPreview || canRemove);
  const thumbnail = src && src !== failed ?
    <img src={src} alt="" className="size-full object-cover" onError={() => fail(src)} /> :
    <FileTypeIcon {...file} className={cx("size-12", file.kind === "folder" && "text-accent-500")} />;
  return <article data-slot="file-card" data-selected={!!selected}
    onContextMenu={event => { if (menu) { event.preventDefault(); show(true); } }}
    className={cx("min-w-0 overflow-hidden bg-background-primary-default", !list && "rounded-[var(--fanoquench-ui-panel-radius,var(--radius-2xl))] border",
      selected ? "border-accent-500 bg-background-secondary-default" : "border-border-button-default")}>
    {!list && (onPreview ? <Button variant="ghost" aria-label={t(file.kind === "folder" ? "Open folder" : "Preview") + " " + file.name}
      className="flex h-32 w-full overflow-hidden rounded-none bg-background-secondary-default p-0 focus-visible:ring-inset [&>[data-slot=button-label]]:grid [&>[data-slot=button-label]]:size-full [&>[data-slot=button-label]]:place-items-center [&>[data-slot=button-label]]:p-0"
      onClick={() => onPreview(file)}>{thumbnail}</Button> :
      <div className="flex h-32 items-center justify-center bg-background-secondary-default">{thumbnail}</div>)}
    <div className="flex min-w-0 items-center gap-2 p-3">
      {onSelect && <Checkbox aria-label={t("Select") + " " + file.name} isSelected={!!selected} onChange={onSelect} />}
      <FileNameCell file={file} onPreview={onPreview} hideIcon={!list} />
      {list && <span className="hidden text-body-2-regular text-text-secondary @2xl:block">{file.modified}</span>}
      {menu && <Dropdown isOpen={open} onOpenChange={show}>
        <DropdownTrigger aria-label={t("File actions") + " " + file.name}
          className="flex size-8 shrink-0 items-center justify-center rounded-(--fanoquench-ui-control-radius) text-foreground-icon-secondary hover:bg-background-secondary-hover">
          <RiMore2Fill aria-hidden className="size-5" />
        </DropdownTrigger>
        <DropdownPopover aria-label={t("File actions")} placement="bottom end" variant="compact" className="w-44">
          {onPreview && <DropdownItem onSelect={() => { show(false); onPreview(file); }}>{t(file.kind === "folder" ? "Open folder" : "Preview")}</DropdownItem>}
          {onDetail && <DropdownItem onSelect={() => { show(false); onDetail(file); }}>{t("File details")}</DropdownItem>}
          {canDownload && <DropdownItem onSelect={() => { show(false); onDownload(file); }}>{t("Download")}</DropdownItem>}
          {canRemove && <DropdownItem onSelect={() => { show(false); onRemove(file); }}>{t("Delete file")}</DropdownItem>}
        </DropdownPopover>
      </Dropdown>}
    </div>
  </article>;
}

export function FileAttachment({ files, onPreview, onDownload, onRemove, readOnly }: FileActions & {
  files: readonly FileEntry[]; onRemove?: (file: FileEntry) => void | Promise<void>; readOnly?: boolean;
}) {
  const t = useTranslate();
  const [target, select] = useState<string>();
  const [failed, fail] = useState(false);
  const current = files.find(file => file.id === target);
  return <div data-slot="file-attachment" className="min-w-0 divide-y divide-separator-border">
    {!files.length && <Empty title={t("No attachments")} />}
    {files.map(file => <div key={file.id} className="flex min-w-0 items-center gap-1 py-2">
      <FileNameCell file={file} onPreview={onPreview} />
      {onDownload && !file.expired && <Button size="small" iconOnly leadingIcon={RiDownloadLine} variant="ghost"
        aria-label={t("Download") + " " + file.name} onClick={() => onDownload(file)} />}
      {onRemove && !readOnly && <Button size="small" iconOnly leadingIcon={RiDeleteBinLine} variant="ghost"
        aria-label={t("Remove attachment") + " " + file.name} onClick={() => { fail(false); select(file.id); }} />}
    </div>)}
    {current && onRemove && !readOnly && <AlertDialog isOpen onOpenChange={open => { if (!open) select(undefined); }}
      title={t("Remove attachment?")} description={<bdi className="wrap-anywhere">{current.name}</bdi>}
      confirmLabel={t("Remove")} cancelLabel={t("Cancel")} onConfirm={() => onRemove(current)} onConfirmError={() => fail(true)}>
      {failed && <Banner tone="error">{t("Could not remove attachment")}</Banner>}
    </AlertDialog>}
  </div>;
}

export function FileDetail({ file, onClose, relations, onDownload, onPreview, onRemove, children }: FileActions & {
  file?: FileEntry; onClose: () => void; relations?: ReactNode; children?: ReactNode;
}) {
  const t = useTranslate();
  if (!file) return null;
  return <DetailPanel title={t("File details")} isOpen onOpenChange={open => { if (!open) onClose(); }}>
    <FileNameCell file={file} />
    <dl className="grid min-w-0 grid-cols-1 gap-3">
      {[[t("File type"), file.kind === "folder" ? t("Folder") : file.name.includes(".") ? file.name.split(".").pop()?.toUpperCase() : t("Other")],
        [t("Owner"), file.owner], [t("Last modified"), file.modified], [t("Related records"), relations]].map(([label, value]) =>
        value && <div key={String(label)} className="flex flex-wrap justify-between gap-2 text-body-regular text-text-secondary">
          <dt>{label}</dt><dd className="min-w-0 wrap-anywhere text-text-primary">{value}</dd>
        </div>)}
    </dl>
    {file.expired && <Banner tone="warning">{t("File access expired")}</Banner>}
    <div className="flex flex-wrap gap-2">
      {onPreview && <Button onClick={() => onPreview(file)}>{t(file.kind === "folder" ? "Open folder" : "Preview")}</Button>}
      {!file.expired && onDownload && file.kind !== "folder" && <Button variant="secondary" leadingIcon={RiDownloadLine}
        onClick={() => onDownload(file)}>{t("Download")}</Button>}
      {onRemove && file.kind !== "folder" && <Button variant="secondary" leadingIcon={RiDeleteBinLine} onClick={() => onRemove(file)}>{t("Delete file")}</Button>}
      {children}
    </div>
  </DetailPanel>;
}
