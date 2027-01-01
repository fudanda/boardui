export type SortableItem = {
  id: string;
  label: string;
  disabled?: boolean;
  children?: readonly SortableItem[];
};

export type SortMove = {
  id: string;
  target: string;
  position: "before" | "inside" | "after";
};

export function flatten(items: readonly SortableItem[]) {
  const result: {
    item: SortableItem;
    ancestors: string[];
    siblings: readonly SortableItem[];
    index: number;
    locked: boolean;
  }[] = [];
  const seen = new Set<string>();
  function visit(siblings: readonly SortableItem[], ancestors: string[], disabled: boolean) {
    siblings.forEach((item, index) => {
      if (seen.has(item.id)) throw new Error("Duplicate sortable id " + item.id);
      seen.add(item.id);
      const locked = disabled || !!item.disabled;
      result.push({ item, ancestors, siblings, index, locked });
      if (item.children) visit(item.children, [...ancestors, item.id], locked);
    });
  }
  visit(items, [], false);
  return result;
}

export function indexItems(rows: ReturnType<typeof flatten>) {
  return new Map(rows.map(row => [row.item.id, row]));
}

export function canPlace(index: ReturnType<typeof indexItems>, move: SortMove) {
  const from = index.get(move.id);
  const to = index.get(move.target);
  if (!from || !to || from.locked || from === to || to.ancestors.includes(move.id)) return false;
  if (move.position === "inside") {
    return !to.locked && !!to.item.children &&
      !(from.siblings === to.item.children && from.index === from.siblings.length - 1);
  }
  if (to.locked && to.ancestors.some(id => index.get(id)?.locked)) return false;
  if (from.siblings !== to.siblings) return true;
  return from.index !== to.index + (move.position === "before" ? -1 : 1);
}

export function moveItem(items: readonly SortableItem[], move: SortMove): readonly SortableItem[] {
  const rows = flatten(items);
  if (!canPlace(indexItems(rows), move)) return items;
  const source = rows.find(row => row.item.id === move.id)!.item;
  // Rebuild only the two changed paths, preserving subtree identities.
  function place(list: readonly SortableItem[]): readonly SortableItem[] {
    const next: SortableItem[] = [];
    for (const item of list) {
      if (item === source) continue;
      const isTarget = item.id === move.target;
      if (isTarget && move.position === "before") next.push(source);
      const children = isTarget && move.position === "inside"
        ? [...place(item.children ?? []), source]
        : item.children && place(item.children);
      next.push(children === item.children ? item : { ...item, children });
      if (isTarget && move.position === "after") next.push(source);
    }
    return list.length === next.length && list.every((item, index) => item === next[index]) ? list : next;
  }
  return place(items);
}

export function visibleActions(width: number, widths: number[], more: number, gap: number, limit: number) {
  const required = widths.reduce((sum, item) => sum + item, 0) + gap * Math.max(0, widths.length - 1);
  if (widths.length <= limit && required <= width) return widths.length;
  let available = width - more;
  let count = 0;
  for (const item of widths) {
    available -= item + gap;
    if (available < 0 || count >= limit) break;
    count++;
  }
  return count;
}
