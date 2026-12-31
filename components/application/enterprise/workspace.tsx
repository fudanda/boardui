"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  RiArrowLeftLine, RiBookOpenLine, RiBuildingLine, RiGroupLine, RiLockLine, RiMenuLine,
  RiNodeTree, RiSettings4Line, RiShieldCheckLine, RiStackLine, RiUserLine,
} from "@remixicon/react";
import { AccountMenu } from "@/components/application/app-shell/account-menu";
import { NotificationBell } from "@/components/application/app-shell/notification-bell";
import { LanguagePicker } from "@/components/application/app-shell/language-picker";
import { useStarterBase } from "@/components/application/app-shell/starter-routes";
import { resolveNavigation, layouts } from "@/components/application/dashboard/navigation-model";
import { ProTable, type TableQuery } from "@/components/application/pro-table/pro-table";
import { memberName, sampleTeam } from "@/components/application/team-members/sample-team";
import { UserDisplay } from "@/components/application/organization/user-display";
import { AppShell } from "@/components/application/workspace/app-shell";
import { LockScreen } from "@/components/application/workspace/lock-screen";
import { PreferenceDrawer } from "@/components/application/workspace/preferences";
import { FavoriteMenus, NavigationProgress, OrganizationSwitcher } from "@/components/application/workspace/workspace-actions";
import { TabSwitcher, WorkspaceTabs } from "@/components/application/workspace/workspace-tabs";
import { defaultWorkspacePreferences, navigationState, updateWorkspace, type TabAction, type WorkspacePreferences, type WorkspaceState } from "@/components/application/workspace/model";
import { Breadcrumb } from "@/components/base/breadcrumb/breadcrumb";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { StatusTag } from "@/components/base/feedback/details";
import { Input } from "@/components/base/input/input";
import { AlertDialog } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import { departments, menus } from "./hierarchy-model";
import { dictionaries } from "./directories";
import { initialRoles } from "./roles";

function navigation(t: (label: string) => string, org: string) {
  return [
    { key: "team", label: t("Organization"), icon: RiBuildingLine, items: [
      { key: "members", label: t("User management"), icon: RiGroupLine },
      { key: "departments", label: t("Department management"), icon: RiNodeTree },
      { key: "roles", label: t("Role management"), icon: RiShieldCheckLine },
    ] },
    { key: "system", label: t("Configuration"), icon: RiStackLine, items: [
      { key: "menus", label: t("Menu management"), icon: RiMenuLine },
      { key: "dictionaries", label: t("Dictionary management"), icon: RiBookOpenLine },
      ...(org === "studio" ? [{ key: "review", label: t("User reviewer"), icon: RiUserLine }] : []),
    ] },
  ];
}

function initialState(): WorkspaceState {
  return { active: "members", tabs: ["members", "departments", "roles", "menus"].map(key => ({
    key, label: key, pinned: key === "members",
  })) };
}

function readPreferences(key: string): WorkspacePreferences {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    if (value && layouts.includes(value.layout) && ["compact", "comfortable"].includes(value.density)
      && ["showBreadcrumbs", "showTabs", "showFavorites"].every(name => typeof value[name] === "boolean")) return value;
  } catch { /* Browser storage is optional. */ }
  return defaultWorkspacePreferences;
}

type Row = { key: string; label: string; account?: string; photo?: string; detail: string; status: string };

function records(page: string, org: string, t: (text: string) => string): Row[] {
  if (page === "departments") return departments.filter(row => org === "studio" || row.id !== "ops").map(row => ({
    key: row.id, label: t(row.label), detail: row.code, status: t(row.enabled ? "Enabled" : "Disabled"),
  }));
  if (page === "roles") return initialRoles.map(row => ({
    key: row.id, label: t(row.label), detail: t("Members") + " · " + row.members.length, status: t(row.locked ? "Read only" : "Enabled"),
  }));
  if (page === "menus") return menus.map(row => ({
    key: row.id, label: t(row.label), detail: row.code, status: t(row.kind),
  }));
  if (page === "dictionaries") return dictionaries.map(row => ({
    key: row.id, label: t(row.label), detail: row.id, status: t(row.area),
  }));
  return sampleTeam.filter((person, index) => page === "review" ? initialRoles[0].members.includes(person.email) :
    index % 2 === (org === "studio" ? 0 : 1)).map(person => ({
      key: person.email, label: memberName(person, t) || t("Invited"), account: person.email,
      photo: person.photo, detail: person.teams.map(name => t(name)).join(" · ") || "—", status: t(person.role),
    }));
}

function Directory({ page, org, note, saved, change, save, compact }: {
  page: string; org: string; note: string; saved: string; change: (value: string) => void; save: () => void; compact: boolean;
}) {
  const t = useTranslate();
  const [query, paginate] = useState<TableQuery>({ page: 1, pageSize: 5 });
  const users = page === "members" || page === "review";
  const rows = records(page, org, t);
  return <div className={cx("grid min-w-0 grid-cols-1", compact ? "gap-2" : "gap-5")}>
    <ProTable label={t("Records")} getRowId={row => row.key} data={rows} query={query} onQueryChange={paginate}
      pageSizes={[5, 10, 20]} title={<>{t("Records")}<StatusTag>{rows.length}</StatusTag></>}
      columns={[
        { id: "label", label: t("Name"), sortable: true, required: true, width: 260, value: row => row.label,
          render: row => users ? <UserDisplay user={{ name: row.label, account: row.account, photo: row.photo }} /> : row.label },
        { id: "detail", label: t(users ? "Department" : page === "roles" ? "Members" : "Code"), width: 200, value: row => row.detail },
        { id: "status", label: t(users ? "Role" : page === "menus" ? "Menu type" : page === "dictionaries" ? "Used in" : "Status"),
          width: 160, render: row => <StatusTag color="blue">{row.status}</StatusTag> },
      ]} />
    <div className={cx("flex min-w-0 flex-wrap items-end gap-3 rounded-3xl border border-border-button-default bg-background-primary-default",
      compact ? "p-3" : "p-5")}>
      <Input className="min-w-0 flex-1 basis-56" label={t("Page note")} value={note} onChange={change}
        placeholder={t("Add a note for this tab")} />
      <Button size="small" disabled={note === saved} onClick={save}>{t("Save note")}</Button>
    </div>
    <p className="text-caption-1-regular text-text-secondary">{t("Changes apply to this demo until you refresh.")}</p>
  </div>;
}

export function WorkspaceDemo() {
  const t = useTranslate();
  const base = useStarterBase();
  const router = useRouter();
  const [org, setOrg] = useState("studio");
  const [switching, setSwitching] = useState(false);
  const [space, setSpace] = useState(initialState);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<Record<string, string>>({});
  const savedByOrganization = useRef(new Map<string, Record<string, string>>());
  const [favorites, setFavorites] = useState(["roles", "review"]);
  const [prefs, preview] = useState(defaultWorkspacePreferences);
  const [editing, edit] = useState(false);
  const [locked, lock] = useState(false);
  const [fullscreen, expand] = useState(false);
  const [collapsed, collapse] = useState(false);
  const [version, refresh] = useReducer(n => n + 1, 0);
  const [pendingLeave, guard] = useState<() => void>();
  const [progress, report] = useReducer(navigationState, { id: 0, status: "done" });
  const request = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const storageKey = "fanoquench-ui:workspace:v1:demo:" + org;
  const groups = navigation(t, org);
  const { pages, active } = resolveNavigation(groups, space.active);
  const tabs = space.tabs.map(tab => ({ ...tab, label: pages.get(tab.key)?.label ?? tab.label,
    dirty: (notes[tab.key] ?? "") !== (saved[tab.key] ?? "") }));
  const current = tabs.find(tab => tab.key === space.active);
  const dirty = tabs.some(tab => tab.dirty);
  const organizations = [
    { key: "studio", label: t("Design studio") }, { key: "field", label: t("Field office") },
    { key: "offline", label: t("Offline office") },
  ];

  useEffect(() => { preview(readPreferences(storageKey)); }, [storageKey]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function navigate(nextOrg?: string) {
    clearTimeout(timer.current);
    const id = ++request.current;
    report({ id, status: "loading" });
    if (nextOrg) setSwitching(true);
    timer.current = setTimeout(() => {
      const failed = nextOrg === "offline";
      if (nextOrg && !failed) {
        setOrg(nextOrg);
        setSpace(initialState());
        savedByOrganization.current.set(org, saved);
        const records = savedByOrganization.current.get(nextOrg) ?? {};
        setNotes(records);
        setSaved(records);
        collapse(false);
      }
      setSwitching(false);
      report({ id, status: failed ? "failed" : "done" });
    }, nextOrg ? 550 : 180);
  }

  function requestLeave(apply: () => void, needsConfirmation = dirty) {
    if (needsConfirmation) guard(() => apply);
    else apply();
  }

  function leaveWorkspace(href: string) {
    requestLeave(() => router.push(href));
  }

  function dispatch(action: TabAction) {
    if (switching) return;
    if (action.type === "fullscreen") { expand(!fullscreen); return; }
    const next = updateWorkspace(space, action);
    const reset = tabs.filter(tab => !next.tabs.some(item => item.key === tab.key)
      || (action.type === "refresh" && action.key === tab.key));
    function apply() {
      if (reset.length) setNotes(previous => {
        const result = { ...previous };
        for (const tab of reset) result[tab.key] = saved[tab.key] ?? "";
        return result;
      });
      if (action.type === "refresh") refresh();
      if (action.type === "refresh" || space.active !== next.active) navigate();
      if (!next.active) expand(false);
      setSpace(next);
    }
    requestLeave(apply, reset.some(tab => tab.dirty));
  }

  function open(key: string) {
    const page = pages.get(key);
    if (page) dispatch({ type: "open", tab: { key, label: page.label } });
  }
  return <>
    <title>{t("Global workspace")}</title>
    <AppShell className="h-dvh" groups={groups} selectedKey={space.active ?? null} layout={prefs.layout} density={prefs.density}
      onSelect={page => { open(page.key); return true; }} collapsed={collapsed} onCollapsedChange={collapse} fullscreen={fullscreen}
      brand={<>
        <ButtonLink href={base + "/dashboard"} variant="ghost" iconOnly size="small" leadingIcon={RiArrowLeftLine}
          className="bg-transparent text-foreground-icon-secondary hover:bg-background-secondary-hover rtl:-scale-x-100"
          aria-label={t("Back to dashboard")} title={t("Back to dashboard")}
          onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            leaveWorkspace(base + "/dashboard");
          }} />
        <OrganizationSwitcher organizations={organizations} value={org} pending={switching}
          onChange={key => requestLeave(() => navigate(key))} />
      </>}
      breadcrumb={prefs.showBreadcrumbs && current && <div className="hidden overflow-hidden lg:block">
        <Breadcrumb aria-label={t("Breadcrumb")} path={[
          { key: "workspace", label: t("Global workspace"), onClick: () => open("members") },
          { key: active.key, label: active.label }, current,
        ]} />
      </div>}
      headerActions={<>
        {prefs.showFavorites && <FavoriteMenus items={Array.from(pages.values())} value={favorites}
          active={space.active} onChange={setFavorites} onSelect={open} />}
        <Button size="small" variant="ghost" iconOnly disabled={switching} aria-label={t("Workspace preferences")}
          title={t("Workspace preferences")} leadingIcon={RiSettings4Line} onClick={() => edit(true)} />
        <Button size="small" variant="ghost" iconOnly aria-label={t("Lock workspace")} title={t("Lock workspace")}
          leadingIcon={RiLockLine} onClick={() => lock(true)} />
        <LanguagePicker />
      </>} notifications={<NotificationBell onNavigate={leaveWorkspace} />}
      account={<AccountMenu base={base} selected="global-workspace" onNavigate={leaveWorkspace} />}
      progress={<NavigationProgress state={progress} error={t("Could not switch organizations. Your workspace is unchanged.")} />}
      tabs={prefs.showTabs || fullscreen ? <WorkspaceTabs tabs={tabs} active={space.active} onAction={dispatch} fullscreen={fullscreen} /> :
        <div className="flex justify-end px-3"><TabSwitcher tabs={tabs} active={space.active} onSelect={open} /></div>}>
      <section inert={switching} aria-busy={switching} className="mx-auto grid max-w-7xl min-w-0 grid-cols-1 gap-4">
        {current ? <>
          <h1 className="text-title-2-medium text-text-primary">{current.label}</h1>
          <Directory key={[org, current.key, version].join("/")} page={current.key} org={org} compact={prefs.density === "compact"}
            note={notes[current.key] ?? ""} saved={saved[current.key] ?? ""}
            change={value => setNotes({ ...notes, [current.key]: value })}
            save={() => setSaved({ ...saved, [current.key]: notes[current.key] ?? "" })} />
        </> : <Button onClick={() => open("members")}>{t("Open user management")}</Button>}
      </section>
    </AppShell>
    <PreferenceDrawer isOpen={editing} onOpenChange={edit} value={prefs} onPreview={preview} onSave={value => {
      preview(value);
      try { localStorage.setItem(storageKey, JSON.stringify(value)); } catch { /* Session-only preview. */ }
    }} />
    <AlertDialog isOpen={!!pendingLeave} onOpenChange={open => { if (!open) guard(undefined); }}
      title={t("Discard unsaved changes?")} description={t("Unsaved page notes will be lost.")}
      cancelLabel={t("Keep editing")} confirmLabel={t("Discard changes")} onConfirm={() => pendingLeave?.()} />
    <LockScreen locked={locked} identity={organizations.find(item => item.key === org)?.label}
      hint={t("Demo unlock code: 2468")} onUnlock={async input => input === "2468"} onUnlocked={() => lock(false)} />
  </>;
}
