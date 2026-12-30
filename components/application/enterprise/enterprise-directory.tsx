"use client";

import { useRef, useState, type RefObject } from "react";
import { RiAddLine, RiBookOpenLine, RiBuildingLine, RiGroupLine, RiPriceTag3Line, RiStarFill, RiStarLine } from "@remixicon/react";
import type { FormGuard } from "@/components/application/pro-form/form";
import { StarterFrame } from "@/components/application/app-shell/starter-frame";
import { PageContainer } from "@/components/application/page-layout/page-container";
import { MasterDetailLayout } from "@/components/application/page-layout/master-detail-layout";
import { NavListPanel } from "@/components/application/page-layout/nav-list-panel";
import { SectionNavigation } from "@/components/application/page-layout/section-navigation";
import { ProTable, type TableQuery } from "@/components/application/pro-table/pro-table";
import { memberName } from "@/components/application/team-members/sample-team";
import { UserPreviewCard } from "@/components/application/organization/user-display";
import { Button } from "@/components/base/buttons/button";
import { Descriptions, StatusTag } from "@/components/base/feedback/details";
import { SearchField } from "@/components/base/search-field/search-field";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { dictionaries, groups } from "./directories";
import { UserFileActions } from "./user-file-actions";
import { createUser, EntryTable, UserEditor, type DirectoryUser, type Entry } from "./directory-forms";

function DictionaryDetail({ dictionary, entries, save, guard }: {
  dictionary: Omit<typeof dictionaries[number], "values">; entries: Entry[]; save: (entry: Entry) => void; guard: RefObject<FormGuard | null>;
}) {
  const t = useTranslate();
  return <SectionNavigation sections={[
    { id: "entries", label: t("Dictionary entries"), hideHeading: true, content:
      <EntryTable entries={entries} save={save} guard={guard} /> },
    { id: "metadata", label: t("Dictionary details"), content:
      <Descriptions items={[
        { label: t("Name"), value: t(dictionary.label) },
        { label: t("Dictionary code"), value: <bdi dir="ltr">{dictionary.id}</bdi> },
        { label: t("Used in"), value: t(dictionary.area) },
        { label: t("Default value"), value: entries.reduce((a, b) => Number(a.order) <= Number(b.order) ? a : b).label },
      ]} /> },
    { id: "mapping", label: t("Value mapping"), content:
      <div className="grid divide-y divide-separator-border">
        {entries.map(row => <div key={row.code} className="flex flex-wrap items-center justify-between gap-2 py-3 text-body-regular text-text-primary">
          <bdi dir="ltr" className="font-mono text-text-secondary">{row.code}</bdi>{row.label}
        </div>)}
      </div> },
  ]} />;
}

function UserDetail({ group, all, save, replace }: {
  group: { id: string; label: string; people: DirectoryUser[] }; all: DirectoryUser[]; save: (user: DirectoryUser) => void;
  replace: (users: DirectoryUser[]) => void;
}) {
  const t = useTranslate();
  const [editor, edit] = useState<{ user: DirectoryUser; readOnly?: boolean }>();
  const [query, change] = useState<TableQuery>({ page: 1, pageSize: 5 });
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const people = group.people.filter(person => [memberName(person, t), person.name, person.email]
    .some(field => field.toLowerCase().includes(term)));
  function filter(value: string) {
    setSearch(value);
    change({ ...query, page: 1 });
  }
  return <SectionNavigation sections={[
    { id: "users", label: t("User list"), hideHeading: true, content: <div className="grid grid-cols-1 gap-3">
      <SearchField shape="rounded" placeholder={t("Search by name or email")} clearLabel={t("Clear search")}
        value={search} onChange={filter} />
      <ProTable label={t("User list")} title={<>{t("User list")}<StatusTag>{people.length}</StatusTag></>}
        data={people} getRowId={person => person.id} query={query} onQueryChange={change} pageSizes={[5, 10, 20]}
        toolbar={rows => <>
          <UserFileActions department={group.id} label={t(group.label)} all={all} filtered={rows} search={search.trim()}
            replace={next => { replace(next); filter(""); }} />
          <Button size="small" leadingIcon={RiAddLine} onClick={() => edit({ user: createUser(group.id) })}>{t("Add user")}</Button>
        </>}
        filtered={!!term} onReset={() => filter("")} preferenceKey="demo:admin:users"
        columns={[
          { id: "person", label: t("User"), sortable: true, width: 264, minWidth: 180, value: p => memberName(p, t) || p.email,
            render: p => <UserPreviewCard user={{ name: memberName(p, t) || t("Invited"), account: p.email,
              photo: p.photo, department: p.teams.map(team => t(team)).join(" · ") }}>{t(p.role)} · {t(p.activity)}</UserPreviewCard> },
          { id: "role", label: t("Role"), sortable: true, width: 134, value: p => t(p.role) },
          { id: "status", label: t("Status"), width: 136, render: p =>
            <StatusTag color={p.status === "Members" ? "lime" : "soft"}>{t(p.status === "Members" ? "Enabled" : p.status)}</StatusTag> },
          { id: "last", label: t("Last active"), width: 136, value: p => t(p.activity) },
          { id: "actions", label: t("Actions"), width: 164, required: true, render: user =>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="small" data-edit-user onClick={() => edit({ user })}>{t("Edit")}</Button>
              <Button variant="ghost" size="small" data-view-user onClick={() => edit({ user, readOnly: true })}>{t("View")}</Button>
            </div> },
        ]} />
      {editor && <UserEditor user={editor.user} readOnly={!!editor.readOnly} all={all} close={() => edit(undefined)}
        save={user => { if (!editor.user.id) filter(""); save(user); }} />}
    </div> },
    { id: "roles", label: t("Role distribution"), content:
      <Descriptions items={["Owner", "Admin", "Member", "Viewer"].map(role => ({
        label: t(role), value: group.people.filter(person => person.role === role).length,
      }))} /> },
    { id: "security", label: t("Sign-in security"), content:
      <Descriptions items={[
        { label: t("Two-factor enabled"), value: group.people.filter(p => p.twoFactor).length },
        { label: t("Two-factor disabled"), value: group.people.filter(p => !p.twoFactor).length },
      ]} /> },
  ]} />;
}

export function DictionaryManagement() {
  return <EnterpriseDirectory kind="dictionaries" />;
}

export function UserManagement() {
  return <EnterpriseDirectory kind="users" />;
}

function EnterpriseDirectory({ kind }: { kind: "dictionaries" | "users" }) {
  const t = useTranslate();
  const users = kind === "users";
  const guard = useRef<FormGuard>(null);
  const [people, setPeople] = useState<DirectoryUser[]>(() => groups[0].people.map(person => ({
    ...person, id: person.email, contacts: [], until: null, tags: [],
  })));
  const [changes, update] = useState<Record<string, Entry[]>>({});
  const records = users ? groups.map(group => ({
    ...group, people: people.filter(user => group.id === "all" || (group.id === "unassigned" ? !user.teams.length : user.teams.includes(group.id))),
  })) : dictionaries.map(dictionary => {
    const saved = changes[dictionary.id] ?? [];
    const original = dictionary.values.map((text, index) => {
      const code = text.toUpperCase().replaceAll(" ", "_");
      return { id: code, code, label: t(text), order: String(index + 1) };
    });
    const added = saved.filter(row => !original.some(item => item.id === row.id));
    return { ...dictionary, values: [...added, ...original.map(row => saved.find(item => item.id === row.id) ?? row)] };
  });
  const [selected, select] = useState(records[0].id);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [onlyFavorites, showFavorites] = useState(false);
  const current = records.find(record => record.id === selected)!;
  const title = t(users ? "User management" : "Dictionary management");
  const listTitle = t(users ? "Departments" : "Dictionaries");
  const items = records.filter(record => !onlyFavorites || favorites.includes(record.id)).map(record => {
    const favorite = favorites.includes(record.id);
    const Icon = favorite ? RiStarFill : users ? RiBuildingLine : RiPriceTag3Line;
    return {
      id: record.id, label: t(record.label), keywords: record.id + " " + record.label,
      description: users ? undefined : record.id,
      leading: <Icon className="size-4 shrink-0" aria-hidden />,
      trailing: <StatusTag>{"people" in record ? record.people.length : record.values.length}</StatusTag>,
      actions: [{ id: "favorite", label: t(favorite ? "Remove from favorites" : "Add to favorites"),
        run: () => setFavorites(previous => favorite ? previous.filter(id => id !== record.id) : [...previous, record.id]) }],
    };
  });

  return <StarterFrame title={title} icon={users ? RiGroupLine : RiBookOpenLine}>
    <main className="min-h-0 min-w-0 bg-background-full">
      <PageContainer title={title} scroll="panels" toolbar={<>
        <StatusTag color="blue">{t("Demo")}</StatusTag>
        <Button size="small" variant={onlyFavorites ? "primary" : "secondary"} leadingIcon={onlyFavorites ? RiStarFill : RiStarLine}
          aria-pressed={onlyFavorites} onClick={() => showFavorites(!onlyFavorites)}>{t("Favorites")} · {favorites.length}</Button>
      </>}>
        <MasterDetailLayout selectedKey={selected} onSelectionChange={select}
          preferenceKey={"demo:admin:" + kind} detailTitle={t(current.label)}
          master={open => <NavListPanel title={listTitle} searchLabel={t(users ? "Search departments" : "Search dictionaries")}
            pageSize={users ? 6 : 8} items={items} selectedKey={selected} onSelectionChange={id => {
              if (id !== selected && guard.current) guard.current.requestLeave(() => open(id));
              else open(id);
            }} />}>
          {"people" in current ? <UserDetail key={selected} group={current} all={people} replace={setPeople}
            save={user => setPeople(previous => previous.some(row => row.id === user.id) ?
              previous.map(row => row.id === user.id ? user : row) : [user, ...previous])} /> :
            <DictionaryDetail key={selected} dictionary={current} entries={current.values} guard={guard}
              save={entry => update(previous => ({ ...previous, [selected]: [entry, ...(previous[selected] ?? []).filter(row => row.id !== entry.id)] }))} />}
        </MasterDetailLayout>
      </PageContainer>
    </main>
  </StarterFrame>;
}
