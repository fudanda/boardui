"use client";

import { useState } from "react";
import { RiBookOpenLine, RiBuildingLine, RiGroupLine, RiPriceTag3Line, RiStarFill, RiStarLine } from "@remixicon/react";
import { StarterFrame } from "@/components/application/app-shell/starter-frame";
import { PageContainer } from "@/components/application/page-layout/page-container";
import { MasterDetailLayout } from "@/components/application/page-layout/master-detail-layout";
import { NavListPanel } from "@/components/application/page-layout/nav-list-panel";
import { SectionNavigation } from "@/components/application/page-layout/section-navigation";
import { ProTable, type TableQuery } from "@/components/application/pro-table/pro-table";
import { memberName } from "@/components/application/team-members/sample-team";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { Descriptions, StatusTag } from "@/components/base/feedback/details";
import { SearchField } from "@/components/base/search-field/search-field";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { dictionaries, groups } from "./directories";

function DictionaryDetail({ dictionary }: { dictionary: typeof dictionaries[number] }) {
  const t = useTranslate();
  const [query, change] = useState<TableQuery>({ page: 1, pageSize: 5 });
  const entries = dictionary.values.map((text, index) => ({
    code: text.toUpperCase().replaceAll(" ", "_"), label: t(text), order: index + 1,
  }));
  return <SectionNavigation sections={[
    { id: "entries", label: t("Dictionary entries"), hideHeading: true, content:
      <ProTable label={t("Dictionary entries")} title={<>{t("Dictionary entries")}<StatusTag>{entries.length}</StatusTag></>}
        data={entries} getRowId={row => row.code} pageSizes={[5, 10]} query={query} onQueryChange={change}
        columns={[
          { id: "label", label: t("Display name"), value: row => row.label, sortable: true,
            render: row => <StatusTag color={row.order === 1 ? "blue" : "soft"}>{row.label}</StatusTag> },
          { id: "code", label: t("Entry code"), value: row => row.code, width: 180,
            render: row => <bdi dir="ltr" className="font-mono">{row.code}</bdi> },
          { id: "order", label: t("Sort order"), value: row => row.order, sortable: true, width: 120 },
        ]} /> },
    { id: "metadata", label: t("Dictionary details"), content:
      <Descriptions items={[
        { label: t("Name"), value: t(dictionary.label) },
        { label: t("Dictionary code"), value: <bdi dir="ltr">{dictionary.id}</bdi> },
        { label: t("Used in"), value: t(dictionary.area) },
        { label: t("Default value"), value: entries[0].label },
      ]} /> },
    { id: "mapping", label: t("Value mapping"), content:
      <div className="grid divide-y divide-separator-border">
        {entries.map(row => <div key={row.code} className="flex flex-wrap items-center justify-between gap-2 py-3 text-body-regular text-text-primary">
          <bdi dir="ltr" className="font-mono text-text-secondary">{row.code}</bdi>{row.label}
        </div>)}
      </div> },
  ]} />;
}

function UserDetail({ group }: { group: typeof groups[number] }) {
  const t = useTranslate();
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
        data={people} getRowId={person => person.email} query={query} onQueryChange={change} pageSizes={[5, 10, 20]}
        filtered={!!term} onReset={() => filter("")} preferenceKey="demo:admin:users"
        columns={[
          { id: "person", label: t("User"), sortable: true, width: 264, minWidth: 180, value: p => memberName(p, t) || p.email,
            render: p => <div className="flex items-center gap-2">
              <Avatar size="md" src={p.photo} initials={(memberName(p, t) || p.email)[0].toUpperCase()} color="blue" />
              <div className="grid min-w-0 gap-0.5">
                <span className="truncate">{memberName(p, t) || t("Invited")}</span>
                <bdi dir="ltr" className="truncate text-caption-1-medium text-text-secondary">{p.email}</bdi>
              </div>
            </div> },
          { id: "role", label: t("Role"), sortable: true, width: 134, value: p => t(p.role) },
          { id: "status", label: t("Status"), width: 136, render: p =>
            <StatusTag color={p.status === "Members" ? "lime" : "soft"}>{t(p.status === "Members" ? "Enabled" : p.status)}</StatusTag> },
          { id: "last", label: t("Last active"), width: 136, value: p => t(p.activity) },
        ]} />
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
  const records = users ? groups : dictionaries;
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
            pageSize={users ? 6 : 8} items={items} selectedKey={selected} onSelectionChange={open} />}>
          {"people" in current ? <UserDetail key={selected} group={current} /> :
            <DictionaryDetail key={selected} dictionary={current} />}
        </MasterDetailLayout>
      </PageContainer>
    </main>
  </StarterFrame>;
}
