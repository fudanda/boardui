"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { RiArrowDownLine, RiArrowUpLine, RiPushpinLine, RiRefreshLine, RiSettings4Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ActionMenu, type Action } from "@/components/base/buttons/action-menu";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Pagination } from "@/components/base/pagination/pagination";
import { NumberField } from "@/components/base/number-field/number-field";
import { Select, SelectItem } from "@/components/base/select/select";
import { useDirection } from "@/components/foundations/direction/direction";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { tableDensities } from "@/components/foundations/appearance/table-density";
import { cx } from "@/utils/cx";
import { clampWidth, columnOrder, pageBounds, type ColumnConfig, type TablePreference } from "./model";

export function TableToolbar({ title, search, actions, children, refresh, busy }: {
  title?: ReactNode; search?: ReactNode; actions?: ReactNode; children?: ReactNode; refresh?: () => void; busy?: boolean;
}) {
  const t = useTranslate();
  return <div data-slot="table-toolbar" className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
    {title != null && <div className="flex min-w-0 flex-wrap items-center gap-2 text-headline-medium text-text-primary">{title}</div>}
    {search != null && <div data-slot="table-search" className="min-w-0 flex-[1_1_12rem] has-[[role=search]]:basis-80">{search}</div>}
    <div className="ms-auto flex min-w-0 max-w-full flex-wrap items-center justify-end gap-2">
      {actions}
      {refresh && <Button data-table-action="refresh" size="small" variant="secondary" pending={busy} leadingIcon={RiRefreshLine}
        iconOnly aria-label={t("Refresh")} onClick={refresh} />}
      {children}
    </div>
  </div>;
}

export const NarrowTable = createContext(false);

export function TableActions({ actions, label, visible = 1 }: { actions: Action[]; label: string; visible?: number }) {
  const narrow = useContext(NarrowTable);
  const limit = narrow && actions.length > 1 ? 0 : Math.max(0, visible);
  return <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap items-center gap-1">
    {actions.slice(0, limit).map(a => <Button key={a.id} size="xs" variant="ghost" onClick={a.run}
      disabled={!!a.disabledReason} title={a.disabledReason} className={cx(a.danger && "text-text-error-primary")}>{a.label}</Button>)}
    <ActionMenu actions={actions.slice(limit)} label={label} />
  </div>;
}

export function BatchActionBar({ count, scope, clear, children, restricted }: {
  count: number; scope: "page" | "across"; clear: () => void; children?: ReactNode; restricted: boolean;
}) {
  const t = useTranslate();
  return <div className="flex flex-wrap items-center gap-2 border-t border-separator-border bg-background-secondary-default px-4 py-2 text-body-2-medium text-text-primary">
    <span aria-live="polite">{t("Selected")} {count} · {t(scope === "across" ? "Across pages" : "Current page")}</span>
    {restricted && <span className="text-text-secondary">{t("Restricted rows excluded")}</span>}
    {children}
    <Button className="ms-auto" size="xs" variant="ghost" onClick={clear}>{t("Clear selection")}</Button>
  </div>;
}

export function ColumnSettings({ columns, value, change, reset, collapsed = [], reveal }: {
  columns: readonly ColumnConfig[]; value: TablePreference;
  collapsed?: readonly string[]; reveal?: (id: string) => void;
  change: (next: TablePreference) => void; reset: () => void;
}) {
  const t = useTranslate();
  const [open, setOpen] = useState(false);
  const displayed = columnOrder(value);
  function move(id: string, neighbor: string) {
    const order = [...value.order];
    const from = order.indexOf(id);
    const to = order.indexOf(neighbor);
    [order[from], order[to]] = [order[to], order[from]];
    change({ ...value, order });
  }
  function toggle(key: "hidden" | "pinned", id: string) {
    if (key === "hidden" && collapsed.includes(id)) {
      reveal?.(id);
      return;
    }
    const prev = value[key];
    if (key === "hidden" && prev.includes(id)) reveal?.(id);
    change({ ...value, [key]: prev.includes(id) ? prev.filter(k => k !== id) : [...prev, id] });
  }
  return <>
    <Button data-table-action="settings" size="small" iconOnly leadingIcon={RiSettings4Line} variant="secondary" aria-label={t("Table settings")}
      onClick={() => setOpen(true)} />
    <Modal size="sm" isOpen={open} onOpenChange={setOpen}>
      <ModalHeader title={t("Table settings")} />
      <ModalBody>
        <div className="grid min-w-0 gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Select size="sm" aria-label={t("Table density")} selectedKey={value.density}
              onSelectionChange={key => {
                const option = tableDensities.find(item => key === item.id);
                if (option) change({ ...value, density: option.id });
              }}>
              {tableDensities.map(d => <SelectItem key={d.id} id={d.id}>{t(d.label)}</SelectItem>)}
            </Select>
            <Checkbox size="sm" isSelected={value.striped} onChange={striped => change({ ...value, striped })}>{t("Striped rows")}</Checkbox>
            <Checkbox size="sm" isSelected={value.bordered} onChange={bordered => change({ ...value, bordered })}>{t("Cell borders")}</Checkbox>
          </div>
          <div className="grid divide-y divide-separator-border">
            {displayed.map((id, i) => {
              const column = columns.find(c => c.id === id)!;
              const pinned = value.pinned.includes(id);
              return <div key={id} className="flex items-center gap-1 py-1">
                <Checkbox className="me-auto" isSelected={!value.hidden.includes(id) && !collapsed.includes(id)} isDisabled={column === columns[0] || column.required}
                  onChange={() => toggle("hidden", id)}>{column.label}</Checkbox>
                <Button size="xs" variant={pinned ? "primary" : "ghost"} iconOnly leadingIcon={RiPushpinLine}
                  aria-pressed={pinned} aria-label={t("Pin column") + " " + column.label} onClick={() => toggle("pinned", id)} />
                <Button size="xs" variant="ghost" iconOnly leadingIcon={RiArrowUpLine} disabled={i === 0 || i === value.pinned.length}
                  aria-label={t("Move up") + " " + column.label} onClick={() => move(id, displayed[i - 1])} />
                <Button size="xs" variant="ghost" iconOnly leadingIcon={RiArrowDownLine} disabled={i === displayed.length - 1 || i === value.pinned.length - 1}
                  aria-label={t("Move down") + " " + column.label} onClick={() => move(id, displayed[i + 1])} />
              </div>;
            })}
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={reset}>{t("Restore defaults")}</Button>
        <Button onClick={() => setOpen(false)}>{t("Done")}</Button>
      </ModalFooter>
    </Modal>
  </>;
}

export function ResizableColumn({ column, width, change }: { column: ColumnConfig; width: number; change: (width?: number) => void }) {
  const t = useTranslate();
  const sign = useDirection() === "rtl" ? -1 : 1;
  const drag = useRef<{ x: number; start: number } | null>(null);
  const resize = (n: number) => change(clampWidth(column, n));
  return <span role="separator" tabIndex={0} data-resize={column.id} aria-orientation="vertical" aria-label={t("Resize column") + " " + column.label}
    aria-valuenow={width} aria-valuemin={clampWidth(column, 0)} aria-valuemax={clampWidth(column, Infinity)}
    className="absolute inset-y-1 end-0 z-10 w-2 touch-none cursor-col-resize border-e border-border-table outline-none hover:border-accent-500 focus-visible:bg-accent-200"
    onClick={e => e.stopPropagation()} onDoubleClick={() => change()}
    onPointerDown={e => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, start: width };
    }}
    onPointerMove={e => {
      if (drag.current) resize(drag.current.start + (e.clientX - drag.current.x) * sign);
    }}
    onLostPointerCapture={() => drag.current = null} />;
}

export function TablePagination({ total, page, pageSize, sizes = [10, 20, 50], change }: {
  total: number; page: number; pageSize: number; sizes?: readonly number[]; change: (page: number, pageSize: number) => void;
}) {
  const t = useTranslate();
  const [jump, setJump] = useState(NaN);
  const { pages } = pageBounds(page, pageSize, total);
  return <div data-slot="table-pagination" className="flex flex-wrap items-center justify-between gap-2 border-t border-separator-border px-4 py-3 text-body-2-regular text-text-secondary">
    <div className="flex items-center gap-2">
      <span>{t("Total")} {total}</span>
      <Select aria-label={t("Rows per page")} size="sm" selectedKey={pageSize}
        onSelectionChange={key => { if (key) change(1, Number(key)); }}>
        {Array.from(new Set([...sizes, pageSize])).map(n => <SelectItem key={n} id={n}>{n + " " + t("per page")}</SelectItem>)}
      </Select>
    </div>
    {pages > 1 && <>
      <div className="min-w-0 flex-[1_1_18rem]">
        <Pagination page={page} totalPages={pages} onChange={n => change(n, pageSize)} />
      </div>
      <div className="flex items-center gap-1">
        <NumberField hideSteppers className="w-16" aria-label={t("Jump to page")} placeholder={String(page)} size="small"
          value={jump} onChange={setJump} minValue={1} maxValue={pages} step={1} />
        <Button size="small" variant="secondary" onClick={() => {
          if (Number.isFinite(jump)) change(pageBounds(jump, pageSize, total).page, pageSize);
          setJump(NaN);
        }}>{t("Go")}</Button>
      </div>
    </>}
  </div>;
}
