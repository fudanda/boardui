"use client";

import { useState } from "react";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { Button } from "@/components/base/buttons/button";
import { ActionMenu } from "@/components/base/buttons/action-menu";
import { Banner, Empty, ErrorState, LoadingState, Result } from "@/components/base/feedback/feedback";
import { CopyButton, DateTimeText, Descriptions, EllipsisText, OverflowTagList, StatusTag } from "@/components/base/feedback/details";
import { AlertDialog } from "@/components/base/modal/modal";
import { ProTable, type TableQuery } from "@/components/application/pro-table/pro-table";
import { TableActions } from "@/components/application/pro-table/controls";
import { VirtualTable } from "@/components/application/pro-table/virtual-table";
import { FilterSelect, KeywordInput, QueryFilter } from "@/components/application/query-filter/query-filter";

export const enterpriseSamples = {
  "pro-table": [ProTable, {
    "Batch selection": function Example() {
      const t = useTranslate();
      const [keys, select] = useState<string[]>([]);
      const [query, setQuery] = useState<TableQuery>({ page: 1, pageSize: 5 });
      const [done, setDone] = useState<string[]>([]);
      const rows = Array.from({ length: 32 }, (_, i) => ({
        id: "REQ-" + (1020 + i), quantity: i % 7 + 1, minutes: i * 3, locked: i % 4 === 0,
      }));
      return <ProTable label={t("Requests")} data={rows} query={query} onQueryChange={setQuery}
        pageSizes={[5, 10, 20]} getRowId={row => row.id} preferenceKey="examples:requests"
        columns={[
          { id: "id", label: t("Request ID"), value: row => row.id, sortable: true, pinned: true },
          { id: "quantity", label: t("Quantity"), value: row => row.quantity, sortable: true, summary: "sum" },
          { id: "minutes", label: t("Duration (min)"), value: row => row.minutes, summary: "average" },
          { id: "status", label: t("Status"), render: row => t(row.locked ? "Read only" : done.includes(row.id) ? "Completed" : "Pending") },
          { id: "actions", label: t("Actions"), render: row => <TableActions label={row.id} actions={[
            { id: "mark", label: t("Mark complete"), disabledReason: row.locked ? t("Read only") : undefined,
              run: () => setDone([...done, row.id]) },
          ]} /> },
        ]}
        selection={{ scope: "across", keys, onChange: select, label: row => row.id, disabled: row => row.locked,
          actions: selected => <Button size="xs" onClick={() => { setDone([...done, ...selected]); select([]); }}>{t("Mark complete")}</Button> }} />;
    },
    "Current page": function Example() {
      const t = useTranslate();
      const [keys, select] = useState<string[]>([]);
      const [query, setQuery] = useState<TableQuery>({ page: 1, pageSize: 5 });
      const rows = Array.from({ length: 12 }, (_, i) => ({ id: "INV-" + i, quantity: i + 1 }));
      return <ProTable label={t("Invoices")} data={rows} query={query} onQueryChange={setQuery}
        getRowId={row => row.id} summaryScope="all" selection={{ scope: "page", keys, onChange: select, label: row => row.id }}
        columns={[
          { id: "id", label: t("Invoice"), value: row => row.id, summary: data => data.length },
          { id: "quantity", label: t("Quantity"), value: row => row.quantity, sortable: true, summary: "sum" },
        ]} />;
    },
  }],
  "virtual-table": [VirtualTable, {
    "Large dataset": function Example() {
      const t = useTranslate();
      const [rows] = useState(() => Array.from({ length: 10000 }, (_, i) => ({
        id: "REQ-" + (10001 + i), quantity: i % 20, minutes: i % 90,
      })));
      return <VirtualTable aria-label={t("Requests")} data={rows} height={320} getRowId={r => r.id} columns={[
        { key: "id", header: t("Request ID") },
        { key: "quantity", header: t("Quantity"), type: "number", summary: "sum" },
        { key: "minutes", header: t("Duration (min)"), type: "number" },
      ]} />;
    },
  }],
  "query-filter": [QueryFilter, {
    "Instant search": function Example() {
      const t = useTranslate();
      const empty = { keyword: "", devices: [] as string[] };
      const [value, change] = useState(empty);
      return <div className="grid gap-4">
        <QueryFilter instant value={value} empty={empty} onChange={change}>
          {({ draft, update }) => <>
            <KeywordInput label={t("Search")} value={draft.keyword} onChange={keyword => update({ keyword })} />
            <div className="min-w-0 flex-1 basis-48">
              <FilterSelect label={t("Device")} multiple value={draft.devices} onChange={devices => update({ devices })}
                options={["Mobile", "Desktop", "Tablet"].map(id => ({ id, label: t(id) }))} />
            </div>
          </>}
        </QueryFilter>
        <output className="text-body-regular wrap-anywhere text-text-secondary">
          {t("Applied filters")} · {[value.keyword, ...value.devices.map(t)].filter(Boolean).join(" / ") || t("All")}
        </output>
      </div>;
    },
    "Manual search": function Example() {
      const t = useTranslate();
      const [value, change] = useState({ keyword: "" });
      return <QueryFilter value={value} empty={{ keyword: "" }} onChange={change}
        describe={v => v.keyword ? [{ id: "q", label: v.keyword, clear: { keyword: "" } }] : []}>
        {({ draft, update, submit }) => <KeywordInput label={t("Search")} value={draft.keyword}
          onChange={keyword => update({ keyword })} onSubmit={submit} />}
      </QueryFilter>;
    },
  }],
  "action-menu": [ActionMenu, {
    "Default": function Example() {
      const t = useTranslate();
      const [archived, archive] = useState(false);
      return <div className="flex items-center gap-2">
        <StatusTag>{t(archived ? "Archived" : "Active")}</StatusTag>
        <ActionMenu actions={[
          { id: "archive", label: t(archived ? "Restore" : "Archive"), run: () => archive(!archived) },
          { id: "delete", label: t("Delete"), disabledReason: t("Read only"), run: () => {} },
        ]} />
      </div>;
    },
  }],
  "confirm-dialog": [AlertDialog, {
    "Retry": function Example() {
      const t = useTranslate();
      const [open, toggle] = useState(false);
      const [failed, fail] = useState(false);
      return <>
        <Button onClick={() => { fail(false); toggle(true); }}>{t("Try saving")}</Button>
        <AlertDialog isOpen={open} onOpenChange={toggle} title={t("Save changes")} variant="default"
          confirmLabel={t(failed ? "Retry" : "Save")} cancelLabel={t("Cancel")} pendingLabel={t("Saving")}
          onConfirm={async () => {
            await new Promise(resolve => setTimeout(resolve, 500));
            if (!failed) throw Error("Demo");
          }} onConfirmError={() => fail(true)}>
          {failed && <Banner tone="error">{t("Save failed. Try again.")}</Banner>}
        </AlertDialog>
      </>;
    },
  }],
  "banner": [Banner, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="grid gap-2">
        <Banner>{t("Read only")}</Banner>
        <Banner tone="warning">{t("Unsaved changes")}</Banner>
        <Banner tone="error">{t("Could not load data")}</Banner>
        <Banner tone="success">{t("Saved")}</Banner>
      </div>;
    },
  }],
  "result": [Result, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="grid gap-2 sm:grid-cols-2">
        <Result status={403} /><Result status={404} /><Result status="success" description={t("Saved")} /><Result status="error" />
      </div>;
    },
    "Empty": function Example() { return <Empty />; },
    "Loading": function Example() { return <LoadingState />; },
    "Retry": function Example() {
      const t = useTranslate();
      const [ok, retry] = useState(false);
      return ok ? <Result status="success" /> : <ErrorState message={t("Try again")} onRetry={() => retry(true)} />;
    },
  }, { "Empty": Empty, "Loading": LoadingState, "Retry": ErrorState }],
  "copy-button": [CopyButton, {
    "Default": function Example() { return <CopyButton value="hello@example.com" />; },
  }],
  "ellipsis-text": [EllipsisText, {
    "Default": function Example() {
      const t = useTranslate();
      const text = t("Sample devices only. Signing out here does not affect real accounts.");
      return <div className="grid w-36 gap-4"><EllipsisText>{text}</EllipsisText><EllipsisText lines={2}>{text}</EllipsisText></div>;
    },
  }],
  "status-tag": [StatusTag, {
    "Default": function Example() {
      const t = useTranslate();
      return <div className="flex gap-2"><StatusTag color="lime">{t("Active")}</StatusTag><StatusTag>{t("Idle")}</StatusTag></div>;
    },
    "Overflow": function Example() {
      const t = useTranslate();
      return <div className="w-36"><OverflowTagList tags={["Mobile", "Desktop", "Tablet", "Unknown"].map(t)} /></div>;
    },
  }, { "Overflow": OverflowTagList }],
  "descriptions": [Descriptions, {
    "Default": function Example() {
      const t = useTranslate();
      return <Descriptions items={[
        { label: t("Session ID"), value: "S-174" }, { label: t("Location"), value: null },
        { label: t("Signed in"), full: true, value: <DateTimeText timeZone="UTC" value="2026-01-01T18:05:00Z" /> },
      ]} />;
    },
    "Relative time": function Example() { return <DateTimeText value={0} relativeTo={7200000} />; },
  }, { "Relative time": DateTimeText }],
} as const;
