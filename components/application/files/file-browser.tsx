"use client";

import { useState, type ReactNode } from "react";
import { RiArrowRightSLine, RiGridLine, RiListCheck } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Empty, ErrorState, LoadingState } from "@/components/base/feedback/feedback";
import { SearchField } from "@/components/base/search-field/search-field";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { FileGridCard, type FileActions } from "./file-items";
import { browse, remotePage, type RemotePage, toggleSelection, type BrowserState, type FileEntry } from "./model";

export type { BrowserState, FileEntry };
export const initialBrowser: BrowserState = { query: "", page: 1, view: "grid", selected: [] };

export interface FileBrowserProps extends FileActions {
  files: readonly FileEntry[];
  pageSize?: number;
  /** Omit for the bundled in-memory browser. The host controls ordering and fetches the page. */
  remote?: RemotePage;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  /** Applied by the host when remote filters live outside this browser. */
  filtered?: boolean;
  /** Actions come from the host so empty folders never imply write permission. */
  emptyState?: { title?: ReactNode; description?: ReactNode; action?: ReactNode };
  hideSearch?: boolean;
  lockView?: boolean;
  selectable?: boolean;
  toolbar?: ReactNode;
  /** If provided, this replaces every file action. Folder navigation remains available. */
  actionsFor?: (file: FileEntry) => FileActions;
  /** Control the folder, query, view, page and selection together. */
  value?: BrowserState;
  onChange?: (state: BrowserState) => void;
  selectionActions?: (selected: FileEntry[]) => ReactNode;
}

export function FileBrowser({ files, pageSize = 8, value, onChange, selectionActions,
  remote, loading, error, onRetry, filtered, emptyState, hideSearch, lockView, selectable = true, toolbar, actionsFor, ...actions }: FileBrowserProps) {
  const t = useTranslate();
  const [local, set] = useState(initialBrowser);
  const state = value ?? local;
  const result = remote ? remotePage(files, state, pageSize, remote) : browse(files, state, pageSize);
  const { path, rows, page, pages } = result;
  const total = "total" in result ? result.total : result.matches.length;
  const ready = !error && !loading;
  const selected = new Set(state.selected);
  const chosen = selectable && ready ? files.filter(file => selected.has(file.id) && file.kind !== "folder") : [];
  function change(patch: Partial<BrowserState>) {
    const resetSelection = remote && ("folder" in patch || "query" in patch || "page" in patch);
    const next = { ...state, page, ...(resetSelection && { selected: [] }), ...patch };
    if (!value) set(next);
    onChange?.(next);
  }
  const go = (folder?: string) => change({ folder, page: 1, query: "" });
  const emptyRoot = ready && total === 0 && !path.length && !state.folder && !rows.length;
  const list = state.view === "list";
  return <section data-slot="file-browser" aria-busy={!!loading} className="@container grid min-w-0 grid-cols-1 gap-4">
    {!(emptyRoot && hideSearch && !toolbar) && <div className="flex flex-wrap items-center justify-between gap-2">
      <nav aria-label={t("Folder path")} className="flex min-w-0 flex-wrap items-center gap-1">
        <Button variant="ghost" size="small" aria-current={!path.length ? "page" : undefined}
          onClick={() => go()}>{t("All files")}</Button>
        {path.map((entry, i) => <div key={entry.id} className="flex min-w-0 items-center gap-1">
          <RiArrowRightSLine className="size-4 shrink-0 text-foreground-icon-tertiary rtl:rotate-180" aria-hidden />
          <Button variant="ghost" size="small" className="min-w-0" aria-current={i === path.length - 1 ? "page" : undefined}
            onClick={() => go(entry.id)}><bdi className="block truncate">{entry.name}</bdi></Button>
        </div>)}
      </nav>
      {toolbar}
      {(!hideSearch || !lockView) && <div className={cx("flex min-w-0 items-center gap-1", !hideSearch && "flex-1 basis-64 @xl:max-w-96")}>
        {!hideSearch && <SearchField maxLength={remote ? 100 : undefined} className="min-w-0 flex-1" aria-label={t("Search files")} clearLabel={t("Clear search")}
          placeholder={t("Search files")} value={state.query} onChange={query => change({ query, page: 1 })} />}
        {!lockView && <>
        <Button iconOnly variant={list ? "primary" : "secondary"} aria-pressed={list} aria-label={t("List view")}
          leadingIcon={RiListCheck} onClick={() => change({ view: "list" })} />
        <Button iconOnly variant={!list ? "primary" : "secondary"} aria-pressed={!list} aria-label={t("Grid view")}
          leadingIcon={RiGridLine} onClick={() => change({ view: "grid" })} />
        </>}
      </div>}
    </div>}
    {chosen.length > 0 && <div className="flex flex-wrap items-center gap-2 rounded-(--fanoquench-ui-control-radius) bg-background-secondary-default p-2">
      <span role="status" className="text-body-medium text-text-primary">{t("Selected files")} · {chosen.length}</span>
      {selectionActions?.(chosen)}
      <Button size="small" variant="ghost" onClick={() => change({ selected: [] })}>{t("Clear selection")}</Button>
    </div>}
    {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={onRetry} /> : !rows.length ? <Empty {...emptyState}
      filtered={filtered ?? !!state.query.trim()}
      action={emptyState?.action ?? (!hideSearch && state.query.trim() ?
        <Button size="small" variant="secondary" onClick={() => change({ query: "", page: 1 })}>{t("Clear search")}</Button> : undefined)} /> :
      <div data-view={state.view} className={cx("grid min-w-0 grid-cols-1", list ?
        "divide-y divide-separator-border rounded-(--fanoquench-ui-panel-radius) border border-border-button-default" :
        "gap-3 @sm:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4")}>
        {rows.map(file => <FileGridCard key={file.id} file={file} list={list}
          {...(file.kind === "folder" ? { onPreview: () => go(file.id) } : actionsFor ? actionsFor(file) : actions)}
          selected={selected.has(file.id)} onSelect={!selectable || file.kind === "folder" ? undefined :
            () => change({ selected: toggleSelection(state.selected, file.id) })} />)}
      </div>}
    {ready && !emptyRoot && <div className="flex flex-wrap items-center justify-between gap-2 text-body-2-regular text-text-secondary">
      <span role="status">{t("Items")} · {total}</span>
      {pages > 1 && <div className="flex flex-wrap items-center gap-2">
        <Button size="small" variant="secondary" disabled={page === 1} onClick={() => change({ page: page - 1 })}>{t("Previous")}</Button>
        <bdi>{page} / {pages}</bdi>
        <Button size="small" variant="secondary" disabled={page === pages} onClick={() => change({ page: page + 1 })}>{t("Next")}</Button>
      </div>}
    </div>}
  </section>;
}
