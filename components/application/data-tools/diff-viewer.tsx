"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Switch } from "@/components/base/switch/switch";
import { logMask, prepareJson } from "@/components/application/analytics/model";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { changeKind, permissionChanges, recordChanges, textChanges, type ChangeKind, type Difference } from "./differences";

type DiffOptions = {
  defaultChangesOnly?: boolean;
  labels?: Readonly<Record<string, string>>;
};
export type JsonDiffProps = DiffOptions & { before: unknown; after: unknown; maskKeys?: readonly string[] };
export type FieldDiffProps = DiffOptions & { before: Record<string, unknown>; after: Record<string, unknown>; maskKeys?: readonly string[] };
export type TextDiffProps = DiffOptions & { before: string; after: string; redact?: (text: string) => string };
export type PermissionDiffProps = DiffOptions & { before: readonly string[]; after: readonly string[] };
export type DiffViewerProps =
  | ({ mode: "fields" } & FieldDiffProps)
  | ({ mode: "json" } & JsonDiffProps)
  | ({ mode: "text" } & TextDiffProps)
  | ({ mode: "permissions" } & PermissionDiffProps);

const badge = {
  Added: "bg-notification-success-background text-notification-success-foreground",
  Removed: "bg-background-tertiary-error text-text-error-primary",
  Changed: "bg-accent-500/10 text-(--fanoquench-ui-emphasis)",
  Unchanged: "bg-background-tertiary-default text-text-secondary",
};

function compare(props: DiffViewerProps): Difference[] | null {
  if (props.mode === "permissions") return permissionChanges(props.before, props.after);
  if (props.mode === "text") {
    const safe = (text: string) => (props.redact ? props.redact(text) : text).split("\n").map(line =>
      /\b(?:Bearer|Basic)\s+\S+|[?&][^=&#]+=[^#]*|(?:password|token|api[-_]?key|secret|cookie|authorization)["']?\s*[:=]/i.test(line) ? "••••" : line).join("\n");
    return textChanges(safe(props.before), safe(props.after));
  }
  const hidden = [...logMask, ...(props.maskKeys ?? [])];
  const before = prepareJson(props.before, hidden);
  const after = prepareJson(props.after, hidden);
  return before.valid && after.valid ? recordChanges(before.value, after.value, props.mode === "json") : null;
}

export function DiffViewer(props: DiffViewerProps) {
  const t = useTranslate();
  const [only, filter] = useState(props.defaultChangesOnly ?? true);
  const [limit, show] = useState(50);
  const { mode, before, after, labels } = props;
  const keys = "maskKeys" in props ? props.maskKeys : undefined;
  const redact = "redact" in props ? props.redact : undefined;
  const rows = useMemo(() => compare(props), [mode, before, after, keys, redact]);
  if (!rows) return <p role="alert" className="text-body-medium text-text-error-primary">{t("Unable to compare invalid JSON")}</p>;
  const kinds: ChangeKind[] = mode === "permissions" ? ["Added", "Removed"] : ["Added", "Removed", "Changed"];
  const visible = only ? rows.filter(row => changeKind(row) !== "Unchanged") : rows;
  const code = mode === "text" || mode === "json";

  return <section data-slot="diff-viewer" aria-label={t("Compare changes")}
    className="@container grid min-w-0 grid-cols-1 rounded-3xl border border-border-button-default bg-background-primary-default">
    <div className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {kinds.map(kind => <span key={kind} className={cx("rounded-full px-2.5 py-1 text-caption-1-medium", badge[kind])}>
          {t(kind)} · {rows.filter(item => changeKind(item) === kind).length}
        </span>)}
      </div>
      <Switch size="sm" isSelected={only} onChange={next => { filter(next); show(50); }}>{t("Changes only")}</Switch>
    </div>
    <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-3 border-t border-separator-border bg-background-secondary-default px-4 py-2 text-body-2-medium text-text-secondary @xl:grid">
      <span>{t(mode === "text" ? "Line" : mode === "permissions" ? "Permission" : "Field")}</span>
      <span>{t("Before")}</span><span>{t("After")}</span>
    </div>
    {!visible.length && <p role="status" className="p-5 text-center text-body-regular text-text-secondary">{t("No visible changes")}</p>}
    {visible.slice(0, limit).map(row => {
      const kind = changeKind(row);
      return <div key={row.path} className="grid min-w-0 grid-cols-1 items-start gap-2 border-t border-separator-border p-3 text-body-2-regular text-text-primary @xl:grid-cols-3 @xl:gap-3 @xl:p-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {!(kind === "Unchanged" && row.before?.includes("••••")) &&
            <span className={cx("rounded-md px-1.5 py-0.5 text-caption-1-medium", badge[kind])}>{t(kind)}</span>}
          <bdi className="min-w-0 text-body-2-medium wrap-anywhere">{labels && Object.hasOwn(labels, row.path) ? labels[row.path] : row.path}</bdi>
        </div>
        {(["before", "after"] as const).map(key => {
          const value = row[key];
          return <div key={key} className={cx("flex min-w-0 items-start gap-2 rounded-md px-2 py-1",
            value !== undefined && kind !== "Unchanged" && (key === "before" ? "bg-background-tertiary-error" : "bg-notification-success-background"))}>
            <span className="shrink-0 text-text-secondary @xl:sr-only">{t(key === "before" ? "Before" : "After")}</span>
            <bdi dir={code ? "ltr" : "auto"} className={cx("min-w-0 whitespace-pre-wrap wrap-anywhere", code && "font-mono")}>
              {mode === "permissions" ? t(value === undefined ? "Not granted" : "Granted") : value === undefined ? "—" : value || "↵"}
            </bdi>
          </div>;
        })}
      </div>;
    })}
    {visible.length > limit && <Button size="small" variant="ghost" className="m-3" onClick={() => show(n => n + 50)}>
      {t("Show more rows")} · {visible.length - limit}
    </Button>}
  </section>;
}

export function FieldDiff(props: FieldDiffProps) { return <DiffViewer {...props} mode="fields" />; }
export function JsonDiff(props: JsonDiffProps) { return <DiffViewer {...props} mode="json" />; }
export function TextDiff(props: TextDiffProps) { return <DiffViewer {...props} mode="text" />; }
export function PermissionDiff(props: PermissionDiffProps) { return <DiffViewer {...props} mode="permissions" />; }
