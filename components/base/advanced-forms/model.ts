export interface CascadeNode {
  id: string;
  label: string;
  children?: readonly CascadeNode[];
  hasChildren?: boolean;
  disabled?: boolean;
}

export type CascadePath = readonly CascadeNode[];

export function cascadeIndex(options: readonly CascadeNode[], loaded: ReadonlyMap<string, readonly CascadeNode[]>) {
  const paths = new Map<string, CascadePath>();
  const children = (node: CascadeNode) => node.children ?? loaded.get(node.id);
  function visit(nodes: readonly CascadeNode[], path: CascadePath) {
    for (const node of nodes) {
      if (!node.id || paths.has(node.id)) throw new Error("Cascader requires globally unique ids: " + node.id);
      const next = [...path, node];
      paths.set(node.id, next);
      visit(children(node) ?? [], next);
    }
  }
  visit(options, []);
  return { paths, children };
}

export function matchPaths(paths: ReadonlyMap<string, CascadePath>, query: string) {
  const keywords = query.trim().toLowerCase().split(/\s+/);
  return [...paths.values()].filter(path => {
    const text = path.map(node => node.label.toLowerCase()).join(" ");
    return keywords.every(word => text.includes(word));
  });
}

export function toggleLeaf(ids: readonly string[], id: string) {
  return ids.includes(id) ? ids.filter(key => key !== id) : [...ids, id];
}

export type StepCheck<T> = (values: T) => string | undefined | Promise<string | undefined>;

export async function checkSteps<T>(checks: readonly (StepCheck<T> | undefined)[], current: number, values: T) {
  const first = current === checks.length - 1 ? 0 : current;
  for (let i = first; i <= current; i++) {
    const error = await checks[i]?.(values);
    if (error) return { index: i, error };
  }
}
