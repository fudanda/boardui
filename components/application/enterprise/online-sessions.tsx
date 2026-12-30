"use client";

import { useEffect, useRef, useState } from "react";
import { RiComputerLine, RiDeviceLine, RiMacbookLine, RiSmartphoneLine, RiTabletLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { Button } from "@/components/base/buttons/button";
import { Avatar } from "@/components/base/avatar/avatar";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Modal, ModalBody, ModalHeader, AlertDialog } from "@/components/base/modal/modal";
import { Banner } from "@/components/base/feedback/feedback";
import { CopyButton, DateTimeText, Descriptions, EllipsisText, StatusTag } from "@/components/base/feedback/details";
import { useSiteLocale } from "@/components/foundations/language/language";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { ProTable, type ProColumn, type TableQuery } from "@/components/application/pro-table/pro-table";
import { TableActions } from "@/components/application/pro-table/controls";
import { DateRangeFilter, FilterSelect, KeywordInput, NumberRangeFilter, QueryFilter, StatusSelect, invalidRange, type FilterChip } from "@/components/application/query-filter/query-filter";
import { createSessions, devices, endSessions, initialFilters, listSessions, type Session, type SessionFilters } from "./sessions";

const initialQuery: TableQuery = { page: 1, pageSize: 10 };
const deviceIcons = [RiMacbookLine, RiSmartphoneLine, RiTabletLine, RiDeviceLine];

function SessionFiltersBar({ value, onChange }: { value: SessionFilters; onChange: (value: SessionFilters) => void }) {
  const t = useTranslate();
  function describe(f: SessionFilters) {
    const chips: FilterChip<SessionFilters>[] = [];
    if (f.keyword) chips.push({ id: "keyword", label: f.keyword, clear: { keyword: "" } });
    if (f.device) chips.push({ id: "device", label: t(f.device), clear: { device: "" } });
    if (f.status) chips.push({ id: "status", label: t(f.status), clear: { status: "" }, advanced: true });
    if (f.dates) chips.push({ id: "date", label: f.dates.start + " – " + f.dates.end, clear: { dates: null }, advanced: true });
    if (f.minutes.min != null || f.minutes.max != null) chips.push({ id: "minutes",
      label: (f.minutes.min ?? 0) + " – " + (f.minutes.max ?? "∞") + " " + t("min"), clear: { minutes: {} }, advanced: true });
    return chips;
  }
  return <QueryFilter value={value} empty={initialFilters} onChange={onChange} describe={describe}
    validate={f => !invalidRange(f.minutes)}
    advanced={({ draft, update }) => <>
      <div className="grid min-w-0 gap-1 text-body-2-medium text-text-secondary">
        {t("Sign-in date")}
        <DateRangeFilter aria-label={t("Sign-in date")} value={draft.dates} onChange={dates => update({ dates })} />
        <span className="text-caption-1-medium text-text-tertiary">{t("Includes both dates in your local time zone.")}</span>
      </div>
      <div className="grid min-w-0 gap-1 text-body-2-medium text-text-secondary">
        {t("Duration (min)")}
        <NumberRangeFilter label={t("Duration (min)")} value={draft.minutes} onChange={minutes => update({ minutes })} />
      </div>
      <div className="grid min-w-0 gap-1 text-body-2-medium text-text-secondary">
        {t("Status")}
        <StatusSelect label={t("Status")} value={draft.status} options={["Recently active", "Idle"].map(id => ({ id, label: t(id) }))}
          onChange={status => update({ status })} />
      </div>
    </>}>
    {({ draft, update, submit }) => <>
      <KeywordInput label={t("Search name, email or IP")} value={draft.keyword} onChange={keyword => update({ keyword })} onSubmit={submit} />
      <FilterSelect label={t("Device")} allLabel={t("All devices")} value={draft.device}
        options={devices.map(id => ({ id, label: t(id) }))} onChange={device => update({ device })} />
    </>}
  </QueryFilter>;
}

export function OnlineSessions() {
  const t = useTranslate();
  const language = useSiteLocale() === "zh-CN" ? 0 : 1;
  const [rows, setRows] = useState(() => createSessions(Date.now()));
  const [filters, setFilters] = useState(initialFilters);
  const [query, setQuery] = useState(initialQuery);
  const [revision, refresh] = useState(0);
  const [options, setOptions] = useState(false);
  const [readonly, setReadonly] = useState(false);
  const [slow, setSlow] = useState(false);
  const [empty, setEmpty] = useState(false);
  const inFlight = useRef(0);
  const [failList, setFailList] = useState(false);
  const [failNext, setFailNext] = useState(false);
  const [target, setTarget] = useState<Session>();
  const [detail, setDetail] = useState<Session>();
  const [scope, setScope] = useState<"single" | "all">("single");
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState("");
  const [page, setPage] = useState<{ data: Session[]; total: number }>({ data: [], total: 0 });
  const [state, setState] = useState<"pending" | "error" | "ready">("pending");

  useEffect(() => {
    setState("pending");
    // Slow requests deliberately finish after a subsequent fast search in the demo.
    const delay = slow && !inFlight.current ? 1100 : 160;
    let current = true;
    inFlight.current++;
    setTimeout(() => {
      inFlight.current--;
      if (!current) return;
      if (failList) return setState("error");
      const result = listSessions(empty ? [] : rows, filters, query, language);
      const last = Math.max(1, Math.ceil(result.total / query.pageSize));
      if (query.page > last) {
        setQuery({ ...query, page: last });
        return;
      }
      setPage(result);
      setState("ready");
    }, delay);
    return () => { current = false; };
  }, [rows, filters, query, revision, failList, slow, language, empty]);

  function search(next: SessionFilters) {
    setFilters(next);
    setQuery({ ...query, page: 1 });
    setNotice("");
  }
  function reload() {
    setFailList(false);
    refresh(n => n + 1);
  }
  function reset() {
    setRows(createSessions(Date.now()));
    search({ ...initialFilters });
    setEmpty(false);
    setQuery(initialQuery);
    setSlow(false);
    setFailNext(false);
    setReadonly(false);
    reload();
    setOptions(false);
  }
  async function terminate() {
    if (!target || readonly) throw Error("Unavailable");
    setSubmitting(true);
    setFailed(false);
    try {
      await new Promise(resolve => setTimeout(resolve, 480));
      if (failNext) {
        setFailNext(false);
        throw Error("Simulated failure");
      }
      setRows(items => endSessions(items, target, scope));
      setNotice(scope === "single" ? "Session signed out" : "All sessions for this user signed out");
    } finally {
      setSubmitting(false);
    }
  }

  const columns: ProColumn<Session>[] = [
    { id: "name", label: t("User"), sortable: true, width: 210, minWidth: 160, pinned: true, render: row =>
      <div className="flex min-w-0 items-center gap-2">
        <Avatar size="md" initials={row.name[language].slice(0, 1)} color={avatarColors[row.user % avatarColors.length]} />
        <div className="grid min-w-0 gap-0.5">
          <EllipsisText>{row.name[language]}</EllipsisText>
          <bdi dir="ltr" className="truncate text-caption-1-medium text-text-secondary">{row.email}</bdi>
        </div>
      </div> },
    { id: "device", label: t("Device"), width: 144, render: row => {
      const Icon = deviceIcons[devices.indexOf(row.device)];
      return <div className="flex items-center gap-2"><Icon className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
        <div className="grid gap-0.5">{t(row.device)}<span className="text-caption-1-medium text-text-secondary">{row.os} · {row.browser}</span></div>
      </div>;
    } },
    { id: "ip", label: t("IP address"), width: 134, render: row => <bdi dir="ltr" className="tabular-nums">{row.ip}</bdi> },
    { id: "location", label: t("Location"), width: 104, value: row => row.city[language] || "—" },
    { id: "status", label: t("Status"), width: 98, render: row =>
      <StatusTag color={row.status === "Recently active" ? "lime" : "soft"}>{t(row.status)}</StatusTag> },
    { id: "time", label: t("Signed in"), width: 176, sortable: true, value: row => row.time,
      render: row => <DateTimeText value={row.time} /> },
    { id: "minutes", label: t("Duration (min)"), width: 146, hidden: true, sortable: true, value: row => row.minutes },
    { id: "actions", label: t("Actions"), required: true, width: 128, render: row =>
      <TableActions label={t("More actions") + " · " + row.id} actions={[
        { id: "details", label: t("Details"), run: () => setDetail(row) },
        { id: "end", label: t("Force sign out"), danger: true,
          disabledReason: readonly || row.device === "Unknown" ? t("Read only") : state !== "ready" ? t("Refresh to continue") : undefined,
          run: () => { setTarget(row); setScope("single"); setFailed(false); } },
      ]} /> },
  ];
  const filtered = !!(filters.keyword || filters.device || filters.status || filters.dates || filters.minutes.min != null || filters.minutes.max != null);
  return <AppShell title={t("Online sessions")} icon={RiComputerLine} actions={
    <Button size="small" variant="secondary" onClick={() => setOptions(true)}>{t("Demo options")}</Button>}>
    <div className="grid min-w-0 gap-4" data-slot="session-manager">
      <div className="flex flex-wrap items-center gap-2 px-1 text-body-2-regular text-text-secondary">
        <StatusTag color="blue">{t("Demo")}</StatusTag>
        {t("Sample devices only. Signing out here does not affect real accounts.")}
      </div>
      {notice && <Banner tone="success" action={<Button variant="ghost" size="xs" onClick={() => setNotice("")}>{t("Dismiss")}</Button>}>{t(notice)}</Banner>}
      {readonly && <Banner>{t("Read only")}</Banner>}
      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-4">
        <SessionFiltersBar value={filters} onChange={search} />
      </div>
      <ProTable label={t("Session list")} title={<>{t("Session list")}<StatusTag>{page.total}</StatusTag></>}
        data={page.data} columns={columns} getRowId={row => row.id} query={query} onQueryChange={setQuery}
        total={page.total} loading={state === "pending"} error={state === "error" ? t("Could not load sessions") : undefined}
        onRefresh={reload} filtered={filtered} onReset={() => search({ ...initialFilters })}
        emptyAction={<Button variant="secondary" size="small" onClick={reset}>{t("Restore sample data")}</Button>}
        scrollKey={JSON.stringify(filters)} preferenceKey={readonly ? "sessions:observer" : "sessions:admin"} />
    </div>
    <Modal size="sm" isOpen={options} onOpenChange={setOptions}>
      <ModalHeader title={t("Demo options")} description={t("Switching roles also switches saved table preferences.")} />
      <ModalBody>
        <div className="grid gap-4">
          <Checkbox isSelected={readonly} onChange={setReadonly}>{t("Read-only account")}</Checkbox>
          <Checkbox isSelected={slow} onChange={setSlow}>{t("Slow network")}</Checkbox>
          <Checkbox isSelected={empty} onChange={setEmpty}>{t("Simulate empty list")}</Checkbox>
          <Checkbox isSelected={failList} onChange={setFailList}>{t("Simulate loading error")}</Checkbox>
          <Checkbox isSelected={failNext} onChange={setFailNext}>{t("Fail next sign-out")}</Checkbox>
        </div>
      </ModalBody>
      <div className="flex flex-wrap justify-end gap-2 p-4">
        <Button variant="secondary" onClick={reset}>{t("Restore sample data")}</Button>
        <Button onClick={() => setOptions(false)}>{t("Done")}</Button>
      </div>
    </Modal>
    <Modal size="sm" isOpen={!!detail} onOpenChange={open => { if (!open) setDetail(undefined); }}>
      <ModalHeader title={t("Session details")} />
      {detail && <ModalBody>
        <Descriptions items={[
          { label: t("User"), value: detail.name[language] },
          { label: t("Session ID"), value: <bdi dir="ltr">{detail.id}</bdi> },
          { label: t("Device"), value: t(detail.device) + " · " + detail.os + " · " + detail.browser, full: true },
          { label: t("Location"), value: detail.city[language] || null },
          { label: t("Signed in"), value: <DateTimeText value={detail.time} /> },
          { label: t("IP address"), full: true, value: <div className="flex flex-wrap items-center gap-2">
            <bdi dir="ltr">{detail.ip}</bdi><CopyButton value={detail.ip} />
          </div> },
        ]} />
      </ModalBody>}
    </Modal>
    <AlertDialog isOpen={!!target} onOpenChange={open => { if (!open) setTarget(undefined); }}
      title={t("Force sign out")} description={target && target.name[language] + " · " + target.id}
      confirmLabel={t("Confirm sign-out")} cancelLabel={t("Cancel")} pendingLabel={t("Signing out")}
      onConfirm={terminate} onConfirmError={() => setFailed(true)}>
      <div className="grid gap-3">
        <RadioGroup value={scope} onChange={key => setScope(key === "all" ? "all" : "single")}
          isDisabled={submitting} aria-label={t("Sign-out scope")}>
          <Radio value="single">{t("This session only")}</Radio>
          <Radio value="all">{t("All sessions for this user")}</Radio>
        </RadioGroup>
        {failed && <Banner tone="error">{t("Sign-out failed. Try again.")}</Banner>}
      </div>
    </AlertDialog>
  </AppShell>;
}

const avatarColors = ["blue", "lime", "pink", "neutral"] as const;
