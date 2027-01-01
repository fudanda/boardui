"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RiFileList2Line, RiFullscreenExitLine, RiFullscreenLine } from "@remixicon/react";
import { ChartPanel } from "@/components/application/analytics/presentation";
import { StarterFrame } from "@/components/application/app-shell/starter-frame";
import { EntityReference } from "@/components/application/configuration/details";
import { ExtensionLayout } from "@/components/application/page-layout/extension-layout";
import { FormField } from "@/components/application/pro-form/fields";
import { DrawerForm } from "@/components/application/pro-form/pro-form";
import { ProTable, type ProColumn, type TableQuery } from "@/components/application/pro-table/pro-table";
import { Button } from "@/components/base/buttons/button";
import { Descriptions, StatusTag } from "@/components/base/feedback/details";
import { ErrorState } from "@/components/base/feedback/feedback";
import { SearchField } from "@/components/base/search-field/search-field";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { findRecords, initialRecords, recordPath, type ExtensionRecord } from "./extension-demo";

function RecordDetails({ row, save }: { row: ExtensionRecord; save: (row: ExtensionRecord) => void }) {
  const t = useTranslate();
  const [editing, edit] = useState(false);
  return <ChartPanel title={t("Record details")} toolbar={<Button size="small" onClick={() => edit(true)}>{t("Edit")}</Button>}>
    <Descriptions items={[
      { label: t("Record ID"), value: row.id },
      { label: t("Code"), value: <bdi dir="ltr">{row.code}</bdi> },
      { label: t("Name"), value: <bdi>{row.name}</bdi> },
      { label: t("Region"), value: <bdi>{row.region || "—"}</bdi> },
    ]} />
    <DrawerForm isOpen={editing} onOpenChange={edit} recordKey={String(row.id)} mode="edit"
      title={t("Edit record")} description={row.code} initialValues={{ name: row.name, region: row.region ?? "" }}
      onSubmit={({ name, region }) => {
        if (!name.trim()) return { fields: { name: t("Required") } };
        save({ ...row, name: name.trim(), region: region.trim() || undefined });
      }}>
      {({ values, patch }) => <>
        <FormField name="name" required label={t("Name")} value={values.name} maxLength={128} onChange={name => patch({ name })} />
        <FormField name="region" label={t("Region")} value={values.region} maxLength={64} onChange={region => patch({ region })} />
      </>}
    </DrawerForm>
  </ChartPanel>;
}

export function ExtensionRecords() {
  const t = useTranslate();
  const path = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const [rows, update] = useState(initialRecords);
  const [keyword, change] = useState("");
  const [query, setQuery] = useState<TableQuery>({ page: 1, pageSize: 10 });
  const id = params.get("id");
  const standalone = params.get("layout") === "standalone";
  const row = rows.find(item => String(item.id) === id);
  const title = t("Extension records");
  const href = (key: string | null, alone = standalone) => recordPath(path, params.toString(), key, alone);
  const columns: ProColumn<ExtensionRecord>[] = [
    { id: "name", label: t("Name"), required: true, width: 220, sortable: true, value: item => item.name,
      render: item => <EntityReference entity={{ id: String(item.id), label: item.name }}
        onOpen={key => router.push(href(key))} /> },
    { id: "code", label: t("Code"), width: 140, sortable: true, value: item => item.code,
      render: item => <bdi dir="ltr">{item.code}</bdi> },
    { id: "region", label: t("Region"), width: 150, render: item => <bdi>{item.region || "—"}</bdi> },
    { id: "id", label: t("Record ID"), width: 120, sortable: true, value: item => item.id, render: item => item.id },
  ];
  function search(value: string) {
    change(value);
    setQuery({ ...query, page: 1 });
  }
  const content = <ExtensionLayout title={id === null ? title : row?.name ?? t("Record details")} standalone={standalone}
    onBack={id === null ? undefined : () => router.replace(href(null))}
    toolbar={<>
      <StatusTag color="blue">{t("Demo")}</StatusTag>
      <Button variant="secondary" size="small" leadingIcon={standalone ? RiFullscreenExitLine : RiFullscreenLine}
        onClick={() => router.replace(href(id, !standalone))}>{t(standalone ? "Exit standalone layout" : "Standalone layout")}</Button>
    </>}>
    {id === null
      ? <ProTable label={title} title={t("Records")} preferenceKey="demo:admin:extensions" columns={columns}
          getRowId={item => String(item.id)} data={findRecords(rows, keyword)} query={query} onQueryChange={setQuery}
          filtered={!!keyword.trim()} onReset={() => search("")}
          toolbar={<SearchField size="small" shape="rounded" value={keyword} maxLength={128} onChange={search}
            aria-label={t("Search records")} placeholder={t("Search records")} clearLabel={t("Clear search")} />} />
      : row ? <RecordDetails key={id} row={row} save={next => update(list => list.map(item => item.id === next.id ? next : item))} />
        : <ErrorState message={t("Record not found")} />}
  </ExtensionLayout>;
  if (standalone) return <main>{content}</main>;
  return <StarterFrame title={title} icon={RiFileList2Line}>
    <main className="min-h-0 min-w-0 bg-background-full">{content}</main>
  </StarterFrame>;
}
