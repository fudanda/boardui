"use client";

import { tableDensities, useTableDensity } from "@/components/foundations/appearance/table-density";

import { useTemplateCopy, useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useCallback, useMemo, useState } from "react";
import {
  RiArchiveLine,
  RiDeleteBin6Line,
  RiDownload2Line,
  RiEditLine,
  RiFileCopyLine,
  RiMore2Fill,
  RiSearchLine,
  RiUserLine,
} from "@remixicon/react";
import { Focusable } from "react-aria-components";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { ColumnDef, PaginationState, SortingState } from "@tanstack/react-table";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { StatusDot } from "@/components/base/badges/status-dot";
import { Button, buttonStyles } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import {
  Dropdown,
  DropdownGroup,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { Input, InputBase } from "@/components/base/input/input";
import { AlertDialog, Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { CustomerDetails } from "./customer-details";
import { Pagination } from "@/components/base/pagination/pagination";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { Select, SelectItem } from "@/components/base/select/select";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import type { SelectSize } from "@/components/base/select/select";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/base/table/table";
import type { TableSize } from "@/components/base/table/table";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { ChevronSortDown } from "@/components/foundations/icons/chevrons";
import { cx } from "@/utils/cx";
import {
  createCustomers, defaultFilters, filterCustomers, formatPrice, PRICE_BUCKETS, PRODUCTS, REGIONS,
  type Customer, type CustomerFilters,
} from "./customer-data";

/**
 * Advanced Data Table - the react-aria `Table` primitive rendered from a
 * @tanstack/react-table instance, styled to match the dashboard template's
 * customers table (node 3731:3201). TanStack owns sorting / pagination / row
 * selection; the price/product/region/search filters pre-filter the rows.
 *
 * `isLoading` swaps the body for a page of Skeleton rows: the header stays,
 * and each cell holds a placeholder the size of what lands there (checkbox,
 * avatar and name, the purchase select, the status and price chips, the date,
 * the three actions) at either density, so the rows keep their 59px / 45px
 * height and nothing moves when the data arrives. The rows then fade in.
 */

function initialsOf(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const CUSTOMERS = createCustomers(48);

export interface CustomerTableModel {
  rows: Customer[];
  filters: CustomerFilters;
  onFiltersChange: (filters: CustomerFilters) => void;
  onPurchase: (id: string, purchase: Customer["purchase"]) => void;
  onView: (customer: Customer) => void;
}

export function CustomerFilterFields({ filters, onChange, stacked = false }: {
  filters: CustomerFilters;
  onChange: (filters: CustomerFilters) => void;
  stacked?: boolean;
}) {
  const t = useTranslate();
  const inputs = [
    { key: "price", label: "Price", options: PRICE_BUCKETS },
    { key: "product", label: "Product", options: [{ id: "all", label: "All products" }, ...PRODUCTS.map(id => ({ id, label: id }))] },
    { key: "region", label: "Region", options: [{ id: "all", label: "All regions" }, ...REGIONS.map(id => ({ id, label: id }))] },
  ] as const;
  return (
    <>
      {inputs.map(({ key, label, options }) => (
        <Select key={key} aria-label={t("Filter by " + key)} label={stacked ? t(label) : undefined}
          className="shrink-0" popoverClassName="min-w-40" triggerClassName={stacked ? "w-full justify-between" : undefined}
          selectedKey={filters[key]} onSelectionChange={value => onChange({ ...filters, [key]: String(value) })}>
          {options.map(option => (
            <SelectItem key={option.id} id={option.id} textValue={t(option.label)}>{t(option.label)}</SelectItem>
          ))}
        </Select>
      ))}
      <InputBase aria-label={t("Search customers")} placeholder={t("Search customers")} leadingIcon={RiSearchLine}
        value={filters.query} onChange={event => onChange({ ...filters, query: event.target.value })}
        fieldClassName={stacked ? "w-full" : "min-w-[153px] flex-1 rounded-[var(--fanoquench-ui-search-radius,9999px)] bg-background-secondary-default sm:w-48 sm:min-w-0 sm:flex-none"}
        className="text-body-medium" />
    </>
  );
}

const PER_PAGE = 8;

/** Placeholder widths per loading row, varied a little so the rows read as
 *  data on its way rather than one stamped shape. */
const LOADING_WIDTHS = [
  { nameWidth: "w-28", statusWidth: "w-[108px]", priceWidth: "w-[57px]" },
  { nameWidth: "w-24", statusWidth: "w-[124px]", priceWidth: "w-12" },
  { nameWidth: "w-32", statusWidth: "w-[68px]", priceWidth: "w-[57px]" },
  { nameWidth: "w-[104px]", statusWidth: "w-[84px]", priceWidth: "w-11" },
  { nameWidth: "w-20", statusWidth: "w-[108px]", priceWidth: "w-[52px]" },
  { nameWidth: "w-28", statusWidth: "w-[124px]", priceWidth: "w-12" },
  { nameWidth: "w-24", statusWidth: "w-[68px]", priceWidth: "w-[57px]" },
  { nameWidth: "w-[116px]", statusWidth: "w-[84px]", priceWidth: "w-11" },
];

function PurchaseSelect({
  value,
  name,
  size = "md",
  onUpdate,
}: {
  value: Customer["purchase"];
  onUpdate?: (purchase: Customer["purchase"]) => void;
  name: string;
  size?: SelectSize;
}) {
  const t = useTranslate();
  return (
    <Select
      aria-label={t(`Purchase status for ${name}`)}
      {...(onUpdate ? { selectedKey: value } : { defaultSelectedKey: value })}
      onSelectionChange={key => {
        if (key === "completed" || key === "processing" || key === "waiting") onUpdate?.(key);
      }}
      size={size}
      className={size === "sm" ? "w-[132px]" : "w-[142px]"}
    >
      <SelectItem id="completed" textValue={t("Completed")}>
        <StatusDot color="green" />
        {t("Completed")}
      </SelectItem>
      <SelectItem id="waiting" textValue={t("Waiting")}>
        <StatusDot color="yellow" />
        {t("Waiting")}
      </SelectItem>
      <SelectItem id="processing" textValue={t("Processing")}>
        <StatusDot color="indigo" />
        {t("Processing")}
      </SelectItem>
    </Select>
  );
}

function SortChevron({ dir }: { dir: false | "asc" | "desc" }) {
  const localize = useTemplateCopy();
  return localize((
    <ChevronSortDown
      className={cx(
        "size-6 shrink-0 transition-[transform,color] duration-150",
        dir === "asc" && "rotate-180",
        dir ? "text-text-secondary" : "text-text-tertiary",
      )}
    />
  ));
}

/** Icon-only row action with a tooltip label - the icon-only `Button` (a plain
 *  `<button>`) is wrapped in `Focusable` so react-aria's `TooltipTrigger`
 *  can attach hover/focus behavior. */
function RowActionButton({
  icon,
  label,
  onClick,
}: {
  icon: typeof RiEditLine;
  label: string;
  onClick: () => void;
}) {
  const localize = useTemplateCopy();
  return localize((
    <TooltipTrigger delay={200}>
      <Focusable>
        <Button variant="secondary" iconOnly leadingIcon={icon} size="small" aria-label={label} onClick={onClick} />
      </Focusable>
      <Tooltip size="md">{label}</Tooltip>
    </TooltipTrigger>
  ));
}

const MORE_MENU_ACTIONS = [
  { icon: RiUserLine, label: "View profile" },
  { icon: RiFileCopyLine, label: "Duplicate row" },
  { icon: RiDownload2Line, label: "Download invoice" },
  { icon: RiArchiveLine, label: "Archive customer" },
] as const;

type MoreAction = typeof MORE_MENU_ACTIONS[number]["label"];
type CustomerDialog = { action: "Edit" | "Delete" | "View profile"; customer: Customer };

function CustomerEditor({ customer, close, save }: {
  customer: Customer; close: () => void; save: (name: string) => void;
}) {
  const t = useTranslate();
  const [name, change] = useState(t(customer.name));
  return <Modal isOpen size="sm" onOpenChange={open => { if (!open) close(); }}>
    <ModalHeader title={t("Edit")} description={t("Customer #" + customer.id)} />
    <form onSubmit={event => {
      event.preventDefault();
      if (name.trim()) save(name.trim() === t(customer.name) ? customer.name : name.trim());
    }}>
      <ModalBody><Input label={t("Customer name")} isRequired value={name} onChange={change} /></ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={close}>{t("Cancel")}</Button>
        <Button type="submit" disabled={!name.trim()}>{t("Save")}</Button>
      </ModalFooter>
    </form>
  </Modal>;
}

/** The "⋮" action: tooltip on hover, contextual dropdown menu on click. The
 *  trigger is styled to match the small secondary icon-only `Button` (nesting
 *  the real Button inside DropdownTrigger would nest <button>s). */
function RowMoreMenu({ name, archived, onAction }: {
  name: string; archived: boolean; onAction: (action: MoreAction) => void;
}) {
  const localize = useTemplateCopy();
  const [isOpen, setIsOpen] = useState(false);
  return localize((
    <Dropdown isOpen={isOpen} onOpenChange={setIsOpen}>
      <TooltipTrigger delay={200}>
        <DropdownTrigger
          aria-label={`More actions for ${name}`}
          className={cx(
            buttonStyles.base, buttonStyles.size.small, buttonStyles.iconOnlySize.small, buttonStyles.variant.secondary,
            "text-foreground-icon-primary transition-[background-color,border-color,box-shadow,color] duration-150 ease",
            isOpen && "border-border-button-active bg-background-primary-active",
          )}
        >
          <RiMore2Fill className={buttonStyles.icon.small} aria-hidden />
        </DropdownTrigger>
        <Tooltip size="md">More actions</Tooltip>
      </TooltipTrigger>
      <DropdownPopover aria-label={`More actions for ${name}`} placement="bottom end" className="w-[220px] p-2">
        <DropdownGroup>
          {MORE_MENU_ACTIONS.map(({ icon: Icon, label }) => (
            <DropdownItem key={label} onSelect={() => { setIsOpen(false); onAction(label); }} className="px-2 py-1.5">
              <Icon className="size-[18px] shrink-0 text-foreground-icon-secondary" aria-hidden />
              <span className="truncate text-body-medium whitespace-nowrap text-text-primary">
                {archived && label === "Archive customer" ? "Restore" : label}
              </span>
            </DropdownItem>
          ))}
        </DropdownGroup>
      </DropdownPopover>
    </Dropdown>
  ));
}

export function DataTableExample({
  showSizeToggle = true,
  pageSize = PER_PAGE,
  isLoading = false,
  model,
}: {
  /** Optional controlled query and actions for the dashboard. */
  model?: CustomerTableModel;
  /** Show the Normal / Compact density control below the table. */
  showSizeToggle?: boolean;
  /** Rows per page - the landing collage shows the 5-row crop from Figma. */
  pageSize?: number;
  /** Shows a page of Skeleton rows in place of the data, with the header in place. */
  isLoading?: boolean;
} = {}) {
  const localize = useTemplateCopy();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>(model ? {} : { "1": true, "2": true });
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize });
  const [localFilters, setLocalFilters] = useState(defaultFilters);
  const filters = model?.filters ?? localFilters;
  const setFilters = model?.onFiltersChange ?? setLocalFilters;
  const [customers, update] = useState(CUSTOMERS);
  const [dialog, show] = useState<CustomerDialog>();
  const close = () => show(undefined);
  const onView = model?.onView;
  const patch = useCallback((id: string, fields: Partial<Customer>) => {
    update(rows => rows.map(row => row.id === id ? { ...row, ...fields } : row));
  }, []);
  const changePurchase = useCallback((id: string, purchase: Customer["purchase"]) => patch(id, { purchase }), [patch]);
  const onPurchase = model?.onPurchase ?? changePurchase;
  const { density, setDensity, compact } = useTableDensity();
  const size: TableSize = compact ? "sm" : "md";
  const avatarSize = size === "sm" ? "xs" : "sm";
  // Rows fade in once data replaces the placeholders, and only then: paging
  // through loaded data stays instant.
  const [lastLoading, setLastLoading] = useState(isLoading);
  const [revealRows, setRevealRows] = useState(false);
  if (lastLoading !== isLoading) {
    setLastLoading(isLoading);
    setRevealRows(!isLoading);
  }

  const externalRows = model?.rows;
  const t = useTranslate();
  const data = useMemo(() => externalRows ?? filterCustomers(customers, filters, t), [customers, externalRows, filters, t]);
  const more = useCallback((customer: Customer, action: MoreAction) => {
    switch (action) {
      case "View profile":
        show({ action, customer });
        break;
      case "Archive customer":
        patch(customer.id, { archived: !customer.archived });
        break;
      case "Duplicate row": {
        const copy = { ...customer, id: crypto.randomUUID(), name: t(customer.name) + " (" + t("Copy") + ")" };
        update(rows => rows.flatMap(row => row.id === customer.id ? [row, copy] : [row]));
        break;
      }
      case "Download invoice": {
        const text = [t("Demo invoice only. No funds move."), t("Invoice") + " #" + customer.id,
          t(customer.name), t(customer.product), formatPrice(customer.price)].join("\n");
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
        link.download = "invoice-" + customer.id + ".txt";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        break;
      }
    }
  }, [patch, t]);
  const [previousFilters, setPreviousFilters] = useState(filters);
  if (previousFilters !== filters) {
    setPreviousFilters(filters);
    setPagination({ pageIndex: 0, pageSize });
    setRowSelection({});
  } else if (pagination.pageIndex > 0 && pagination.pageIndex * pageSize >= data.length) {
    setPagination({ pageIndex: Math.max(0, Math.ceil(data.length / pageSize) - 1), pageSize });
  }

  const columns = useMemo<ColumnDef<Customer>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Customer name",
        cell: ({ row }) => {
          const c = row.original;
          return (
            <div className="flex min-w-0 items-center gap-2">
              <Checkbox
                slot={null}
                aria-label={t(`Select ${c.name}`)}
                isSelected={row.getIsSelected()}
                onChange={(v) => row.toggleSelected(!!v)}
              />
              {c.avatar ? (
                <Avatar size={avatarSize} src={c.avatar} alt="" />
              ) : (
                <Avatar size={avatarSize} color={c.initialsColor} initials={initialsOf(c.name)} />
              )}
              <span className="truncate text-text-primary">{t(c.name)}</span>
            </div>
          );
        },
      },
      {
        id: "purchase",
        enableSorting: false,
        header: "Purchase",
        cell: ({ row }) => localize((
          <PurchaseSelect value={row.original.purchase} name={row.original.name} size={size}
            onUpdate={value => onPurchase(row.original.id, value)} />
        )),
      },
      {
        id: "status",
        enableSorting: false,
        header: "Status",
        cell: ({ row }) => localize((
          <Chip variant={size === "sm" ? "caption" : "bold"} color={row.original.archived ? "gray" : row.original.status.color}>
            {row.original.archived ? "Archived" : row.original.status.label}
          </Chip>
        )),
      },
      {
        accessorKey: "updatedTs",
        header: "Last updated",
        cell: ({ row }) => localize((
          <span className="whitespace-nowrap text-text-primary">{row.original.updated}</span>
        )),
      },
      {
        accessorKey: "price",
        header: "Price",
        cell: ({ row }) => localize((
          <Chip variant={size === "sm" ? "caption" : "subtle"} color="gray">
            {formatPrice(row.original.price)}
          </Chip>
        )),
      },
      {
        id: "actions",
        enableSorting: false,
        header: "Actions",
        cell: ({ row }) => onView ? localize((
          <Button variant="secondary" size="small" aria-label={"View " + row.original.name}
            onClick={() => onView(row.original)}>Details</Button>
        )) : localize((
          <div className="flex min-h-8 items-center justify-end gap-2.5">
            <RowActionButton icon={RiDeleteBin6Line} label="Delete" onClick={() => show({ action: "Delete", customer: row.original })} />
            <RowActionButton icon={RiEditLine} label="Edit" onClick={() => show({ action: "Edit", customer: row.original })} />
            <RowMoreMenu name={row.original.name} archived={!!row.original.archived} onAction={action => more(row.original, action)} />
          </div>
        )),
      },
    ],
    [avatarSize, size, localize, t, onView, onPurchase, more],
  );

  const table = useReactTable({
    data,
    columns,
    getRowId: (row) => row.id,
    state: { sorting, rowSelection, pagination },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableRowSelection: true,
    autoResetPageIndex: false,
  });

  const headers = table.getHeaderGroups()[0].headers;
  const rows = table.getRowModel().rows;
  const totalPages = table.getPageCount();
  const colWidths: Record<string, string> = {
    name: "w-[240px]",
    purchase: "w-[172px]",
    status: "w-[168px]",
    updatedTs: "w-[160px]",
    price: "w-[140px]",
    actions: "w-[132px]",
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
    <section data-slot="data-table"
      aria-busy={isLoading || undefined}
      className={cx(
        "flex w-full flex-col rounded-[var(--fanoquench-ui-panel-radius,var(--radius-2xl))] border border-border-table pt-2",
        totalPages > 1 ? "pb-3" : "pb-0",
      )}
    >
      {/* Toolbar */}
      <div className="flex w-full flex-col items-start gap-3 px-3 py-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col justify-center">
          <p className="text-body-medium whitespace-nowrap text-text-tertiary">{t("Total Results")}</p>
          {isLoading ? (
            <span className="flex h-5 items-center">
              <Skeleton shape="text" className="h-3.5 w-24" />
            </span>
          ) : (
            <p role="status" className="text-body-medium whitespace-nowrap text-text-primary">
              {data.length.toLocaleString("en-US")} {t(data.length === 1 ? "customer" : "customers")}
            </p>
          )}
        </div>
        <div data-slot="customer-filters" className="-mx-3 flex w-[calc(100%+1.5rem)] items-center gap-2.5 overflow-x-auto px-3 sm:mx-0 sm:w-auto sm:flex-wrap sm:justify-end sm:overflow-visible sm:px-0">
          <CustomerFilterFields filters={filters} onChange={setFilters} />
        </div>
      </div>

      {/* Table */}
      <div className="mt-2">
        <Table aria-label={t("Customers")} size={size} selectionMode="none" className="min-w-[1000px]">
          <TableHeader>
            {headers.map((header) => {
              const id = header.column.id;
              const canSort = header.column.getCanSort();
              const label = localize(flexRender(header.column.columnDef.header, header.getContext()));
              return (
                <TableColumn key={header.id} id={header.id} isRowHeader={id === "name"} className={colWidths[id]}>
                  {id === "name" ? (
                    <div className="flex items-center gap-2">
                      <Checkbox
                        slot={null}
                        aria-label={t("Select all customers on this page")}
                        isDisabled={isLoading}
                        isSelected={!isLoading && table.getIsAllPageRowsSelected()}
                        isIndeterminate={!isLoading && table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
                        onChange={(v) => table.toggleAllPageRowsSelected(!!v)}
                      />
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="flex cursor-pointer items-center gap-0.5"
                      >
                        {label}
                        <SortChevron dir={header.column.getIsSorted()} />
                      </button>
                    </div>
                  ) : canSort ? (
                    <button
                      type="button"
                      onClick={header.column.getToggleSortingHandler()}
                      className="flex cursor-pointer items-center gap-0.5"
                    >
                      {label}
                      <SortChevron dir={header.column.getIsSorted()} />
                    </button>
                  ) : (
                    label
                  )}
                </TableColumn>
              );
            })}
          </TableHeader>
          <TableBody
            renderEmptyState={() => (
              <div className="flex h-40 flex-col items-center justify-center gap-2 text-body-medium text-text-tertiary">
                {t("No customers match your filters.")}
                <Button size="small" variant="secondary" onClick={() => setFilters(defaultFilters)}>{t("Clear filters")}</Button>
              </div>
            )}
          >
            {isLoading ? LOADING_WIDTHS.slice(0, pageSize).map((widths, index) => (
              // Cells carry no ids: one shared with a column replaces that
              // column in React Aria's collection.
              <TableRow key={`loading-${index}`} id={`loading-${index}`}>
                <TableCell className={colWidths.name}>
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-4 shrink-0 rounded-sm" />
                    <Skeleton shape="circle" className={cx("shrink-0", size === "sm" ? "size-5" : "size-6")} />
                    <Skeleton shape="text" className={cx("h-3.5", widths.nameWidth)} />
                  </div>
                </TableCell>
                <TableCell className={colWidths.purchase}>
                  <Skeleton className={cx("rounded-(--fanoquench-ui-control-radius)", size === "sm" ? "h-[var(--fanoquench-ui-select-height-sm,1.75rem)] w-[132px]" : "h-[var(--fanoquench-ui-select-height,2.375rem)] w-[142px]")} />
                </TableCell>
                <TableCell className={colWidths.status}>
                  <Skeleton className={cx("h-6 rounded-md", widths.statusWidth)} />
                </TableCell>
                <TableCell className={colWidths.updatedTs}>
                  <Skeleton shape="text" className="h-3.5 w-[88px]" />
                </TableCell>
                <TableCell className={colWidths.price}>
                  <Skeleton className={cx("rounded-md", size === "sm" ? "h-6" : "h-7", widths.priceWidth)} />
                </TableCell>
                <TableCell className={colWidths.actions}>
                  <div className="flex min-h-8 items-center justify-end gap-2.5">
                    <Skeleton className="size-(--fanoquench-ui-control-height-sm) rounded-(--fanoquench-ui-control-radius-sm)" />
                    <Skeleton className="size-(--fanoquench-ui-control-height-sm) rounded-(--fanoquench-ui-control-radius-sm)" />
                    <Skeleton className="size-(--fanoquench-ui-control-height-sm) rounded-(--fanoquench-ui-control-radius-sm)" />
                  </div>
                </TableCell>
              </TableRow>
            )) : rows.map((row) => {
              const selected = row.getIsSelected();
              return (
                <TableRow
                  key={row.id}
                  id={row.id}
                  className={revealRows ? "transition-opacity duration-300 ease-out starting:opacity-0" : undefined}
                  style={
                    selected
                      ? { backgroundColor: "var(--fanoquench-ui-selected-bg, var(--color-background-secondary-default))" }
                      : undefined
                  }
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={colWidths[cell.column.id]}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Pagination footer */}
      {totalPages > 1 && (
        <div
          inert={isLoading}
          className={cx("border-t border-separator-border px-3 pt-3 transition-opacity duration-200", isLoading && "opacity-50")}
        >
          <Pagination
            page={pagination.pageIndex + 1}
            totalPages={totalPages}
            onChange={(p) => table.setPageIndex(p - 1)}
          />
        </div>
      )}
    </section>

      {dialog?.action === "View profile" && <CustomerDetails customer={dialog.customer} close={close} />}
      {dialog?.action === "Edit" && <CustomerEditor customer={dialog.customer} close={close}
        save={name => { patch(dialog.customer.id, { name }); close(); }} />}
      {dialog?.action === "Delete" && <AlertDialog isOpen title={t("Delete")} description={t(dialog.customer.name)}
        confirmLabel={t("Delete")} cancelLabel={t("Cancel")} onOpenChange={open => { if (!open) close(); }}
        onConfirm={() => {
          const { id } = dialog.customer;
          update(rows => rows.filter(row => row.id !== id));
          setRowSelection(previous => {
            const next = { ...previous };
            delete next[id];
            return next;
          });
        }} />}

      {showSizeToggle && (
        <SegmentedControl
          aria-label={t("Table density")}
          className="max-w-full flex-wrap"
          selectedKeys={[density]}
          onSelectionChange={keys => {
            const item = tableDensities.find(option => keys.has(option.id));
            if (item) setDensity(item.id);
          }}
        >
          {tableDensities.map(item => <SegmentedControlItem key={item.id} id={item.id}>{t(item.label)}</SegmentedControlItem>)}
        </SegmentedControl>
      )}
    </div>
  );
}
