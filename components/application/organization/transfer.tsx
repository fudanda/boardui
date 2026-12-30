"use client";

import { useState, type ReactNode } from "react";
import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { TreeView } from "@/components/base/tree-view/tree-view";
import { indexTree, projectTree, type TreeNode } from "@/components/base/tree-view/model";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { changeSelection, matches, type Option, type Selection } from "./model";
import { OptionRow, SelectionList, SelectionSearch, SelectVisible } from "./selection-list";

export type TransferItem = Option & { groupId?: string };
export type TransferProps = Selection & {
  items: readonly TransferItem[];
  renderItem?: (item: TransferItem) => ReactNode;
};

export function TreeTransfer({ groups, ...props }: TransferProps & { groups: readonly TreeNode[] }) {
  return <TransferLists {...props} groups={groups} />;
}

export function Transfer(props: TransferProps) {
  return <TransferLists {...props} />;
}

function TransferLists({ label, items, value, onChange, renderItem, groups, isReadOnly }: TransferProps & { groups?: readonly TreeNode[] }) {
  const t = useTranslate();
  const selected = new Set(value);
  const byId = new Map(items.map(item => [item.id, item]));
  const assigned = value.map(id => byId.get(id) ?? { id, label: t("Missing record") + " · " + id, disabled: true });
  const available = items.filter(item => !selected.has(item.id));
  function move(rows: Option[], add: boolean) {
    if (!isReadOnly) onChange(changeSelection(value, rows, add));
  }
  return <div data-slot={groups ? "tree-transfer" : "transfer"} role="group" aria-label={label}
    className="@container grid min-w-0 grid-cols-1 gap-2">
    <div className="grid min-w-0 grid-cols-1 gap-3 @lg:grid-cols-2">
      <Pane label={t("Available")} rows={available} groups={groups} renderItem={renderItem}
        move={rows => move(rows, true)} isReadOnly={isReadOnly} />
      <Pane label={t("Assigned")} rows={assigned} renderItem={renderItem} assigned
        move={rows => move(rows, false)} isReadOnly={isReadOnly} />
    </div>
  </div>;
}

function Pane({ label, rows, groups, assigned, isReadOnly, move, renderItem }: {
  label: string; rows: TransferItem[]; groups?: readonly TreeNode[]; assigned?: boolean; isReadOnly?: boolean;
  move: (rows: TransferItem[]) => void; renderItem?: TransferProps["renderItem"];
}) {
  const t = useTranslate();
  const [query, search] = useState("");
  const [checked, check] = useState<string[]>([]);
  const groupIds = new Set(groups?.map(group => group.id));
  const filter = rows.filter(row => matches(row, query));
  const marked = filter.filter(row => !row.disabled && checked.includes(row.id));
  const tree = groups && indexTree<TreeNode>([...groups, ...rows.map(row => ({ ...row, parentId: row.groupId }))]);
  const paths = tree && projectTree(tree, "", row => !groupIds.has(row.id));
  const visible = tree?.order.filter(row => paths?.included.has(row.id));
  return <div data-slot={assigned ? "assigned" : "available"} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-body-medium text-text-primary">{label} · {rows.length}</span>
      {!isReadOnly && <Button variant={assigned ? "secondary" : "primary"} size="small" disabled={!marked.length}
        leadingIcon={assigned ? RiArrowLeftLine : RiArrowRightLine}
        onClick={() => { move(marked); check([]); }}>
        {t(assigned ? "Remove" : "Assign")} · {marked.length}
      </Button>}
    </div>
    <SelectionSearch label={label} value={query} onChange={search} />
    {!isReadOnly && <SelectVisible rows={filter} label={label} value={checked} onChange={check} />}
    <SelectionList query={query} label={label}>
      {!filter.length ? <p role="status" className="py-6 text-center text-body-regular text-text-secondary">{t("No results")}</p> :
        visible ? <TreeView label={label} nodes={visible} groupKeys={groupIds} defaultExpandedKeys={[...groupIds]}
          checkedKeys={checked} onCheckedChange={check} query={query} isReadOnly={isReadOnly} className="border-0 p-0" /> :
        <div className="grid min-w-0 grid-cols-1 gap-1">
          {filter.map(row => <OptionRow key={row.id} row={row} value={checked} onChange={check} isReadOnly={isReadOnly}>
            {renderItem?.(row)}
          </OptionRow>)}
        </div>}
    </SelectionList>
  </div>;
}
