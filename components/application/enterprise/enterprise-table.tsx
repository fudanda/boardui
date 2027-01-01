"use client";

import { TableActions } from "@/components/application/pro-table/controls";
import { ProTable, type ProColumn, type ProTableProps } from "@/components/application/pro-table/pro-table";
import type { Action } from "@/components/base/buttons/action-menu";
import { StatusTag } from "@/components/base/feedback/details";
import { SearchField } from "@/components/base/search-field/search-field";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export type EnterpriseRow = {
  id: string;
  name: string;
  enabled: boolean;
  administrator?: string;
  external?: "active" | "paused";
};

export type EnterpriseTableProps<T extends EnterpriseRow = EnterpriseRow> = Pick<ProTableProps<T>,
  "query" | "onQueryChange" | "total" | "pageSizes" | "loading" | "error" | "onRefresh" |
  "preferenceKey" | "preference" | "onPreferenceChange"> & {
  /** Supply all local rows, or a server page together with total. */
  rows: readonly T[];
  keyword: string;
  onKeywordChange: (value: string) => void;
  externalLabel?: string;
  /** Return only permitted actions. Omit this callback to hide the actions column. */
  actions?: (row: T) => Action[];
};

const config = {
  name: { id: "name", label: "Enterprise name", required: true, width: 208 },
  source: { id: "source", label: "Authorization source", width: 160 },
  status: { id: "status", label: "Status", width: 104 },
  actions: { id: "actions", label: "Actions", required: true, width: 184 },
};

/** Shared column defaults for hosts that store a controlled table preference. */
export const enterpriseColumns = Object.values(config);

export function EnterpriseTable<T extends EnterpriseRow>({ rows, actions, keyword, onKeywordChange,
  externalLabel, ...table }: EnterpriseTableProps<T>) {
  const t = useTranslate();
  const remote = table.total != null;
  const term = keyword.trim().toLowerCase();
  const data = rows.filter(row => remote || row.name.toLowerCase().includes(term));
  const permitted = new Map<string, Action[]>();
  if (actions) {
    for (const row of data) {
      const choices = actions(row);
      if (choices.length) permitted.set(row.id, choices);
    }
  }
  const columns: ProColumn<T>[] = [
    { ...config.name, label: t(config.name.label), sortable: !remote, value: row => row.name,
      render: row => <div className="grid min-w-0 gap-1">
        <bdi className="text-body-medium wrap-anywhere">{row.name}</bdi>
        {row.administrator && <bdi className="text-body-2-regular wrap-anywhere text-text-secondary">{row.administrator}</bdi>}
      </div> },
    { ...config.source, label: t(config.source.label), render: row => row.external ?
      <div className="flex flex-wrap gap-1">
        <StatusTag color="blue">{externalLabel ?? t("External platform")}</StatusTag>
        {row.external === "paused" && <StatusTag>{t("Paused")}</StatusTag>}
      </div> : t("Local") },
    { ...config.status, label: t(config.status.label), render: row =>
      <StatusTag color={row.enabled ? "lime" : "soft"}>{t(row.enabled ? "Enabled" : "Disabled")}</StatusTag> },
  ];
  if (permitted.size) {
    columns.push({ ...config.actions, label: t(config.actions.label), pinEnd: true, render: row => {
      const items = permitted.get(row.id);
      return items ? <TableActions label={t("More actions") + " · " + row.name} actions={items} /> : "—";
    } });
  }
  function search(value: string) {
    onKeywordChange(value);
    table.onQueryChange({ ...table.query, page: 1 });
  }
  const title = t("Enterprise list");
  return <ProTable responsive {...table} label={title} title={title} data={data} getRowId={row => row.id}
    filtered={!!term} onReset={() => search("")} columns={columns}
    toolbar={<SearchField size="small" shape="rounded" value={keyword} maxLength={128} onChange={search}
      aria-label={t("Search enterprises")} placeholder={t("Search enterprises")} clearLabel={t("Clear search")} />} />;
}
