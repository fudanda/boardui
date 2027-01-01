"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { getCoreRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { RiArrowDownLine, RiArrowUpDownLine, RiArrowUpLine } from "@remixicon/react";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Empty, ErrorState, LoadingState } from "@/components/base/feedback/feedback";
import { Button } from "@/components/base/buttons/button";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { useAdaptiveLayout } from "@/components/foundations/appearance/adaptive";
import { useTableDensity } from "@/components/foundations/appearance/table-density";
import { useDirection } from "@/components/foundations/direction/direction";
import { cx } from "@/utils/cx";
import { BatchActionBar, ColumnSettings, NarrowTable, ResizableColumn, TablePagination, TableToolbar } from "./controls";
import { recoverPagerFocus } from "./pagination-focus";
import { collapsedColumns, columnOrder, pageBounds, summarize, tablePreference, tableWidths, updateSelection, type ColumnConfig, type TablePreference, type TableQuery } from "./model";

export type { TablePreference, TableQuery };

export type ProColumn<T> = ColumnConfig & {
  /** Stick consecutive trailing columns to the inline end while there is room to scroll. */
  pinEnd?: boolean;
  value?: (row: T) => string | number | null;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  summary?: "sum" | "average" | ((rows: T[]) => ReactNode);
};

export type RowSelection<T> = {
  keys: string[];
  onChange: (keys: string[]) => void;
  scope: "page" | "across";
  disabled?: (row: T) => boolean;
  label: (row: T) => string;
  actions?: (keys: string[]) => ReactNode;
};

export interface ProTableProps<T extends object> {
  label: string;
  data: T[];
  /** Set hideBelow to a pixel width on secondary columns to collapse them in smaller containers. */
  columns: ProColumn<T>[];
  getRowId: (row: T) => string;
  query: TableQuery;
  onQueryChange: (next: TableQuery) => void;
  /** Set the total only when data already contains the requested server page. */
  total?: number;
  pageSizes?: number[];
  loading?: boolean;
  error?: string;
  onRefresh?: () => void;
  filtered?: boolean;
  onReset?: () => void;
  selection?: RowSelection<T>;
  /** Render actions with the sorted rows before local pagination. Remote tables expose only the supplied page. */
  toolbar?: ReactNode | ((rows: readonly T[]) => ReactNode);
  /** A flexible search slot beside the toolbar and table controls. */
  search?: ReactNode;
  /** Reflow rows as a compact list below 640px of usable table width. */
  responsive?: boolean;
  /** Pass null when a parent already shows the same title. */
  title?: ReactNode;
  preferenceKey?: string;
  preference?: TablePreference;
  onPreferenceChange?: (value: TablePreference) => void;
  summaryScope?: "page" | "all";
  emptyAction?: ReactNode;
  scrollKey?: string;
  hierarchy?: (row: T) => { level: number; expanded?: boolean };
}

export function ProTable<T extends object>(props: ProTableProps<T>) {
  // A workspace change must never write the previous user's state into the new key.
  return <ManagedTable key={props.preferenceKey} {...props} />;
}

function ManagedTable<T extends object>({
  label, title = label, search, responsive, data, columns, getRowId, query, onQueryChange, total, pageSizes, loading, error,
  onRefresh, filtered, onReset, selection, toolbar, preferenceKey, preference, onPreferenceChange,
  summaryScope = "page", emptyAction, scrollKey, hierarchy,
}: ProTableProps<T>) {
  const t = useTranslate();
  const { compact } = useTableDensity();
  const { compactTables } = useAdaptiveLayout();
  const direction = useDirection();
  const [saved, save] = useState<Partial<TablePreference>>();
  const [ready, setReady] = useState(false);
  const storage = !preference && preferenceKey && "fanoquench-ui:table:v1:" + preferenceKey;
  useEffect(() => {
    if (storage) {
      try { save(JSON.parse(localStorage.getItem(storage) ?? "null")); } catch { /* Use defaults. */ }
    }
    setReady(true);
  }, [storage]);
  const prefs = tablePreference(columns, preference ?? saved);
  function change(next: TablePreference) {
    const clean = tablePreference(columns, next);
    save(clean);
    onPreferenceChange?.(clean);
    if (storage && ready && !preference) {
      try { localStorage.setItem(storage, JSON.stringify(clean)); } catch { /* Session-only preferences. */ }
    }
  }

  const [table, setTable] = useState<HTMLTableElement | null>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const viewport = table?.parentElement;
    if (!viewport) return;
    // clientWidth rounds up fractional panel sizes, which can create a phantom scrollbar.
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [table]);

  const remote = total != null;
  const count = total ?? data.length;
  const { page, pageSize } = pageBounds(query.page, query.pageSize, count);
  const sort = query.sort;
  const defs = useMemo(() => columns.map(c => ({ id: c.id, accessorFn: c.value, enableSorting: !!c.sortable })), [columns]);
  const model = useReactTable({
    data, getRowId, columns: defs, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(),
    manualSorting: remote, autoResetPageIndex: false, manualPagination: true,
    state: { sorting: sort ? [{ id: sort.id, desc: sort.descending }] : [] },
  });
  const sorted = model.getRowModel().rows;
  const rows = remote ? sorted : sorted.slice((page - 1) * pageSize, page * pageSize);
  const ids = rows.map(r => r.id);
  const disabled = rows.filter(r => selection?.disabled?.(r.original)).map(r => r.id);
  const available = ids.filter(id => !disabled.includes(id));
  const selected = selection ? updateSelection(selection.keys, available, [], false, selection.scope, disabled) : [];
  const onPage = selected.filter(id => available.includes(id)).length;
  const select = (keys: string[], checked: boolean) => {
    if (selection) selection.onChange(updateSelection(selected, available, keys, checked, selection.scope, disabled));
  };
  function request(next: TableQuery) {
    if (selection?.scope === "page" && selection.keys.length) selection.onChange([]);
    onQueryChange(next);
  }
  useEffect(() => {
    if (!loading && !error && (page !== query.page || pageSize !== query.pageSize)) onQueryChange({ ...query, page, pageSize });
  }, [page, pageSize, query, onQueryChange, loading, error]);

  const [revealed, setRevealed] = useState<string[]>([]);
  const collapsed = collapsedColumns(columns, prefs, width, revealed, sort?.id);
  const list = responsive && width > 0 && width < 640;
  const visible = columnOrder(prefs).filter(id => !prefs.hidden.includes(id) && !collapsed.includes(id))
    .map(id => columns.find(c => c.id === id)!);
  const checkboxWidth = selection ? 44 : 0;
  const widths = tableWidths(visible, prefs, width - checkboxWidth);
  function resize(id: string, next?: number) {
    const resized = new Set(prefs.resized);
    const sizes = { ...prefs.widths };
    if (next === undefined) {
      resized.delete(id);
      delete sizes[id];
    } else {
      resized.add(id);
      sizes[id] = next;
    }
    change({ ...prefs, widths: sizes, resized: [...resized] });
  }
  const offsets = new Map<string, CSSProperties>();
  let offset = checkboxWidth;
  let pinnedStart = checkboxWidth;
  for (const col of visible) {
    const size = widths[col.id];
    const pinned = prefs.pinned.includes(col.id) && offset + size <= width - 190;
    offsets.set(col.id, { width: size, ...(pinned && { position: "sticky", insetInlineStart: offset }) });
    if (pinned) pinnedStart = offset + size;
    offset += size;
  }
  // Respect user reordering and start pins. On narrow screens keep the middle cells reachable.
  let end = 0;
  for (let i = visible.length - 1; i >= 0; i--) {
    const col = visible[i];
    const size = widths[col.id];
    if (!col.pinEnd || prefs.pinned.includes(col.id) || pinnedStart + end + size > width - 190) break;
    offsets.set(col.id, { width: size, position: "sticky", insetInlineEnd: end });
    end += size;
  }
  const all = summaryScope === "all" && !remote;
  const summaryRows = (all ? sorted : rows).map(r => r.original);
  const summaries = visible.filter(c => c.summary);
  const density = prefs.density === "inherit" ? compactTables || compact : prefs.density === "compact";
  const populated = rows.length > 0;
  // Retry and Clear filters can disappear on the very next loading render.
  // Only recover focus lost with that action, never override a host focus change.
  const section = useRef<HTMLElement>(null);
  const pagerFocus = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (section.current) return recoverPagerFocus(section.current, pagerFocus, !!loading, !!error);
  }, [page, pageSize, count, loading, error]);
  const pendingAction = useRef<Element | null>(null);
  function runAction(action: () => void) {
    const active = section.current?.ownerDocument.activeElement;
    pendingAction.current = active && section.current?.contains(active) ? active : null;
    action();
  }
  useLayoutEffect(() => {
    const previous = pendingAction.current;
    if (!previous) return;
    const doc = previous.ownerDocument;
    if (previous.isConnected && doc.activeElement === previous) return;
    pendingAction.current = null;
    if (!previous.isConnected && doc.activeElement === doc.body) {
      section.current?.querySelector<HTMLButtonElement>("[data-table-action]")?.focus({ preventScroll: true });
    }
  }, [loading, error, filtered, populated]);
  const reset = filtered && onReset ? <Button size="small" variant="secondary" onClick={() => runAction(onReset)}>{t("Clear filters")}</Button> : emptyAction;

  return <section ref={section} aria-label={label} aria-busy={loading} data-slot="pro-table" data-table-density={prefs.density}
    onFocusCapture={({ target }) => {
      pagerFocus.current = target.closest('[data-slot="pro-table"]') === section.current &&
        target.closest('[data-slot="table-pagination"]') ? target : null;
    }}
    onBlurCapture={({ target }) => {
      // Removal fires blur before the browser detaches the node.
      if (target === pagerFocus.current) queueMicrotask(() => {
        if (target === pagerFocus.current && target.isConnected && !target.matches(":disabled") &&
          target.ownerDocument.activeElement !== target) pagerFocus.current = null;
      });
    }}
    onKeyDownCapture={event => {
      // The grid consumes arrow keys in capture phase. Resize handles own only horizontal arrows.
      const id = (event.target as HTMLElement).dataset.resize;
      if (!id || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      event.stopPropagation();
      const step = (event.key === "ArrowRight") === (direction === "ltr") ? 8 : -8;
      resize(id, widths[id] + step);
    }}
    className="min-w-0 overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
    <TableToolbar title={title} search={search} actions={typeof toolbar === "function" ? toolbar(sorted.map(row => row.original)) : toolbar}
      busy={loading} refresh={onRefresh}>
      {loading && populated && <LoadingState inline />}
      <ColumnSettings columns={columns} value={prefs} change={change} collapsed={collapsed}
        reveal={id => setRevealed(ids => ids.includes(id) ? ids : [...ids, id])}
        reset={() => { setRevealed([]); change(tablePreference(columns)); }} />
    </TableToolbar>
    {error && <ErrorState message={error} inline={populated} onRetry={onRefresh && (() => runAction(onRefresh))} />}
    {selection && selected.length > 0 && <BatchActionBar count={selected.length} scope={selection.scope}
      restricted={!!disabled.length} clear={() => selection.onChange([])}>{selection.actions?.(selected)}</BatchActionBar>}
    {!populated ? loading ? <LoadingState /> : !error && <Empty filtered={filtered} action={reset} /> :
      <NarrowTable.Provider value={!!list || (width > 0 && width < 480)}>
      <Table ref={setTable} data-layout={list ? "list" : undefined} aria-label={label} size={density ? "sm" : "md"} stickyHeader
        render={hierarchy ? props => <table {...props as ComponentProps<"table">} role="treegrid" /> : undefined}
        scrollKey={hierarchy ? scrollKey : JSON.stringify([scrollKey, page, pageSize, sort])}
        className={cx("fanoquench-ui-pro-table", prefs.striped && "fanoquench-ui-striped", prefs.bordered && "fanoquench-ui-bordered")}
        containerClassName="max-h-[min(60dvh,42rem)] overflow-y-auto"
        style={list ? undefined : { width: offset }}
        sortDescriptor={sort ? { column: sort.id, direction: sort.descending ? "descending" : "ascending" } : undefined}
        onSortChange={({ column, direction }) => request({ ...query, page: 1, sort: { id: String(column), descending: direction === "descending" } })}>
        <TableHeader>
          {selection && <TableColumn data-pinned style={list ? undefined : { width: checkboxWidth, position: "sticky", insetInlineStart: 0 }}
            textValue={t("Select current page")}>
            <Checkbox slot={null} size="sm" aria-label={t("Select current page")} isDisabled={!available.length}
              isSelected={!!available.length && onPage === available.length} isIndeterminate={onPage > 0 && onPage < available.length}
              onChange={v => select(available, v)} />
          </TableColumn>}
          {visible.map(col => {
            const Icon = sort?.id !== col.id ? RiArrowUpDownLine : sort.descending ? RiArrowDownLine : RiArrowUpLine;
            return <TableColumn key={col.id} id={col.id} isRowHeader={col === columns[0]}
              textValue={col.label} allowsSorting={col.sortable} style={list ? undefined : offsets.get(col.id)}
              data-pinned={list ? undefined : offsets.get(col.id)?.position}>
              <span className="flex items-center gap-1 pe-1">
                <span className="truncate">{col.label}</span>
                {col.sortable && <Icon className={cx("size-3.5 shrink-0", sort?.id === col.id && "text-text-primary")} aria-hidden />}
              </span>
              {!list && <ResizableColumn column={col} width={widths[col.id]} change={n => resize(col.id, n)} />}
            </TableColumn>;
          })}
        </TableHeader>
        <TableBody>
          {rows.map(({ id, original }) => <TableRow id={id} key={id} data-checked={selected.includes(id) || undefined}
            render={hierarchy ? props => {
              const state = hierarchy(original);
              return <tr {...props as ComponentProps<"tr">} aria-level={state.level} aria-expanded={state.expanded} />;
            } : undefined}>
            {selection && <TableCell data-pinned style={list ? undefined : { position: "sticky", insetInlineStart: 0 }}>
              <Checkbox slot={null} size="sm" aria-label={selection.label(original)} isSelected={selected.includes(id)}
                isDisabled={disabled.includes(id)} onChange={v => select([id], v)} />
            </TableCell>}
            {visible.map(col => <TableCell key={col.id} style={list ? undefined : offsets.get(col.id)}
              data-pinned={list ? undefined : offsets.get(col.id)?.position}
              data-field={list ? col === columns[0] ? "primary" : col.pinEnd ? "action" : "detail" : undefined}>
              {list && col !== columns[0] && !col.pinEnd &&
                <span aria-hidden className="shrink-0 text-caption-1-medium text-text-tertiary">{col.label}</span>}
              <div className="min-w-0 wrap-anywhere">{col.render ? col.render(original) : col.value?.(original) ?? "—"}</div>
            </TableCell>)}
          </TableRow>)}
        </TableBody>
      </Table>
      </NarrowTable.Provider>}
    {populated && !!summaries.length && <div className="flex flex-wrap gap-4 border-t border-border-table px-4 py-2 text-body-2-medium text-text-secondary">
      <span>{t(all ? "All results" : "Current page")}</span>
      {summaries.map(c => <span key={c.id}>{c.label} · {typeof c.summary === "function" ? c.summary(summaryRows) : <>
        {t(c.summary === "average" ? "Average" : "Sum")} {summarize(summaryRows.map(r => c.value?.(r)), c.summary!) ?? "—"}
      </>}</span>)}
    </div>}
    {!!count && !hierarchy && <TablePagination total={count} page={page} pageSize={pageSize} sizes={pageSizes}
      change={(next, size) => request({ ...query, page: next, pageSize: size })} />}
  </section>;
}
