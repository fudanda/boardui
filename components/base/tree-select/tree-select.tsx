"use client";

import { TreeView, type TreeNode } from "@/components/base/tree-view/tree-view";
import { OverflowTagList } from "@/components/base/feedback/details";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { Picker, type PickerProps } from "./picker";

type TreeOptions = PickerProps & {
  nodes: readonly TreeNode[];
  defaultExpandedKeys?: readonly string[];
};

export interface TreeSelectProps extends TreeOptions {
  value: string | null;
  onChange: (id: string | null) => void;
}

const plain = "border-0 p-0";

function initialBranches(nodes: readonly TreeNode[], ids: readonly string[]) {
  const parents = new Map(nodes.map(node => [node.id, node.parentId]));
  const expanded = new Set(nodes.filter(item => !item.parentId).map(item => item.id));
  for (const id of ids) {
    let parent = parents.get(id);
    while (parent && !expanded.has(parent)) {
      expanded.add(parent);
      parent = parents.get(parent);
    }
  }
  return [...expanded];
}

export function TreeSelect({ nodes, value, onChange, defaultExpandedKeys, ...props }: TreeSelectProps) {
  const selected = nodes.find(item => item.id === value);
  return <Picker {...props} display={value != null ? <bdi className="truncate">{selected?.label ?? value}</bdi> : undefined}
    clear={value != null ? () => onChange(null) : undefined}>
    {({ query, close }) => <TreeView nodes={nodes} label={props.label} query={query} selectedKey={value} className={plain}
      defaultExpandedKeys={defaultExpandedKeys ?? initialBranches(nodes, value ? [value] : [])}
      onSelectedChange={(id: string) => { onChange(id); close(); }} />}
  </Picker>;
}

export interface MultiTreeSelectProps extends TreeOptions {
  value: readonly string[];
  onChange: (ids: string[]) => void;
  cascade?: boolean;
}

export function MultiTreeSelect({ nodes, value, onChange, cascade = false, defaultExpandedKeys, ...props }: MultiTreeSelectProps) {
  const t = useTranslate();
  const index = new Map(nodes.map(item => [item.id, item]));
  const locked = value.filter(id => index.get(id)?.disabled);
  const tags = value.map(id => index.get(id)?.label ?? id);
  return <div data-slot="multi-tree-select" className="grid min-w-0 grid-cols-1 gap-2">
    <Picker {...props} display={value.length ? t("Selected items") + " · " + value.length : undefined}
      clear={value.length > locked.length ? () => onChange(locked) : undefined}>
      {({ query }) => <TreeView nodes={nodes} label={props.label} query={query} checkedKeys={value} cascade={cascade}
        defaultExpandedKeys={defaultExpandedKeys ?? initialBranches(nodes, value)}
        className={plain} onCheckedChange={onChange} />}
    </Picker>
    {!!value.length && <OverflowTagList tags={tags} />}
  </div>;
}
