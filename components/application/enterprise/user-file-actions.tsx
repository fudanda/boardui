"use client";

import { useMemo, useRef, useState } from "react";
import { OverflowList } from "@/components/base/interactions/overflow-list";
import { ImportDialog } from "@/components/application/data-transfer/import-dialog";
import { ExportButton } from "@/components/application/data-transfer/export-button";
import { memberName } from "@/components/application/team-members/sample-team";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { createUser, type DirectoryUser } from "./directory-forms";
import { applyUsers, exportUsers, previewUsers, userTemplate } from "./user-files";

async function pause(signal: AbortSignal) {
  await new Promise<void>(resolve => setTimeout(resolve, 500));
  signal.throwIfAborted();
}

export function UserFileActions({ department, label, search, all, filtered, replace }: {
  department: string; label: string; search: string; all: DirectoryUser[]; filtered: readonly DirectoryUser[];
  replace: (users: DirectoryUser[]) => void;
}) {
  const t = useTranslate();
  const [open, show] = useState(false);
  const committed = useRef<DirectoryUser[] | null>(null);
  const [failCommit, setFailCommit] = useState(false);
  const [failExport, setFailExport] = useState(false);
  const template = useMemo(() => ({ name: "users-template.csv", blob: new Blob([userTemplate], { type: "text/csv;charset=utf-8" }) }), []);
  return <>
    <ImportDialog isOpen={open} onOpenChange={value => {
      show(value);
      setFailCommit(false);
      // Mount the new preview buttons only once the result dialog releases the inert table.
      if (!value && committed.current) {
        replace(committed.current);
        committed.current = null;
      }
    }} scopeKey={department}
      title={t("Import users")} template={template}
      description={<>{label} · {t("Use fictional users only. New users are members. Updates change names only.")}</>}
      strategies={[
        { id: "skip", label: t("Skip duplicates"), description: t("Keep existing users") },
        { id: "update", label: t("Update duplicates"), description: t("Match by email") },
      ]}
      onPreview={async ({ file, strategy }, signal) => {
        const buffer = await file.arrayBuffer();
        await pause(signal);
        let text: string;
        try { text = new TextDecoder("utf-8", { fatal: true }).decode(buffer); }
        catch { return { error: "Save this CSV as UTF-8 and try again." }; }
        return previewUsers(text, strategy, all, department);
      }}
      onCommit={async (plan, signal) => {
        await pause(signal);
        if (failCommit) { setFailCommit(false); throw new Error(); }
        committed.current = applyUsers(all, plan, () => ({ ...createUser(department), id: crypto.randomUUID() }));
        return plan.rows;
      }}>
      <Checkbox isSelected={failCommit} onChange={setFailCommit}>{t("Fail next import")}</Checkbox>
    </ImportDialog>
    <ExportButton disabled={!filtered.length} title={t("Export users")}
      renderTrigger={(start, disabled) => <OverflowList maxVisible={0} label={t("More actions")} actions={[
        { id: "import", label: t("Import"), run: () => show(true) },
        { id: "export", label: t("Export"), run: start, disabledReason: disabled ? t("No results") : undefined },
      ]} />}
      scopeKey={JSON.stringify([department, search])}
      scope={<>{label}{search && <> · <bdi className="wrap-anywhere">{search}</bdi></>} · {t("Matching users")} {filtered.length}</>}
      formats={[{ id: "csv", label: "CSV", description: t("Spreadsheet") }, { id: "json", label: "JSON", description: t("Structured data") }]}
      notice={<>{t("Export includes all filtered pages.")} {t("Email addresses are masked. Backup contacts and security fields are omitted.")}</>}
      onExport={async (format, signal) => {
        await pause(signal);
        if (failExport) { setFailExport(false); throw new Error(); }
        return exportUsers(filtered, format, user => memberName(user, t));
      }}>
      <Checkbox isSelected={failExport} onChange={setFailExport}>{t("Fail next export")}</Checkbox>
    </ExportButton>
  </>;
}
