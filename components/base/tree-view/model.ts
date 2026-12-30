export type TreeNode = {
  id: string;
  parentId?: string | null;
  label: string;
  keywords?: string;
  disabled?: boolean;
  disabledReason?: string;
};

export type TreeIndex<T extends TreeNode> = {
  byId: Map<string, T>;
  children: Map<string | null, T[]>;
  order: T[];
  branches: string[];
};

// Accept unsorted, flat data. Treat missing parents as roots in a partial result.
export function indexTree<T extends TreeNode>(nodes: readonly T[]): TreeIndex<T> {
  const byId = new Map<string, T>();
  const children = new Map<string | null, T[]>();
  for (const node of nodes) {
    if (!node.id || byId.has(node.id)) throw new Error("Tree IDs must be nonempty and unique: " + node.id);
    byId.set(node.id, node);
  }
  for (const node of nodes) {
    const parent = node.parentId && byId.has(node.parentId) ? node.parentId : null;
    const siblings = children.get(parent) ?? [];
    siblings.push(node);
    children.set(parent, siblings);
  }
  const order: T[] = [];
  const stack = [...(children.get(null) ?? [])].reverse();
  while (stack.length) {
    const node = stack.pop()!;
    order.push(node);
    const items = children.get(node.id) ?? [];
    for (let i = items.length - 1; i >= 0; --i) stack.push(items[i]);
  }
  if (order.length !== nodes.length) throw new Error("Circular tree parent reference");
  return { byId, children, order, branches: order.filter(node => children.has(node.id)).map(node => node.id) };
}

export function projectTree<T extends TreeNode>(tree: TreeIndex<T>, query: string, filter?: (node: T) => boolean) {
  const term = query.trim().toLowerCase();
  const included = new Set<string>();
  const matches = new Set<string>();
  const branches = new Set<string>();
  for (let i = tree.order.length - 1; i >= 0; i--) {
    const node = tree.order[i];
    if ((!term || [node.label, node.keywords, node.id].some(text => text?.toLowerCase().includes(term)))
      && (!filter || filter(node))) {
      included.add(node.id);
      matches.add(node.id);
    }
    if (included.has(node.id) && node.parentId && tree.byId.has(node.parentId)) {
      included.add(node.parentId);
      branches.add(node.parentId);
    }
  }
  return { included, matches, branches: [...branches] };
}

export function visibleRows<T extends TreeNode>(tree: TreeIndex<T>, included: Set<string>, expanded: Set<string>) {
  const levels = new Map<string, number>();
  const rows: T[] = [];
  for (const node of tree.order) {
    if (!included.has(node.id)) continue;
    const parent = node.parentId;
    if (parent && tree.byId.has(parent) && (!levels.has(parent) || !expanded.has(parent))) continue;
    levels.set(node.id, 1 + (parent ? levels.get(parent) ?? 0 : 0));
    rows.push(node);
  }
  return { levels, rows };
}

export function subtreeKeys(tree: TreeIndex<TreeNode>, id: string, skipDisabled = false) {
  const stack = [id];
  const result = new Set<string>();
  while (stack.length) {
    const key = stack.pop()!;
    const node = tree.byId.get(key);
    if (!node || (skipDisabled && node.disabled)) continue;
    result.add(key);
    for (const child of tree.children.get(key) ?? []) stack.push(child.id);
  }
  return result;
}

export type CheckState = "on" | "off" | "mixed";

// Derive presentation from the whole tree. Filtering or expanding never emits a selection.
export function checkStates(tree: TreeIndex<TreeNode>, keys: readonly string[], cascade: boolean) {
  const selected = new Set(keys);
  const states = new Map<string, CheckState>();
  for (let i = tree.order.length - 1; i >= 0; i--) {
    const node = tree.order[i];
    const own = selected.has(node.id) ? "on" : "off";
    const children = cascade && !node.disabled ? tree.children.get(node.id)?.filter(item => !item.disabled) : undefined;
    if (!children?.length) states.set(node.id, own);
    else if (children.every(item => states.get(item.id) === "on")) states.set(node.id, "on");
    else if (children.some(item => states.get(item.id) !== "off") || own === "on") states.set(node.id, "mixed");
    else states.set(node.id, "off");
  }
  return states;
}

export function toggleCheck(tree: TreeIndex<TreeNode>, keys: readonly string[], id: string, cascade: boolean) {
  const node = tree.byId.get(id);
  if (!node || node.disabled) return [...keys];
  const next = new Set(keys);
  const remove = checkStates(tree, keys, cascade).get(id) === "on";
  const affected = cascade ? subtreeKeys(tree, id, true) : [id];
  for (const key of affected) {
    if (remove) next.delete(key);
    else next.add(key);
  }
  if (cascade) {
    const states = checkStates(tree, [...next], true);
    let parent = node.parentId;
    while (parent && tree.byId.has(parent) && !tree.byId.get(parent)?.disabled) {
      if (states.get(parent) === "on") next.add(parent);
      else next.delete(parent);
      parent = tree.byId.get(parent)?.parentId;
    }
  }
  return [...next];
}
