"use client";

import { useState, type ReactNode } from "react";
import { RiArrowRightSLine, RiGridLine, RiListCheck } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Empty } from "@/components/base/feedback/feedback";
import { SearchField } from "@/components/base/search-field/search-field";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { FileGridCard, type FileActions } from "./file-items";
import { browse, toggleSelection, type BrowserState, type FileEntry } from "./model";

export type { BrowserState, FileEntry };
export const initialBrowser: BrowserState = { query: "", page: 1, view: "grid", selected: [] };

export interface FileBrowserProps extends FileActions {
  files: readonly FileEntry[];
  pageSize?: number;
  /** Control the folder, query, view, page and selection together. */
  value?: BrowserState;
  onChange?: (state: BrowserState) => void;
  selectionActions?: (selected: FileEntry[]) => ReactNode;
}

export function FileBrowser({ files, pageSize = 8, value, onChange, onPreview, selectionActions, ...actions }: FileBrowserProps) {
  const t = useTranslate();
  const [local, set] = useState(initialBrowser);
  const state = value ?? local;
  const { path, matches, rows, page, pages } = browse(files, state, pageSize);
  const selected = new Set(state.selected);
  const chosen = files.filter(file => selected.has(file.id) && file.kind !== "folder");
  function change(patch: Partial<BrowserState>) {
    const next = { ...state, page, ...patch };
    if (!value) set(next);
    onChange?.(next);
  }
  const go = (folder?: string) => change({ folder, page: 1, query: "" });
  const list = state.view === "list";
  return <section data-slot="file-browser" className="@container grid min-w-0 grid-cols-1 gap-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <nav aria-label={t("Folder path")} className="flex min-w-0 flex-wrap items-center gap-1">
        <Button variant="ghost" size="small" aria-current={!path.length ? "page" : undefined}
          onClick={() => go()}>{t("All files")}</Button>
        {path.map((entry, i) => <div key={entry.id} className="flex min-w-0 items-center gap-1">
          <RiArrowRightSLine className="size-4 shrink-0 text-foreground-icon-tertiary rtl:rotate-180" aria-hidden />
          <Button variant="ghost" size="small" className="min-w-0" aria-current={i === path.length - 1 ? "page" : undefined}
            onClick={() => go(entry.id)}><bdi className="block truncate">{entry.name}</bdi></Button>
        </div>)}
      </nav>
      <div className="flex min-w-0 flex-1 basis-64 items-center gap-1 @xl:max-w-96">
        <SearchField className="min-w-0 flex-1" aria-label={t("Search files")} clearLabel={t("Clear search")}
          placeholder={t("Search files")} value={state.query} onChange={query => change({ query, page: 1 })} />
        <Button iconOnly variant={list ? "primary" : "secondary"} aria-pressed={list} aria-label={t("List view")}
          leadingIcon={RiListCheck} onClick={() => change({ view: "list" })} />
        <Button iconOnly variant={!list ? "primary" : "secondary"} aria-pressed={!list} aria-label={t("Grid view")}
          leadingIcon={RiGridLine} onClick={() => change({ view: "grid" })} />
      </div>
    </div>
    {chosen.length > 0 && <div className="flex flex-wrap items-center gap-2 rounded-(--fanoquench-ui-control-radius) bg-background-secondary-default p-2">
      <span role="status" className="text-body-medium text-text-primary">{t("Selected files")} · {chosen.length}</span>
      {selectionActions?.(chosen)}
      <Button size="small" variant="ghost" onClick={() => change({ selected: [] })}>{t("Clear selection")}</Button>
    </div>}
    {!rows.length ? <Empty filtered={!!state.query} /> :
      <div data-view={state.view} className={cx("grid min-w-0 grid-cols-1", list ?
        "divide-y divide-separator-border rounded-(--fanoquench-ui-panel-radius) border border-border-button-default" :
        "gap-3 @sm:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4")}>
        {rows.map(file => <FileGridCard key={file.id} file={file} list={list} {...actions}
          onPreview={file.kind === "folder" ? () => go(file.id) : onPreview}
          selected={selected.has(file.id)} onSelect={file.kind === "folder" ? undefined :
            () => change({ selected: toggleSelection(state.selected, file.id) })} />)}
      </div>}
    <div className="flex flex-wrap items-center justify-between gap-2 text-body-2-regular text-text-secondary">
      <span role="status">{t("Items")} · {matches.length}</span>
      {pages > 1 && <div className="flex flex-wrap items-center gap-2">
        <Button size="small" variant="secondary" disabled={page === 1} onClick={() => change({ page: page - 1 })}>{t("Previous")}</Button>
        <bdi>{page} / {pages}</bdi>
        <Button size="small" variant="secondary" disabled={page === pages} onClick={() => change({ page: page + 1 })}>{t("Next")}</Button>
      </div>}
    </div>
  </section>;
}
