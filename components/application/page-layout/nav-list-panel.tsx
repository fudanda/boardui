"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { ActionMenu, type Action } from "@/components/base/buttons/action-menu";
import { Empty, ErrorState, LoadingState } from "@/components/base/feedback/feedback";
import { SearchField } from "@/components/base/search-field/search-field";
import { Pagination } from "@/components/base/pagination/pagination";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { pageBounds } from "../pro-table/model";
import { ScrollRegion } from "./page-container";

export type NavListItem = {
  id: string;
  label: string;
  description?: string;
  keywords?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  actions?: readonly Action[];
};

export interface NavListPanelProps {
  title: string;
  items: readonly NavListItem[];
  selectedKey: string | null;
  onSelectionChange: (id: string) => void;
  searchLabel?: string;
  searchMaxLength?: number;
  onSearchSubmit?: (search: string) => void;
  pageSize?: number;
  toolbar?: ReactNode;
  filters?: ReactNode;
  total?: number;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  emptyAction?: ReactNode;
  /** Search and one-based page for a controlled list. */
  query?: { search: string; page: number };
  onQueryChange?: (next: { search: string; page: number }) => void;
}

export function NavListPanel({ title, items, selectedKey, onSelectionChange, searchLabel, pageSize = 10,
  toolbar, query, onQueryChange, filters, searchMaxLength, onSearchSubmit, total, loading, error, onRetry,
  emptyAction }: NavListPanelProps) {
  const t = useTranslate();
  const [local, setLocal] = useState({ search: "", page: 1 });
  const { search, page: requested } = query ?? local;
  const term = search.trim().toLowerCase();
  const remote = total != null;
  const filtered = !remote && term ? items.filter(item => [item.label, item.description, item.keywords]
    .some(value => value?.toLowerCase().includes(term))) : items;
  const count = total ?? filtered.length;
  const { page, pages, pageSize: size } = pageBounds(requested, pageSize, count);
  const rows = remote ? items : filtered.slice((page - 1) * size, page * size);
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => { viewport.current?.scrollTo(0, 0); }, [page, search, size]);
  useEffect(() => {
    if (remote || page === requested) return;
    if (!query) setLocal({ search, page });
    onQueryChange?.({ search, page });
  }, [page, requested, query, onQueryChange, search, remote]);
  function update(search: string, page: number) {
    if (!query) setLocal({ search, page });
    onQueryChange?.({ search, page });
  }
  return <section data-slot="nav-list-panel" aria-label={title} aria-busy={loading}
    className="flex h-full min-w-0 flex-col overflow-hidden rounded-[var(--fanoquench-ui-panel-radius,var(--radius-3xl))] border border-border-button-default bg-background-primary-default">
    <header className="grid grid-cols-1 gap-3 p-3">
      <div className="flex items-center gap-2 px-1">
        <h2 className="truncate text-headline-medium text-text-primary">{title}</h2>
        <span aria-live="polite" className="text-body-2-medium text-text-secondary">{count}</span>
        {toolbar && <div className="ms-auto">{toolbar}</div>}
      </div>
      <SearchField placeholder={searchLabel ?? t("Search")} shape="rounded" clearLabel={t("Clear search")}
        maxLength={searchMaxLength} isLoading={loading} onSubmit={onSearchSubmit} onClear={() => onSearchSubmit?.("")}
        value={search} onChange={text => update(text, 1)} />
      {filters}
    </header>
    <ScrollRegion label={title} viewportRef={viewport} className="px-2 pb-2">
      {error && <ErrorState message={error} onRetry={onRetry} inline={!!rows.length} />}
      {rows.length ? <ul className="grid grid-cols-1 gap-1">
        {rows.map(item => {
          const active = selectedKey === item.id;
          return <li key={item.id} className={cx("flex min-w-0 items-center gap-1 rounded-(--fanoquench-ui-menu-item-radius) pe-1",
            "[&_[data-slot=dropdown-trigger]]:bg-transparent [&_[data-slot=dropdown-trigger]]:text-foreground-icon-secondary [&_[data-slot=dropdown-trigger]:hover]:bg-background-secondary-hover",
            active ? "bg-[var(--fanoquench-ui-selected-bg,var(--color-tab-count-selected-background))]" : "hover:bg-background-secondary-hover")}>
            <Button variant="ghost" aria-current={active || undefined} aria-label={item.label}
              className={cx("h-auto min-w-0 flex-1 justify-start gap-2.5 bg-transparent p-2.5 text-start hover:bg-transparent focus-visible:ring-inset focus-visible:ring-offset-0 [&>[data-slot=button-label]]:contents",
                active ? "text-(--fanoquench-ui-emphasis)" : "text-text-primary")}
              onClick={() => onSelectionChange(item.id)}>
              {item.leading}
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="truncate">{item.label}</span>
                {item.description && <span className="truncate text-caption-1-medium text-text-secondary">{item.description}</span>}
              </span>
              {item.trailing}
            </Button>
            {item.actions?.length ? <ActionMenu actions={item.actions} label={t("More actions") + " · " + item.label} /> : null}
          </li>;
        })}
      </ul> : !error && (loading ? <LoadingState /> : <Empty filtered={!!term} action={emptyAction ??
        (term && <Button size="small" variant="secondary" onClick={() => {
          update("", 1);
          onSearchSubmit?.("");
        }}>{t("Clear search")}</Button>)} />)}
    </ScrollRegion>
    {pages > 1 && <footer className="border-t border-separator-border p-2">
      <Pagination page={page} totalPages={pages} onChange={n => update(search, n)} />
    </footer>}
  </section>;
}
