"use client";

import { useState } from "react";
import { RiAddLine, RiBuildingLine } from "@remixicon/react";
import { StarterFrame } from "@/components/application/app-shell/starter-frame";
import { PageContainer } from "@/components/application/page-layout/page-container";
import type { TableQuery } from "@/components/application/pro-table/pro-table";
import { Button } from "@/components/base/buttons/button";
import { StatusTag } from "@/components/base/feedback/details";
import { AlertDialog } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { EnterpriseForm, EnterpriseSetupReceipt, type EnterpriseFormValues } from "./enterprise-form";
import { EnterpriseTable } from "./enterprise-table";
import { initialCompanies, saveCompany, type Company } from "./companies";

export function EnterpriseManagement() {
  const t = useTranslate();
  const [companies, setCompanies] = useState(initialCompanies);
  const [keyword, setKeyword] = useState("");
  const [query, setQuery] = useState<TableQuery>({ page: 1, pageSize: 10 });
  const [editing, edit] = useState<Company | "new">();
  const [target, confirm] = useState<Company>();
  const [link, setLink] = useState("");
  const title = t("Platform enterprises");

  function issue() {
    setLink("https://example.invalid/setup#token=demo-" + crypto.randomUUID());
  }
  function save(values: EnterpriseFormValues) {
    if (!editing) return;
    const result = saveCompany(companies, editing, values);
    if ("error" in result) return { fields: { name: t(result.error) } };
    setCompanies(result.rows);
    if (editing === "new") {
      setKeyword("");
      setQuery(previous => ({ ...previous, page: 1 }));
    }
    if (result.issue) issue();
  }
  return <StarterFrame title={title} icon={RiBuildingLine}>
    <main className="min-h-0 min-w-0 bg-background-full">
      <PageContainer title={title} toolbar={<>
        <StatusTag color="blue">{t("Demo")}</StatusTag>
        <Button size="small" leadingIcon={RiAddLine} onClick={() => edit("new")}>{t("Create independent enterprise")}</Button>
      </>}>
        <EnterpriseTable preferenceKey="demo:admin:companies" rows={companies}
          keyword={keyword} onKeywordChange={setKeyword} query={query} onQueryChange={setQuery}
          actions={row => [
            ...(row.external ? [] : [
              { id: "assign", label: t("Assign administrator"), run: () => edit(row) },
              { id: "issue", label: t("Issue setup link"), run: issue },
            ]),
            { id: "toggle", label: t(row.enabled ? "Deactivate" : "Enable"), danger: row.enabled, run: () => confirm(row) },
          ]} />
      </PageContainer>
      {editing && <EnterpriseForm isOpen enterpriseName={editing === "new" ? undefined : editing.name}
        onOpenChange={open => { if (!open) edit(undefined); }} onSubmit={save} />}
      {target && <AlertDialog isOpen onOpenChange={open => { if (!open) confirm(undefined); }}
        title={t(target.enabled ? "Deactivate enterprise?" : "Enable enterprise?")} description={<bdi>{target.name}</bdi>}
        variant={target.enabled ? "danger" : "default"} cancelLabel={t("Cancel")} confirmLabel={t(target.enabled ? "Deactivate" : "Enable")}
        onConfirm={() => setCompanies(companies.map(row => row.id === target.id ? { ...row, enabled: !row.enabled } : row))} />}
      <EnterpriseSetupReceipt link={link} onClose={() => setLink("")} />
    </main>
  </StarterFrame>;
}
