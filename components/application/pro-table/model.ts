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
  pinned?: boolean;
};

export type TablePreference = {
  order: string[];
  hidden: string[];
  pinned: string[];
  widths: Record<string, number>;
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
  return {
    order: [...order, ...ids.filter(id => !order.includes(id))],
    hidden: columns.filter((c, i) => i > 0 && !c.required && hidden.includes(c.id)).map(c => c.id),
    pinned: list(raw?.pinned, columns.filter(c => c.pinned).map(c => c.id)),
    density: raw?.density === "compact" || raw?.density === "comfortable" ? raw.density : "inherit",
    striped: raw?.striped === true,
    bordered: raw?.bordered === true,
    widths,
  };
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
