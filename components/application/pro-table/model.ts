export type TableQuery = {
  page: number;
  pageSize: number;
  sort?: { id: string; descending: boolean };
};

export type ColumnConfig = {
  id: string;
  label: string;
  width?: number;
  minWidth?: number;
  required?: boolean;
  hidden?: boolean;
  /** Temporarily omit secondary columns below this many table viewport pixels. */
  hideBelow?: number;
  pinned?: boolean;
};

export type TablePreference = {
  order: string[];
  hidden: string[];
  pinned: string[];
  widths: Record<string, number>;
  /** Columns explicitly sized by the user do not absorb spare space. */
  resized?: string[];
  density: "inherit" | "compact" | "comfortable";
  bordered: boolean;
  striped: boolean;
};

export function clampWidth(column: ColumnConfig, value: number) {
  const min = Math.max(64, column.minWidth ?? 96);
  return Math.max(min, Math.min(Math.max(640, min), Math.round(value)));
}

/** Never trust persisted IDs or hide the primary column, even after a schema change. */
export function tablePreference(columns: readonly ColumnConfig[], raw?: Partial<TablePreference> | null): TablePreference {
  const ids = columns.map(c => c.id);
  const list = (value: unknown, fallback: string[]) =>
    Array.isArray(value) ? Array.from(new Set<string>(value.filter(id => ids.includes(id)))) : fallback;
  const widths: Record<string, number> = Object.create(null);
  for (const col of columns) {
    const width = raw?.widths?.[col.id];
    widths[col.id] = clampWidth(col, typeof width === "number" && Number.isFinite(width) ? width : col.width ?? 160);
  }
  const order = list(raw?.order, ids);
  const hidden = list(raw?.hidden, columns.filter(c => c.hidden).map(c => c.id));
  const resized = list(raw?.resized, columns.filter(c => widths[c.id] !== clampWidth(c, c.width ?? 160)).map(c => c.id));
  return {
    order: [...order, ...ids.filter(id => !order.includes(id))],
    hidden: columns.filter((c, i) => i > 0 && !c.required && hidden.includes(c.id)).map(c => c.id),
    pinned: list(raw?.pinned, columns.filter(c => c.pinned).map(c => c.id)),
    density: raw?.density === "compact" || raw?.density === "comfortable" ? raw.density : "inherit",
    striped: raw?.striped === true,
    bordered: raw?.bordered === true,
    widths,
    ...(resized.length && { resized }),
  };
}

/** Use the same presentation order for the settings dialog and the table. */
export function columnOrder({ order, pinned }: TablePreference) {
  const fixed = new Set(pinned);
  return [...order.filter(id => fixed.has(id)), ...order.filter(id => !fixed.has(id))];
}

/** Keep adaptive omissions separate from saved choices. A checked column is
 * revealed for this table instance without changing wider layouts. */
export function collapsedColumns(
  columns: readonly (ColumnConfig & { pinEnd?: boolean })[], prefs: TablePreference,
  width: number, revealed: readonly string[], sortId?: string,
) {
  return columns.filter((col, index) =>
    width > 0 && width < (col.hideBelow ?? 0) && index > 0 && !col.required && !col.pinEnd &&
    !prefs.pinned.includes(col.id) && !prefs.hidden.includes(col.id) &&
    col.id !== sortId && !revealed.includes(col.id)
  ).map(col => col.id);
}

export function tableWidths(columns: readonly ColumnConfig[], prefs: TablePreference, available: number) {
  available = Math.floor(available);
  const widths = { ...prefs.widths };
  let spare = available - columns.reduce((sum, col) => sum + widths[col.id], 0);
  // Keep pinned columns stable. Honour explicit widths even when every column is sized.
  const automatic = columns.filter(c => !prefs.resized?.includes(c.id));
  const scrolling = automatic.filter(c => !prefs.pinned.includes(c.id));
  const flexible = scrolling.length ? scrolling : automatic;
  // At most one spacing step per side. Never squeeze frozen actions, manually
  // resized columns or the declared minimum to force a wide table on screen.
  if (available > 0 && spare < 0 && !prefs.resized?.length) {
    const adjustable = scrolling.filter(c => !("pinEnd" in c && c.pinEnd));
    const limits = adjustable.map(c => widths[c.id] - clampWidth(c, widths[c.id] - 16));
    const capacity = limits.reduce((total, value) => total + value, 0);
    // If scrolling is unavoidable, keep readable widths rather than compressing everything.
    if (-spare > capacity) return widths;
    let remaining = Math.ceil(-spare);
    let possible = capacity;
    for (const [index, column] of adjustable.entries()) {
      if (!remaining) break;
      const shrink = Math.ceil(remaining * limits[index] / possible);
      widths[column.id] -= shrink;
      remaining -= shrink;
      possible -= limits[index];
    }
    return widths;
  }
  for (const column of flexible) {
    if (spare <= 0) break;
    const width = widths[column.id];
    const next = clampWidth(column, width + spare);
    widths[column.id] = next;
    spare -= next - width;
  }
  return widths;
}

export function pageBounds(page: number, size: number, count: number) {
  const pageSize = Math.max(1, Math.floor(size) || 1);
  const pages = Math.max(1, Math.ceil(count / pageSize));
  return { page: Math.min(pages, Math.max(1, Math.floor(page) || 1)), pages, pageSize };
}

export function updateSelection(selected: readonly string[], available: readonly string[], changed: readonly string[],
  checked: boolean, scope: "page" | "across", disabled: readonly string[] = []) {
  const next = new Set(selected.filter(id => !disabled.includes(id) && (scope === "across" || available.includes(id))));
  for (const id of changed) {
    if (checked && available.includes(id) && !disabled.includes(id)) next.add(id);
    else next.delete(id);
  }
  return [...next];
}

export function summarize(values: readonly unknown[], mode: "sum" | "average") {
  const numbers = values.filter((x): x is number => typeof x === "number" && Number.isFinite(x));
  if (!numbers.length) return null;
  const sum = numbers.reduce((n, v) => n + v, 0);
  return mode === "sum" ? sum : sum / numbers.length;
}
