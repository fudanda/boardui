"use client";

import { useState } from "react";
import { FilterBuilder } from "@/components/application/data-tools/filter-builder";
import { matchesFilter, type FilterField, type FilterGroup } from "@/components/application/data-tools/filters";
import { SavedViews } from "@/components/application/data-tools/saved-views";
import { type SavedView, type TableView } from "@/components/application/data-tools/views";
import { DiffViewer, FieldDiff, JsonDiff, TextDiff, PermissionDiff } from "@/components/application/data-tools/diff-viewer";
import { ProTable, type ProColumn } from "@/components/application/pro-table/pro-table";
import { tablePreference } from "@/components/application/pro-table/model";
import { FilterSelect } from "@/components/application/query-filter/query-filter";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export const dataSamples = {
  "filter-builder": [FilterBuilder, {
    "Default": function Example() {
      const t = useTranslate();
      const fields: FilterField[] = [
        { id: "status", type: "choice", label: t("Status"), options: [
          { id: "active", label: t("Enabled") }, { id: "inactive", label: t("Disabled") },
        ] },
        { id: "name", type: "text", label: t("Name") },
        { id: "logins", type: "number", label: t("Login count") },
        { id: "date", type: "date", label: t("Last sign-in") },
      ];
      const rows = [
        { name: "Lin", status: "active", logins: 12, date: "2026-12-12" },
        { name: "Ann", status: "active", logins: 3, date: "2026-12-21" },
        { name: "Jay", status: "inactive", logins: 21, date: "2026-12-15" },
        { name: "Laura", status: "active", logins: 4, date: "2026-12-09" },
      ];
      const [value, change] = useState<FilterGroup>({ combinator: "and", rules: [
        { field: "status", operator: "eq", value: "active" },
        { combinator: "or", rules: [
          { field: "logins", operator: "gt", value: "10" },
          { field: "name", operator: "startsWith", value: "L" },
        ] },
      ] });
      const [applied, apply] = useState(value);
      const people = rows.filter(row => matchesFilter(fields, applied, row));
      return <div className="grid min-w-0 grid-cols-1 gap-4">
        <FilterBuilder fields={fields} value={value} onChange={change} onApply={apply} />
        <output className="flex flex-wrap items-center gap-2 text-body-2-medium text-text-secondary">
          {t("Matching members")} · {people.length} / {rows.length}
          {people.map(person => <span key={person.name} className="rounded-full bg-accent-500/10 px-3 py-1 text-(--fanoquench-ui-emphasis)">{person.name}</span>)}
        </output>
      </div>;
    },
    "Validation": function Example() {
      const t = useTranslate();
      const [value, change] = useState<FilterGroup>({ combinator: "and", rules: [
        { field: "duration", operator: "gt", value: "abc" },
        { field: "date", operator: "eq", value: "2026-02-30" },
      ] });
      return <FilterBuilder maxDepth={1} fields={[
        { id: "duration", label: t("Duration"), type: "number" },
        { id: "date", label: t("Date"), type: "date" },
      ]} value={value} onChange={change} />;
    },
  }],
  "saved-views": [SavedViews, {
    "Default": function Example() {
      const t = useTranslate();
      const data = [
        { name: "Ann Press", team: "Design", logins: 24 },
        { name: "John Clarkson", team: "Engineering", logins: 52 },
        { name: "Maria Lubin", team: "Support team", logins: 14 },
        { name: "Jaydon Aminoff", team: "Design", logins: 38 },
        { name: "Aspen Lubin", team: "Engineering", logins: 32 },
        { name: "Livia Saris", team: "Design", logins: 22 },
      ];
      const columns: ProColumn<typeof data[number]>[] = [
        { id: "name", label: t("Name"), value: row => row.name, required: true, sortable: true },
        { id: "team", label: t("Department"), value: row => t(row.team), sortable: true },
        { id: "logins", label: t("Login count"), value: row => row.logins, sortable: true },
      ];
      const [views, save] = useState<SavedView<string>[]>(() => [
        { id: "all", name: t("All members"), locked: true,
          value: { filters: "", pageSize: 5, columns: tablePreference(columns) } },
        { id: "design", name: t("Design"), value: { filters: "Design", pageSize: 3,
          columns: tablePreference(columns, { density: "compact", hidden: ["team"] }),
          sort: { id: "logins", descending: true } } },
      ]);
      const [active, select] = useState<string | null>("all");
      const [current, update] = useState<TableView<string>>(views[0].value);
      const [page, go] = useState(1);
      return <div className="grid min-w-0 grid-cols-1 gap-4">
        <SavedViews views={views} activeId={active} current={current} onChange={save}
          onSelect={(id, view) => { select(id); update(view); go(1); }} />
        <ProTable label={t("Members")} columns={columns} getRowId={row => row.name}
          data={data.filter(row => !current.filters || row.team === current.filters)}
          query={{ page, pageSize: current.pageSize, sort: current.sort }} pageSizes={[3, 5, 10]}
          onQueryChange={({ page, pageSize, sort }) => { go(page); update({ ...current, pageSize, sort }); }}
          preference={current.columns} onPreferenceChange={columns => update({ ...current, columns })}
          title={<FilterSelect label={t("Department")} value={current.filters} allLabel={t("All departments")}
            options={["Design", "Engineering", "Support team"].map(id => ({ id, label: t(id) }))}
            onChange={filters => { update({ ...current, filters }); go(1); }} />} />
        <p className="text-body-2-regular text-text-secondary">{t("Try saving your filters, sort and column settings. Refresh to reset this demo.")}</p>
      </div>;
    },
  }],
  "diff-viewer": [DiffViewer, {
    "Default": function Example() {
      const t = useTranslate();
      const [mode, set] = useState("fields");
      return <div className="grid min-w-0 grid-cols-1 justify-items-start gap-4">
        <SegmentedControl className="max-w-full flex-wrap" aria-label={t("Compare changes")} selectedKeys={[mode]}
          onSelectionChange={keys => set(String([...keys][0]))}>
          <SegmentedControlItem id="fields">{t("Fields")}</SegmentedControlItem>
          <SegmentedControlItem id="permissions">{t("Permissions")}</SegmentedControlItem>
        </SegmentedControl>
        <div className="w-full min-w-0">
          {mode === "fields" ?
            <DiffViewer mode="fields" before={{ name: "Ann Press", role: t("Viewer"), department: t("Design"), alias: "Ann" }}
              after={{ name: "Ann Press", role: t("Admin"), department: t("Engineering"), team: t("Support team") }}
              labels={{ name: t("Name"), role: t("Role"), department: t("Department"), alias: t("Nickname"), team: t("Team") }} /> :
            <DiffViewer mode="permissions" before={["read", "download"]} after={["read", "edit", "invite"]}
              labels={{ read: t("View"), download: t("Download"), edit: t("Edit"), invite: t("Invite") }} />}
        </div>
      </div>;
    },
  }],
  "field-diff": [FieldDiff, {
    "Default": function Example() {
      const t = useTranslate();
      return <FieldDiff defaultChangesOnly={false} before={{ name: "Jay", role: t("Member"), department: t("Design") }}
        after={{ name: "Jay", role: t("Admin"), nickname: "J." }}
        labels={{ name: t("Name"), role: t("Role"), department: t("Department"), nickname: t("Nickname") }} />;
    },
  }],
  "json-diff": [JsonDiff, {
    "Default": function Example() {
      return <JsonDiff defaultChangesOnly={false} maskKeys={["tenantId"]}
        before={{ tenantId: "demo-a", auth: { token: "example", expires: 30 }, flags: ["search", "chat"] }}
        after={{ tenantId: "demo-b", auth: { token: "sample", expires: 60, otpRequired: true }, flags: ["search"] }} />;
    },
    "Invalid JSON": function Example() {
      return <JsonDiff before={'{"name":'} after={{ name: "Ann" }} />;
    },
  }],
  "text-diff": [TextDiff, {
    "Default": function Example() {
      return <TextDiff defaultChangesOnly={false}
        before={"[workspace]\nlocale = en-US\nlayout = vertical\ndensity = compact\nlegacy = true"}
        after={"[workspace]\nlocale = zh-CN\nmode = dark\nlayout = vertical\ndensity = compact"} />;
    },
  }],
  "permission-diff": [PermissionDiff, {
    "Default": function Example() {
      const t = useTranslate();
      return <PermissionDiff before={["members.read", "members.write", "roles.read"]}
        after={["members.read", "members.invite", "roles.read", "roles.write"]}
        labels={{ "members.read": t("Members") + " · " + t("View"), "members.write": t("Members") + " · " + t("Edit"),
          "members.invite": t("Members") + " · " + t("Invite"), "roles.read": t("Role") + " · " + t("View"),
          "roles.write": t("Role") + " · " + t("Edit") }} />;
    },
  }],
} as const;
