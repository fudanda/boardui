"use client";

import { useMemo, useState } from "react";
import { indexTree, projectTree, type TreeNode } from "./model";

export interface ExpansionProps {
  expandedKeys?: readonly string[];
  defaultExpandedKeys?: readonly string[];
  onExpandedChange?: (ids: string[]) => void;
}

// Search has its own temporary expansion so clearing a filter restores the user's branches.
export function useTree<T extends TreeNode>(nodes: readonly T[], query: string, options: ExpansionProps,
  filter?: (node: T) => boolean, filterKey = "") {
  const tree = useMemo(() => indexTree(nodes), [nodes]);
  const view = useMemo(() => projectTree(tree, query, filter), [tree, query, filter]);
  const [manual, setManual] = useState<readonly string[]>(options.defaultExpandedKeys ?? []);
  const [temporary, setTemporary] = useState<{ key: string; ids: string[] }>();
  const searching = !!query.trim() || !!filter;
  const key = JSON.stringify([query, filterKey]);
  if (temporary && temporary.key !== key) setTemporary(undefined);
  const original = options.expandedKeys ?? manual;
  const expanded = new Set(searching ? temporary?.key === key ? temporary.ids : view.branches : original);
  function expand(ids: string[]) {
    if (searching) setTemporary({ key, ids });
    else {
      if (options.expandedKeys === undefined) setManual(ids);
      options.onExpandedChange?.(ids);
    }
  }
  return { tree, ...view, expanded, expand };
}
