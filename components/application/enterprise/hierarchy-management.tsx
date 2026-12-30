"use client";

import { useState } from "react";
import { RiAddLine, RiCheckboxCircleLine, RiForbidLine, RiMenuLine, RiNodeTree, RiQuestionLine, RiTeamLine } from "@remixicon/react";
import { StarterFrame } from "@/components/application/app-shell/starter-frame";
import { PageContainer } from "@/components/application/page-layout/page-container";
import { FormField, FormGrid, FormSection } from "@/components/application/pro-form/fields";
import { DrawerForm, ModalForm } from "@/components/application/pro-form/pro-form";
import { TreeTable } from "@/components/application/pro-table/tree-table";
import { memberName, sampleTeam } from "@/components/application/team-members/sample-team";
import { Button } from "@/components/base/buttons/button";
import { CheckCard } from "@/components/base/check-card/check-card";
import { AsyncSelect } from "@/components/base/combobox/async-select";
import { DictTag, type DictEntry } from "@/components/base/feedback/dict-tag";
import { StatusTag } from "@/components/base/feedback/details";
import { IconPicker } from "@/components/base/icon-picker/icon-picker";
import { Select, SelectItem } from "@/components/base/select/select";
import { MultiTreeSelect, TreeSelect } from "@/components/base/tree-select/tree-select";
import { indexTree, subtreeKeys } from "@/components/base/tree-view/model";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { changeKind, childKind, departments, hierarchyErrors, menus, newItem, parentIssue, type HierarchyItem, type ItemKind } from "./hierarchy-model";
import { menuIcons } from "./menu-icons";

const kinds: ItemKind[] = ["Directory", "Menu page", "Action"];

function managers(t: (text: string) => string) {
  return sampleTeam.filter(person => person.status === "Members").map(person => ({
    id: person.email.split("@")[0], label: memberName(person, t), description: person.email,
  }));
}

function ItemEditor({ item, all, close, save }: {
  item: HierarchyItem; all: HierarchyItem[]; close: () => void; save: (item: HierarchyItem) => void;
}) {
  const t = useTranslate();
  const department = item.kind === "Department";
  const [initial] = useState(() => ({ ...item, label: t(item.label) }));
  const Overlay = item.id ? DrawerForm : ModalForm;
  const tree = indexTree(all);
  const descendants = subtreeKeys(tree, item.id);
  const people = managers(t);
  const title = department ? (item.id ? "Edit department" : "Add department") : (item.id ? "Edit menu item" : "Add menu item");
  return <Overlay isOpen title={t(title)} description={t("Changes apply to this demo until you refresh.")}
    mode={item.id ? "edit" : "create"} initialValues={initial} onOpenChange={open => { if (!open) close(); }}
    onSubmit={values => {
      const { fields, message } = hierarchyErrors(values, all, descendants);
      return { fields: Object.fromEntries(Object.entries(fields).map(([name, issue]) => [name, t(issue)])), message: message && t(message) };
    }} onSaved={values => save({ ...values, id: item.id || crypto.randomUUID(), code: values.code.trim(),
      path: values.path.trim(), label: initial.label === values.label ? item.label : values.label.trim() })}>
    {({ values, patch }) => {
      const parents = all.map(node => {
        const reason = parentIssue(node, values, descendants);
        return { ...node, label: t(node.label), keywords: node.code, disabled: !!reason, disabledReason: reason && t(reason) };
      });
      const action = values.kind === "Action";
      return <>
        {!department && <CheckCard label={t("Menu type")} value={values.kind}
          options={kinds.map(kind => ({ id: kind, label: t(kind), disabled: tree.children.has(item.id) && kind !== item.kind }))}
          onChange={key => patch(changeKind(values, key as ItemKind, tree.byId.get(values.parentId ?? "")))} />}
        <FormGrid>
          <FormField name="label" label={t("Name")} required value={values.label} onChange={label => patch({ label })} />
          <FormField name="code" label={t(department ? "Department code" : "Menu code")} required value={values.code}
            validate={code => /^[a-zA-Z][\w.:-]*$/.test(code) ? undefined : t("Start with a letter and use a valid code.")}
            onChange={code => patch({ code })} />
          <TreeSelect label={t(department ? "Parent department" : "Parent menu")} nodes={parents}
            placeholder={t(action ? "Choose a page" : "Top level")} value={values.parentId} onChange={parentId => patch({ parentId })} />
          {department ? <AsyncSelect label={t("Department manager")} placeholder={t("Search by name or email")}
            sourceKey={people[0]?.label} value={people.find(person => person.id === values.manager) ?? null}
            onChange={manager => patch({ manager: manager?.id ?? null })}
            loadOptions={async ({ query, page, signal }) => {
              await new Promise(resolve => setTimeout(resolve, 220));
              signal.throwIfAborted();
              const list = people.filter(person => [person.label, person.description].some(text => text.toLowerCase().includes(query.toLowerCase())));
              return { items: list.slice((page - 1) * 8, page * 8), hasMore: page * 8 < list.length };
            }} /> :
            !action && <IconPicker label={t("Menu icon")} options={menuIcons(t)} value={values.icon} onChange={icon => patch({ icon })} />}
          {values.kind === "Menu page" && <FormField name="path" label={t("Route path")} placeholder="/enterprise/users"
            className="col-span-full" required value={values.path} onChange={path => patch({ path })}
            validate={path => /^\/(?!\/)[^\s]*$/.test(path) ? undefined : t("Enter a local route beginning with /.")} />}
        </FormGrid>
        {department && <FormSection title={t("Collaboration")} collapsible>
          <MultiTreeSelect label={t("Partner departments")} nodes={parents} value={values.partners}
            onChange={partners => patch({ partners })} />
        </FormSection>}
        <CheckCard label={t("Status")} value={values.enabled ? "on" : "off"}
          options={[{ id: "on", label: t("Enabled") }, { id: "off", label: t("Disabled") }]}
          onChange={id => patch({ enabled: id === "on" })} />
      </>;
    }}
  </Overlay>;
}

function HierarchyManagement({ department }: { department: boolean }) {
  const t = useTranslate();
  const title = t(department ? "Department management" : "Menu management");
  const [items, update] = useState(department ? departments : menus);
  const [expanded, expand] = useState<string[]>(() => indexTree(items).branches);
  const [editor, edit] = useState<HierarchyItem>();
  const [status, filter] = useState("all");
  const [query, search] = useState("");
  const people = managers(t);
  const icons = menuIcons(t);
  const records = items.map(item => ({ ...item, label: t(item.label), keywords: [item.code, item.path, item.label].join(" ") }));
  const statusMap: DictEntry[] = [
    { value: true, label: t("Enabled"), color: "lime", icon: RiCheckboxCircleLine },
    { value: false, label: t("Disabled"), color: "soft", icon: RiForbidLine },
  ];
  function save(item: HierarchyItem) {
    const next = items.some(record => record.id === item.id) ?
      items.map(record => record.id === item.id ? item : record) : [...items, item];
    update(next);
    const path = new Set(expanded);
    const tree = indexTree(next);
    let parent = item.parentId;
    while (parent) { path.add(parent); parent = tree.byId.get(parent)?.parentId ?? null; }
    expand([...path]);
  }
  const rootKind = department ? "Department" : "Directory";
  return <StarterFrame title={title} icon={department ? RiTeamLine : RiMenuLine}>
    <main className="min-h-0 min-w-0 bg-background-full">
      <PageContainer title={title} toolbar={<>
        <StatusTag color="blue">{t("Demo")}</StatusTag>
        <Button size="small" leadingIcon={RiAddLine} onClick={() => edit(newItem(rootKind, null))}>
          {t(department ? "Add department" : "Add menu item")}
        </Button>
      </>}>
        <TreeTable label={t(department ? "Departments" : "Menu items")} nodes={records} expandedKeys={expanded}
          onExpandedChange={expand} query={query} onQueryChange={search}
          preferenceKey={department ? "demo:admin:departments" : "demo:admin:menus"}
          filterKey={status} filter={status === "all" ? undefined : row => row.enabled === (status === "enabled")}
          onReset={() => filter("all")} toolbar={
            <Select size="sm" aria-label={t("Status")} selectedKey={status} onSelectionChange={key => filter(String(key))}>
              <SelectItem id="all">{t("All statuses")}</SelectItem>
              <SelectItem id="enabled">{t("Enabled")}</SelectItem>
              <SelectItem id="disabled">{t("Disabled")}</SelectItem>
            </Select>}
          renderName={row => {
            const Icon = department ? RiNodeTree : row.icon ? icons.find(icon => icon.id === row.icon)?.icon ?? RiQuestionLine : null;
            return <>{Icon && <Icon className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />}
              <bdi className="wrap-anywhere text-body-medium">{row.label}</bdi></>;
          }}
          columns={[
            { id: "code", label: t(department ? "Department code" : "Menu code"), width: department ? 160 : 194,
              render: row => <bdi dir="ltr" className="font-mono">{row.code}</bdi> },
            ...(department ? [{ id: "manager", label: t("Department manager"), width: 168,
              value: (row: HierarchyItem) => people.find(person => person.id === row.manager)?.label ?? "—" }] :
              [{ id: "type", label: t("Menu type"), width: 112,
                render: (row: HierarchyItem) => <DictTag value={row.kind} entries={[
                  { value: "Directory", label: t("Directory"), color: "blue" },
                  { value: "Menu page", label: t("Menu page"), color: "purple" },
                  { value: "Action", label: t("Action") }]} /> },
              { id: "path", label: t("Route path"), width: 178,
                render: (row: HierarchyItem) => <bdi dir="ltr">{row.path || "—"}</bdi> }]),
            { id: "enabled", label: t("Status"), width: 116, render: row => <DictTag value={row.enabled} entries={statusMap} /> },
            { id: "actions", label: t("Actions"), width: 192, required: true, render: row => {
              const kind = childKind(row);
              return <div className="flex flex-wrap gap-1">
                <Button size="small" variant="secondary" data-edit-node={row.id}
                  onClick={() => edit(items.find(item => item.id === row.id))}>{t("Edit")}</Button>
                {kind && <Button size="small" variant="ghost" data-add-node={row.id}
                  onClick={() => edit(newItem(kind, row.id))}>{t("Add child")}</Button>}
              </div>;
            } },
          ]} />
      </PageContainer>
      {editor && <ItemEditor item={editor} all={items} close={() => edit(undefined)} save={save} />}
    </main>
  </StarterFrame>;
}

export function DepartmentManagement() {
  return <HierarchyManagement department />;
}

export function MenuManagement() {
  return <HierarchyManagement department={false} />;
}
