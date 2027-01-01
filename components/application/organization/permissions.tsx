"use client";

import { useState } from "react";
import { RiContractUpDownLine, RiExpandUpDownLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { CheckCard, type CheckCardOption } from "@/components/base/check-card/check-card";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { indexTree, type TreeNode } from "@/components/base/tree-view/model";
import { TreeView } from "@/components/base/tree-view/tree-view";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { DepartmentPicker } from "./entity-picker";
import { changeSelection, matches, partialGrants, toggleGrant, type GrantRule, type Option, type ScopeValue, type Selection } from "./model";
import { OptionRow, SelectionList, SelectionSearch, SelectVisible } from "./selection-list";

export type { GrantRule, ScopeValue } from "./model";

export function PermissionTree({ label, nodes, value, onChange, isReadOnly, cascade = true, resolveChange }: Selection & {
  nodes: readonly TreeNode[];
  cascade?: boolean;
  resolveChange?: GrantRule;
}) {
  const t = useTranslate();
  const tree = indexTree(nodes);
  const [query, search] = useState("");
  const [expanded, expand] = useState(tree.branches);
  const partial = cascade ? partialGrants(tree, value) : new Set<string>();
  const allowed = nodes.filter(row => !row.disabled);
  const count = allowed.filter(row => value.includes(row.id)).length;
  const allOpen = tree.branches.every(key => expanded.includes(key));
  return <div data-slot="permission-tree" className="grid min-w-0 grid-cols-1 gap-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-body-medium text-text-primary">{label} · {nodes.filter(row => value.includes(row.id)).length}/{nodes.length}</span>
      <div className="flex flex-wrap items-center gap-2">
        {!isReadOnly && <Checkbox size="sm" isDisabled={!allowed.length} isSelected={!!count && count === allowed.length}
          isIndeterminate={!!count && count < allowed.length} onChange={checked => onChange(changeSelection(value, allowed, checked))}>
          {t("Select all permissions")}
        </Checkbox>}
        <Button size="small" variant="secondary" leadingIcon={allOpen ? RiContractUpDownLine : RiExpandUpDownLine}
          disabled={!tree.branches.length || !!query.trim()} onClick={() => expand(allOpen ? [] : tree.branches)}>
          {t(allOpen ? "Collapse all" : "Expand all")}
        </Button>
      </div>
    </div>
    <SelectionSearch label={label} value={query} onChange={search} />
    <SelectionList query={query} label={label}>
      <TreeView label={label} nodes={nodes} query={query} expandedKeys={expanded} onExpandedChange={expand}
        checkedKeys={value} mixedKeys={partial} isReadOnly={isReadOnly}
        onCheck={id => onChange(toggleGrant(tree, value, id, !value.includes(id) || partial.has(id), cascade, resolveChange))} />
    </SelectionList>
  </div>;
}

export type PermissionGroup = { id: string; label: string; items: readonly Option[] };

export function PermissionPicker({ label, groups, value, onChange, isReadOnly }: Selection & { groups: readonly PermissionGroup[] }) {
  const t = useTranslate();
  const [query, search] = useState("");
  const filtered = groups.map(group => ({
    ...group, items: matches(group, query) ? group.items : group.items.filter(item => matches(item, query)),
  })).filter(group => group.items.length);
  return <div data-slot="permission-picker" className="grid min-w-0 grid-cols-1 gap-3">
    <span className="text-body-medium text-text-primary">{label} · {value.length}</span>
    <SelectionSearch label={label} value={query} onChange={search} />
    <SelectionList label={label} query={query}>
      {!filtered.length && <p role="status" className="py-4 text-center text-body-regular text-text-secondary">{t("No results")}</p>}
      <div className="grid min-w-0 grid-cols-1 gap-3">
        {filtered.map(group => <div key={group.id} className="grid min-w-0 grid-cols-1 gap-1 rounded-xl border border-border-button-default p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-body-medium text-text-primary">{group.label} · {group.items.filter(item => value.includes(item.id)).length}/{group.items.length}</span>
            {!isReadOnly && <SelectVisible label={group.label} rows={group.items} value={value} onChange={onChange} />}
          </div>
          {group.items.map(row => <OptionRow key={row.id} row={row} value={value} onChange={onChange} isReadOnly={isReadOnly} />)}
        </div>)}
      </div>
    </SelectionList>
  </div>;
}

export type ScopeOption = CheckCardOption & { chooseDepartments?: boolean };

export function DataScopePicker({ label, options, nodes, value, onChange, isReadOnly, rootKeys, allowClear = true }: {
  label: string; options: readonly ScopeOption[]; nodes: readonly TreeNode[];
  value: ScopeValue; onChange: (next: ScopeValue) => void; isReadOnly?: boolean; rootKeys?: readonly string[]; allowClear?: boolean;
}) {
  const t = useTranslate();
  const current = options.find(item => item.id === value?.mode);
  return <div data-slot="data-scope-picker" className="grid min-w-0 grid-cols-1 gap-3">
    <CheckCard label={label} options={options} isDisabled={isReadOnly} value={value?.mode ?? ""}
      onChange={mode => {
        const next = options.find(item => item.id === mode);
        if (next && !next.disabled && mode !== value?.mode) onChange(next.chooseDepartments ? { mode, departments: [] } : { mode });
      }} />
    <div className="flex flex-wrap items-center justify-between gap-1 text-body-2-regular text-text-secondary">
      <span>{current?.label ?? (value ? t("Unknown") + " · " + value.mode : t("Not configured"))}</span>
      {allowClear && !isReadOnly && value && <Button variant="ghost" size="small" onClick={() => onChange(null)}>{t("Clear")}</Button>}
    </div>
    {current?.chooseDepartments && value && <DepartmentPicker multiple label={t("Selected departments")} nodes={nodes}
      rootKeys={rootKeys} value={value.departments ?? []} isReadOnly={isReadOnly || current.disabled}
      onChange={departments => onChange({ mode: value.mode, departments })} />}
  </div>;
}
