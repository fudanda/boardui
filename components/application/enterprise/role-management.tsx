"use client";

import { useState } from "react";
import { RiAddLine, RiShieldCheckLine, RiUserSettingsLine } from "@remixicon/react";
import { StarterFrame } from "@/components/application/app-shell/starter-frame";
import { PageContainer } from "@/components/application/page-layout/page-container";
import { DataScopePicker, PermissionPicker, PermissionTree } from "@/components/application/organization/permissions";
import { RolePicker, UserPicker } from "@/components/application/organization/entity-picker";
import { Transfer, TreeTransfer } from "@/components/application/organization/transfer";
import { UserDisplay } from "@/components/application/organization/user-display";
import { FormField } from "@/components/application/pro-form/fields";
import { ModalForm } from "@/components/application/pro-form/pro-form";
import { ProTable, type TableQuery } from "@/components/application/pro-table/pro-table";
import { memberName, sampleTeam } from "@/components/application/team-members/sample-team";
import { Button } from "@/components/base/buttons/button";
import { StatusTag } from "@/components/base/feedback/details";
import { SearchField } from "@/components/base/search-field/search-field";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { departments, menus } from "./hierarchy-model";
import { initialRoles, scopeValid, setUserRoles, type RoleRecord } from "./roles";

const teamIds: Record<string, string> = {
  Product: "product", Engineering: "eng", Design: "design", Operations: "ops", Marketing: "marketing", Support: "support",
};

function people(t: (text: string) => string) {
  return sampleTeam.filter(person => person.status !== "Invited").map(person => {
    const groupId = teamIds[person.teams[0]];
    const department = t(departments.find(row => row.id === groupId)?.label ?? "Unassigned");
    const label = memberName(person, t);
    return { id: person.email, account: person.email, name: label, label, photo: person.photo, groupId, department,
      keywords: [person.name, department].join(" "), disabled: person.status === "Deactivated",
      disabledReason: t("Deactivated") };
  });
}

function scopes(t: (text: string) => string) {
  return [
    { id: "inherit", label: t("Inherit from parent") }, { id: "own", label: t("Own records") },
    { id: "all", label: t("All records") }, { id: "specific", label: t("Specific departments"), chooseDepartments: true },
  ];
}

function MemberAssignment({ role, save, close }: { role: RoleRecord; save: (role: RoleRecord) => void; close: () => void }) {
  const t = useTranslate();
  const [tree, setTree] = useState(true);
  const users = people(t);
  const groups = departments.map(({ id, parentId, label }) => ({ id, parentId, label: t(label) }));
  return <ModalForm isOpen title={t("Assign members") + " · " + t(role.label)} initialValues={{ members: role.members }}
    mode={role.locked ? "read" : "edit"} onOpenChange={open => { if (!open) close(); }}
    onSubmit={() => {}} onSaved={({ members }) => save({ ...role, members })}>
    {({ values, patch }) => {
      const shared = {
        label: t("Members"), items: users, value: values.members, isReadOnly: role.locked,
        onChange: (members: string[]) => patch({ members }),
        renderItem: ({ id }: { id: string }) => {
          const user = users.find(row => row.id === id);
          return user && <UserDisplay user={user} />;
        },
      };
      return <>
        <SegmentedControl aria-label={t("Member view")} selectedKeys={[tree ? "tree" : "list"]}
          onSelectionChange={keys => setTree(keys.has("tree"))}>
          <SegmentedControlItem id="tree">{t("By department")}</SegmentedControlItem>
          <SegmentedControlItem id="list">{t("List")}</SegmentedControlItem>
        </SegmentedControl>
        {tree ? <TreeTransfer {...shared} groups={groups} /> : <Transfer {...shared} />}
      </>;
    }}
  </ModalForm>;
}

function UserAssignment({ roles, save, close }: { roles: RoleRecord[]; save: (roles: RoleRecord[]) => void; close: () => void }) {
  const t = useTranslate();
  const users = people(t);
  const keys = (id: string | null) => roles.filter(role => id && role.members.includes(id)).map(role => role.id);
  const first = roles[0]?.members[0] ?? users[0]?.id ?? null;
  return <ModalForm isOpen title={t("Assign roles")} initialValues={{ user: first, roleIds: keys(first) }}
    mode="edit" onOpenChange={open => { if (!open) close(); }}
    onSubmit={({ user }) => { if (!users.some(row => row.id === user && !row.disabled)) return { message: t("Choose a user") }; }}
    onSaved={({ user, roleIds }) => { if (user) save(setUserRoles(roles, user, roleIds)); }}>
    {({ values, patch, requestLeave, replace }) => <>
      <UserPicker label={t("User")} users={users} value={values.user} allowClear={false}
        onChange={user => {
          if (user && user !== values.user) requestLeave(() => replace({ user, roleIds: keys(user) }));
        }} />
      <RolePicker multiple label={t("Roles")} value={values.roleIds} onChange={roleIds => patch({ roleIds })}
        roles={roles.map(role => ({ id: role.id, label: t(role.label), disabled: role.locked }))} />
    </>}
  </ModalForm>;
}

function GrantEditor({ role, roles, save, close }: {
  role: RoleRecord; roles: RoleRecord[]; save: (role: RoleRecord) => void; close: () => void;
}) {
  const t = useTranslate();
  const readonly = role.locked;
  const nodes = menus.map(item => ({ id: item.id, parentId: item.parentId, label: t(item.label),
    keywords: item.label, disabled: !item.enabled, disabledReason: t("Not grantable") }));
  const groups = [
    { id: "reports", label: t("Reports"), items: [
      { id: "report.read", label: t("View reports") }, { id: "report.export", label: t("Export reports") },
    ] },
    { id: "tickets", label: t("Tickets"), items: [
      { id: "ticket.read", label: t("View tickets") }, { id: "ticket.edit", label: t("Edit tickets") },
    ] },
    { id: "audit", label: t("Audit logs"), items: [
      { id: "audit.export", label: t("Export audit logs"), disabled: true, disabledReason: t("Not grantable") },
    ] },
  ];
  return <ModalForm isOpen mode={readonly ? "read" : role.id ? "edit" : "create"}
    title={role.id ? t("Permissions") + " · " + t(role.label) : t("Add role")}
    description={t("Changes apply to this demo until you refresh.")} initialValues={role}
    onOpenChange={open => { if (!open) close(); }}
    onSubmit={values => {
      if (!role.id && roles.some(row => t(row.label).toLowerCase() === values.label.trim().toLowerCase())) {
        return { fields: { label: t("Name already exists.") } };
      }
      if (!scopeValid(values.scope)) return { message: t("Choose at least one department.") };
    }}
    onSaved={values => save({ ...values, id: role.id || crypto.randomUUID(), label: values.label.trim() })}>
    {({ values, patch }) => <>
      {!role.id && <FormField name="label" label={t("Role name")} required value={values.label} onChange={label => patch({ label })} />}
      <PermissionTree label={t("Menu permissions")} nodes={nodes} value={values.menus} isReadOnly={readonly}
        onChange={menus => patch({ menus })} />
      <DataScopePicker label={t("Data scope")} options={scopes(t)} value={values.scope} isReadOnly={readonly}
        nodes={departments.map(node => ({ ...node, label: t(node.label), disabled: !node.enabled }))}
        onChange={scope => patch({ scope })} />
      <PermissionPicker label={t("Action permissions")} groups={groups} value={values.permissions} isReadOnly={readonly}
        onChange={permissions => patch({ permissions })} />
    </>}
  </ModalForm>;
}

export function RoleManagement() {
  const t = useTranslate();
  const [roles, update] = useState(initialRoles);
  const [editor, edit] = useState<{ kind: "members" | "grants"; role: RoleRecord } | { kind: "user" }>();
  const [term, search] = useState("");
  const [query, change] = useState<TableQuery>({ page: 1, pageSize: 10 });
  const title = t("Role management");
  const close = () => edit(undefined);
  function save(role: RoleRecord) {
    if (role.locked) return;
    const exists = roles.some(row => row.id === role.id);
    update(exists ? roles.map(row => row.id === role.id ? role : row) : [role, ...roles]);
    if (!exists) { search(""); change({ page: 1, pageSize: query.pageSize }); }
  }
  return <StarterFrame title={title} icon={RiShieldCheckLine}>
    <main className="min-h-0 min-w-0 bg-background-full">
      <PageContainer title={title} toolbar={<>
        <StatusTag color="blue">{t("Demo")}</StatusTag>
        <Button size="small" variant="secondary" leadingIcon={RiUserSettingsLine}
          onClick={() => edit({ kind: "user" })}>{t("Assign roles")}</Button>
        <Button size="small" leadingIcon={RiAddLine} onClick={() => edit({ kind: "grants", role: {
          id: "", label: "", members: [], menus: [], permissions: [], scope: null,
        } })}>{t("Add role")}</Button>
      </>}>
        <ProTable label={title} title={t("Roles")} data={roles.filter(row => t(row.label).toLowerCase().includes(term.trim().toLowerCase()))}
          query={query} onQueryChange={change} preferenceKey="demo:admin:roles" getRowId={row => row.id}
          filtered={!!term} onReset={() => search("")} toolbar={
            <SearchField size="small" shape="rounded" placeholder={t("Search") + " · " + t("Roles")}
              value={term} onChange={value => { search(value); change({ ...query, page: 1 }); }} clearLabel={t("Clear search")} />}
          columns={[
            { id: "name", label: t("Role name"), width: 190, required: true, sortable: true, value: row => t(row.label),
              render: row => <div className="flex flex-wrap items-center gap-2 text-body-medium"><bdi>{t(row.label)}</bdi>
                {row.locked && <StatusTag>{t("Read only")}</StatusTag>}</div> },
            { id: "members", label: t("Members"), width: 110, sortable: true, value: row => row.members.length },
            { id: "menus", label: t("Menu permissions"), width: 148, value: row => row.menus.length },
            { id: "actions", label: t("Action permissions"), width: 150, value: row => row.permissions.length },
            { id: "scope", label: t("Data scope"), width: 185, render: row => <StatusTag color={row.scope ? "blue" : "soft"}>
              {scopes(t).find(option => option.id === row.scope?.mode)?.label ?? t("Not configured")}
              {row.scope?.departments && " · " + row.scope.departments.length}</StatusTag> },
            { id: "edit", label: t("Actions"), width: 252, required: true, render: role => <div className="flex flex-wrap gap-1">
              <Button size="small" variant="secondary" data-grants={role.id}
                onClick={() => edit({ kind: "grants", role })}>{t("Permissions")}</Button>
              <Button size="small" variant="ghost" data-members={role.id}
                onClick={() => edit({ kind: "members", role })}>{t(role.locked ? "Members" : "Assign members")}</Button>
            </div> },
          ]} />
      </PageContainer>
      {editor?.kind === "members" && <MemberAssignment role={editor.role} close={close} save={save} />}
      {editor?.kind === "grants" && <GrantEditor role={editor.role} roles={roles} close={close} save={save} />}
      {editor?.kind === "user" && <UserAssignment roles={roles} close={close} save={update} />}
    </main>
  </StarterFrame>;
}
