import type { TreeIndex, TreeNode } from "@/components/base/tree-view/model";

export type Option = Pick<TreeNode, "id" | "label" | "disabled" | "disabledReason" | "keywords">;
export type Selection = {
  label: string;
  value: readonly string[];
  onChange: (keys: string[]) => void;
  isReadOnly?: boolean;
};

export function matches(item: Option, query: string) {
  const term = query.trim().toLowerCase();
  return [item.label, item.id, item.keywords].some(text => text?.toLowerCase().includes(term));
}

// Only explicit, editable keys in the given set may change. Keep unknown or locked grants.
export function changeSelection(value: readonly string[], rows: readonly Option[], checked: boolean) {
  const next = new Set(value);
  for (const row of rows) {
    if (row.disabled) continue;
    if (checked) next.add(row.id);
    else next.delete(row.id);
  }
  return [...next];
}

export function scopedDepartments<T extends TreeNode>(tree: TreeIndex<T>, roots?: readonly string[]) {
  if (!roots) return tree.order;
  const allowed = new Set(roots);
  const result: T[] = [];
  for (const row of tree.order) {
    if (row.parentId && allowed.has(row.parentId) && tree.byId.has(row.parentId)) {
      allowed.add(row.id);
      result.push(row);
    } else if (allowed.has(row.id)) result.push({ ...row, parentId: null });
  }
  return result;
}

export type ScopeValue = { mode: string; departments?: string[] } | null;

// A parent is fully checked only if its own grant and every child are present.
// Visual aggregation must never manufacture a menu ID for an existing button grant.
export function partialGrants(tree: TreeIndex<TreeNode>, keys: readonly string[]) {
  const selected = new Set(keys);
  const partial = new Set<string>();
  for (let i = tree.order.length - 1; i >= 0; i--) {
    const id = tree.order[i].id;
    const children = tree.children.get(id) ?? [];
    // A locked grant still contributes to its ancestors. A locked, absent grant
    // must not keep an otherwise complete branch permanently indeterminate.
    if (children.some(child => partial.has(child.id) ||
      (selected.has(child.id) ? !selected.has(id) : !child.disabled && selected.has(id)))) partial.add(id);
  }
  return partial;
}

export type GrantRule = (input: {
  tree: TreeIndex<TreeNode>; id: string; checked: boolean; value: readonly string[];
}) => readonly string[];

export function toggleGrant(tree: TreeIndex<TreeNode>, value: readonly string[], id: string, checked: boolean,
  cascade: boolean, rule?: GrantRule) {
  const row = tree.byId.get(id);
  if (!row || row.disabled) return [...value];
  if (rule) {
    const requested = new Set(rule({ tree, id, checked, value: [...value] }));
    const allowed = tree.order.filter(item => !item.disabled);
    return changeSelection(changeSelection(value, allowed.filter(item => !requested.has(item.id)), false),
      allowed.filter(item => requested.has(item.id)), true);
  }
  const rows = [row];
  if (cascade) {
    for (let i = 0; i < rows.length; i++) {
      for (const child of tree.children.get(rows[i].id) ?? []) if (!child.disabled) rows.push(child);
    }
  }
  return changeSelection(value, rows, checked);
}
