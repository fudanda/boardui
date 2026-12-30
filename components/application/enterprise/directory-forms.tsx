"use client";

import { useState, type RefObject } from "react";
import { RiAddLine } from "@remixicon/react";
import { FormField, FormGrid, FormList, FormSection } from "@/components/application/pro-form/fields";
import { type FormGuard, type FormState } from "@/components/application/pro-form/form";
import { DrawerForm, ModalForm } from "@/components/application/pro-form/pro-form";
import { EditableTable } from "@/components/application/pro-table/editable-table";
import { type TableQuery } from "@/components/application/pro-table/pro-table";
import { memberName } from "@/components/application/team-members/sample-team";
import { type Person } from "@/components/application/team-members/team";
import { Button } from "@/components/base/buttons/button";
import { CheckCard } from "@/components/base/check-card/check-card";
import { DateTimePicker } from "@/components/base/date-picker/date-time-picker";
import { StatusTag } from "@/components/base/feedback/details";
import { TagInput } from "@/components/base/tag-input/tag-input";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { groups } from "./directories";

export type DirectoryUser = Person & {
  id: string;
  tags: string[];
  contacts: { id: string; email: string }[];
  until: string | null;
};

export function createUser(department: string): DirectoryUser {
  return { id: "", email: "", name: "", role: "Member", status: "Members", activity: "Never", twoFactor: false,
    teams: ["all", "unassigned"].includes(department) ? [] : [department], tags: [], contacts: [], until: null };
}

const pause = () => new Promise<void>(resolve => window.setTimeout(resolve, 300));
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function UserFields({ form }: { form: FormState<DirectoryUser> }) {
  const { values, patch, readOnly } = form;
  const t = useTranslate();
  const email = (text: string) => emailPattern.test(text.trim()) ? undefined : t("Enter a valid email address.");
  const roles: DirectoryUser["role"][] = values.role === "Owner" ? ["Owner"] : ["Admin", "Member", "Viewer"];
  return <>
    <FormSection title={t("Basic information")}>
      <FormGrid>
        <FormField name="name" label={t("Full name")} required value={values.name} onChange={name => patch({ name })} />
        <FormField name="email" label={t("Email")} type="email" required value={values.email} validate={email}
          onChange={email => patch({ email })} />
        <div className="col-span-full">
          <TagInput label={t("Tags")} value={values.tags} onChange={tags => patch({ tags })} max={8} isDisabled={readOnly} />
        </div>
      </FormGrid>
    </FormSection>
    <FormSection title={t("Access settings")}>
      <div className="grid grid-cols-1 gap-4">
        <CheckCard label={t("Role")} options={roles.map(id => ({ id, label: t(id) }))}
          isDisabled={readOnly || values.role === "Owner"} value={values.role}
          onChange={id => patch({ role: roles.find(role => role === id)!, until: id === "Viewer" ? values.until : null })} />
        {values.role === "Viewer" && <DateTimePicker label={t("Access expires")} timeZone="Asia/Shanghai"
          value={values.until} isDisabled={readOnly} onChange={until => patch({ until })} />}
        <CheckCard label={t("Departments")} multiple isDisabled={readOnly}
          options={groups.slice(1, -1).map(group => ({ id: group.id, label: t(group.label) }))}
          value={values.teams} onChange={teams => patch({ teams })} />
      </div>
    </FormSection>
    <FormSection title={t("Additional contacts")} collapsible>
      <FormList label={t("Backup emails")} value={values.contacts} getKey={row => row.id} max={5} isDisabled={readOnly}
        create={() => ({ id: crypto.randomUUID(), email: "" })}
        onChange={(contacts, key) => patch({ contacts }, ["contacts." + key])}>
        {(item, update, id) => <FormField name={"contacts." + id} label={t("Backup email")} type="email"
          hideLabel placeholder={t("Backup email")} required value={item.email} validate={email}
          onChange={email => update({ ...item, email })} />}
      </FormList>
    </FormSection>
  </>;
}

export function UserEditor({ user, all, close, save, readOnly }: {
  user: DirectoryUser; all: DirectoryUser[]; close: () => void; save: (user: DirectoryUser) => void; readOnly: boolean;
}) {
  const t = useTranslate();
  const Overlay = user.id ? DrawerForm : ModalForm;
  const [initial] = useState(() => ({ ...user, name: memberName(user, t) }));
  return <Overlay<DirectoryUser> isOpen onOpenChange={open => { if (!open) close(); }} recordKey={user.id}
    title={t(readOnly ? "User details" : user.id ? "Edit user" : "Add user")} description={t("Changes apply to this demo until you refresh.")}
    initialValues={initial} mode={readOnly ? "read" : user.id ? "edit" : "create"}
    load={user.id ? async () => { await pause(); return initial; } : undefined}
    validate={async values => {
      await pause();
      if (all.some(row => row.id !== user.id && row.email.toLowerCase() === values.email.trim().toLowerCase())) {
        return { fields: { email: t("This email is already in use.") } };
      }
    }} onSubmit={pause}
    onSaved={values => save({ ...values, id: user.id || crypto.randomUUID(), email: values.email.trim(),
      name: values.name === initial.name ? user.name : values.name.trim() })}>
    {form => <UserFields form={form} />}
  </Overlay>;
}

export type Entry = { id: string; label: string; code: string; order: string };

function EntryField({ form, name, inline = false }: { form: FormState<Entry>; name: "label" | "code" | "order"; inline?: boolean }) {
  const t = useTranslate();
  const label = t(name === "label" ? "Display name" : name === "code" ? "Entry code" : "Sort order");
  return <FormField label={label} name={name} hideLabel={inline} value={form.values[name]} required
    inputMode={name === "order" ? "numeric" : undefined}
    validate={value => {
      if (name === "code" && !/^[A-Z][A-Z0-9_]*$/.test(value)) return t("Use uppercase letters, numbers and underscores. Start with a letter.");
      if (name === "order" && !/^[1-9]\d{0,5}$/.test(value)) return t("Enter an integer from 1 to 999999.");
    }} onChange={value => form.patch({ [name]: value })} />;
}

export function EntryTable({ entries, save, guard }: {
  entries: Entry[]; save: (entry: Entry) => void; guard: RefObject<FormGuard | null>;
}) {
  const t = useTranslate();
  const [query, change] = useState<TableQuery>({ page: 1, pageSize: 5 });
  const [editor, open] = useState<Entry>();
  const Overlay = editor?.id ? DrawerForm : ModalForm;
  async function validate(row: Entry) {
    await pause();
    if (entries.some(item => item.id !== row.id && row.code === item.code)) {
      return { fields: { code: t("This code already exists.") } };
    }
  }
  function commit(row: Entry) {
    save({ ...row, label: row.label.trim(), id: row.id || crypto.randomUUID() });
    if (!row.id) change({ pageSize: query.pageSize, page: 1 });
  }
  return <>
    <EditableTable label={t("Dictionary entries")} title={<>{t("Dictionary entries")}<StatusTag>{entries.length}</StatusTag></>}
      data={entries} getRowId={row => row.id} pageSizes={[5, 10]} query={query} onQueryChange={change}
      guardRef={guard} onSave={pause} validate={validate} onSaved={commit}
      toolbar={<Button size="small" leadingIcon={RiAddLine} onClick={() => guard.current?.requestLeave(() =>
        open({ id: "", label: "", code: "", order: String(entries.length + 1) }))}>{t("Add entry")}</Button>}
      rowActions={(row, form) => <Button size="small" variant="ghost" onClick={() => form.requestLeave(() => open(row))}>
        {t("Edit")}
      </Button>}
      columns={[
        { id: "label", label: t("Display name"), value: row => row.label, sortable: true, width: 180,
          edit: form => <EntryField form={form} name="label" inline />,
          render: row => <StatusTag color={row.order === "1" ? "blue" : "soft"}>{row.label}</StatusTag> },
        { id: "code", label: t("Entry code"), value: row => row.code, width: 180,
          edit: form => <EntryField form={form} name="code" inline />,
          render: row => <bdi dir="ltr" className="font-mono">{row.code}</bdi> },
        { id: "order", label: t("Sort order"), value: row => Number(row.order), sortable: true, width: 120,
          edit: form => <EntryField form={form} name="order" inline /> },
      ]} />
    {editor && <Overlay<Entry> isOpen onOpenChange={active => { if (!active) open(undefined); }}
      title={t(editor.id ? "Edit entry" : "Add entry")} description={t("Changes apply to this demo until you refresh.")}
      initialValues={editor} mode={editor.id ? "edit" : "create"} validate={validate} onSubmit={pause} onSaved={commit}>
      {form => <FormGrid>
        <div className="col-span-full"><EntryField form={form} name="label" /></div>
        <EntryField form={form} name="code" />
        <EntryField form={form} name="order" />
      </FormGrid>}
    </Overlay>}
  </>;
}
