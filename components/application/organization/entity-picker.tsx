"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { OverflowTagList } from "@/components/base/feedback/details";
import { Select, SelectItem } from "@/components/base/select/select";
import { Picker, type PickerProps } from "@/components/base/tree-select/picker";
import { TreeSelect, MultiTreeSelect } from "@/components/base/tree-select/tree-select";
import { indexTree, type TreeNode } from "@/components/base/tree-view/model";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { changeSelection, matches, scopedDepartments, type Option } from "./model";
import { UserDisplay, type UserIdentity } from "./user-display";

type Choice = PickerProps & (
  { multiple: true; value: readonly string[]; onChange: (value: string[]) => void } |
  { multiple?: false; value: string | null; onChange: (value: string | null) => void }
);

export type EntityPickerProps<T> = Choice & {
  items: readonly T[];
  getKey: (item: T) => string;
  getLabel: (item: T) => string;
  renderItem?: (item: T) => ReactNode;
  match?: (item: T, query: string) => boolean;
  disabled?: (item: T) => boolean;
};

export function EntityPicker<T>(props: EntityPickerProps<T>) {
  const { items, getKey, getLabel, match, disabled, renderItem, label, placeholder, isDisabled, isReadOnly, allowClear } = props;
  const t = useTranslate();
  const rows = items.map(item => ({ id: getKey(item), label: getLabel(item), disabled: disabled?.(item), item }));
  const byId = new Map(rows.map(row => [row.id, row]));
  const selected = props.multiple ? props.value : props.value === null ? [] : [props.value];
  const locked = selected.filter(id => byId.get(id)?.disabled);
  const tags = selected.map(id => byId.get(id)?.label ?? t("Missing record") + " · " + id);
  return <div data-slot="entity-picker" className="grid min-w-0 grid-cols-1 gap-2">
    <Picker label={label} placeholder={placeholder} isDisabled={isDisabled} isReadOnly={isReadOnly} allowClear={allowClear}
      display={!tags.length ? undefined : props.multiple ? t("Selected items") + " · " + tags.length : <bdi className="truncate">{tags[0]}</bdi>}
      clear={selected.length > locked.length ? () => props.multiple ? props.onChange(locked) : props.onChange(null) : undefined}>
      {({ query, close }) => {
        const filtered = rows.filter(row => matches(row, query) || match?.(row.item, query.trim()));
        return filtered.length ? <div className="grid min-w-0 grid-cols-1 gap-1">
          {filtered.map(row => {
            const content = renderItem ? renderItem(row.item) : <bdi className="wrap-anywhere">{row.label}</bdi>;
            const active = selected.includes(row.id);
            return props.multiple ? <Checkbox key={row.id} className="min-w-0 rounded-lg p-2 hover:bg-background-secondary-hover"
              isSelected={active} isDisabled={row.disabled} aria-label={row.label}
              onChange={checked => props.onChange(changeSelection(selected, [row], checked))}>{content}</Checkbox> :
              <Button key={row.id} variant={active ? "secondary" : "ghost"} disabled={row.disabled}
                className="h-auto justify-start py-2 text-start [&_[data-slot=button-label]]:min-w-0" aria-pressed={active}
                onClick={() => { props.onChange(row.id); close(); }}>{content}</Button>;
          })}
        </div> : <p role="status" className="p-4 text-center text-body-regular text-text-secondary">{t("No results")}</p>;
      }}
    </Picker>
    {props.multiple && !!tags.length && <OverflowTagList tags={tags} />}
  </div>;
}

export type UserOption = UserIdentity & { id: string; disabled?: boolean };

export function UserPicker(props: Choice & {
  users: readonly UserOption[];
  match?: (user: UserOption, query: string) => boolean;
}) {
  const t = useTranslate();
  const { users, match, ...choice } = props;
  return <EntityPicker {...choice} items={users} getKey={user => user.id}
    getLabel={user => user.name || user.account || t("Unknown user")}
    disabled={user => !!user.disabled} renderItem={user => <UserDisplay user={user} />}
    match={(user, term) => [user.account, user.department].some(field => field?.toLowerCase().includes(term.toLowerCase()))
      || !!match?.(user, term)} />;
}

export function DepartmentPicker(props: Choice & { nodes: readonly TreeNode[]; rootKeys?: readonly string[] }) {
  const nodes = scopedDepartments(indexTree(props.nodes), props.rootKeys);
  return props.multiple ? <MultiTreeSelect {...props} nodes={nodes} /> : <TreeSelect {...props} nodes={nodes} />;
}

export function RolePicker(props: Choice & { roles: readonly Option[]; compact?: boolean }) {
  const t = useTranslate();
  const { roles, compact, ...choice } = props;
  if (props.isReadOnly) {
    const ids = props.multiple ? props.value : props.value === null ? [] : [props.value];
    return <div aria-label={props.label} role="group" className="grid min-w-0 grid-cols-1 gap-1">
      {!compact && <span className="text-body-medium text-text-primary">{props.label}</span>}
      {ids.length ? <OverflowTagList tags={ids.map(id => roles.find(r => r.id === id)?.label ?? t("Missing record") + " · " + id)} /> : "—"}
    </div>;
  }
  if (choice.multiple) return <EntityPicker {...choice} items={roles} getKey={row => row.id}
    getLabel={row => row.label} disabled={row => !!row.disabled} />;
  return <Select label={compact ? undefined : choice.label} aria-label={compact ? choice.label : undefined}
    size={compact ? "sm" : "md"} isDisabled={choice.isDisabled} selectedKey={choice.value} placeholder={choice.placeholder}
    className={compact ? "w-28" : "w-full"} triggerClassName="w-full justify-between"
    onSelectionChange={key => { if (key !== choice.value && typeof key === "string") choice.onChange(key); }}>
    {roles.map(role => <SelectItem key={role.id} id={role.id} isDisabled={role.disabled}>{role.label}</SelectItem>)}
  </Select>;
}
