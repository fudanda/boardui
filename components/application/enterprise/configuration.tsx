"use client";

import { useEffect, useRef, useState } from "react";
import { RiInformationLine, RiLinksLine, RiPlugLine, RiRefreshLine, RiSettings4Line, RiShieldCheckLine, RiStackLine } from "@remixicon/react";
import { StarterFrame } from "@/components/application/app-shell/starter-frame";
import { DetailPanel, RelationPanel, type Entity } from "@/components/application/configuration/details";
import { PolicyEditor, type PolicyRule, type PolicyValues } from "@/components/application/configuration/policy-editor";
import { SchemaForm, type SchemaField, type ConfigValues } from "@/components/application/configuration/schema-form";
import { SettingRow, SettingsLayout, SettingsSection, VersionInfo, type SettingsModule } from "@/components/application/configuration/settings";
import { PageContainer } from "@/components/application/page-layout/page-container";
import type { FormGuard } from "@/components/application/pro-form/form";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { StatusTag } from "@/components/base/feedback/details";
import { Banner } from "@/components/base/feedback/feedback";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

const initial: Record<string, ConfigValues> = {
  system: { name: "FanoQuench UI", locale: "zh", size: 20, notifications: true, domains: ["example.com"] },
  mcp: { enabled: true, server: { address: "https://mcp.example.com", timeout: 30 }, token: { action: "keep" } },
  identity: { limit: 4, policies: { expiry: "30", access: "require" } },
};
const pause = (ms = 450) => new Promise<void>(resolve => setTimeout(resolve, ms));

function fieldsFor(id: string, t: (key: string) => string, mask: string): SchemaField[] {
  if (id === "system") return [
    { type: "string", name: "name", label: t("Workspace name"), required: true },
    { type: "enum", name: "locale", label: t("Default language"), options: [
      { id: "zh", label: t("Simplified Chinese") }, { id: "en", label: t("English") },
    ] },
    { type: "number", name: "size", label: t("Rows per page"), min: 5, max: 100, required: true },
    { type: "boolean", name: "notifications", label: t("Email notifications"), hint: t("Notify administrators about changes.") },
    { type: "strings", name: "domains", label: t("Allowed domains"), max: 8 },
  ];
  if (id === "mcp") return [
    { type: "boolean", name: "enabled", label: t("Enable connector") },
    { type: "object", name: "server", label: t("Connection"), visible: root => root.enabled === true, fields: [
      { type: "string", inputType: "url", name: "address", label: t("Service URL"), required: true,
        validate: value => typeof value === "string" && URL.canParse(value) && new URL(value).protocol === "https:" ?
          undefined : t("Enter an HTTPS URL") },
      { type: "number", name: "timeout", label: t("Timeout in seconds"), min: 1, max: 120, required: true },
    ] },
    { type: "sensitive", name: "token", label: t("Integration secret"), masked: mask,
      hint: t("Use sample data only. No connection is made.") },
    { type: "unknown", name: "extension", label: t("Vendor extension") },
  ];

  const toggles = [{ id: "on", label: t("Enabled") }, { id: "off", label: t("Disabled") }];
  const rules: PolicyRule[] = [
    { id: "auto", label: t("Idle sign-out"), defaultValue: "off", inheritedValue: "on", options: toggles },
    { id: "expiry", label: t("Idle timeout"), defaultValue: "15", when: { id: "auto", equals: "on" },
      options: [{ id: "15", label: t("15 minutes") }, { id: "30", label: t("30 minutes") }] },
    { id: "access", label: t("New device verification"), defaultValue: "ask", options: [
      { id: "ask", label: t("Ask each time") }, { id: "require", label: t("Require verification") },
    ] },
    { id: "audit", label: t("Record sign-ins"), defaultValue: "on", options: toggles, readOnly: true },
  ];
  return [
    { type: "number", name: "limit", label: t("Maximum sessions"), min: 1, max: 20, required: true },
    { type: "custom", name: "policies", label: t("Session policies"),
      render: ({ label, value, onChange, readOnly }) => <PolicyEditor label={label} rules={rules}
        value={value as PolicyValues} onChange={onChange} readOnly={readOnly} /> },
  ];
}

const records: Record<string, Entity[]> = {
  roles: [{ id: "role-01", label: "Administrator" }, { id: "role-02", label: "Auditor" }, { id: "restricted", label: "", restricted: true }],
  teams: [{ id: "team-01", label: "Engineering" }, { id: "team-02", label: "Operations" }],
  exceptions: [],
};

function Related({ item, close }: { item: SettingsModule; close: () => void }) {
  const t = useTranslate();
  const [selected, select] = useState<Entity>();
  const [fail, setFail] = useState(false);
  const relations = useRef<HTMLDivElement>(null);
  function closeRecord() {
    const id = selected?.id;
    select(undefined);
    // A language change can remove or remount the filtered trigger behind the modal.
    requestAnimationFrame(() => {
      const panel = relations.current;
      if (!panel || !id || panel.contains(document.activeElement)) return;
      const trigger = panel.querySelector<HTMLButtonElement>(`[data-entity="${CSS.escape(id)}"] button`);
      (trigger ?? panel.querySelector("input") ?? panel).focus({ preventScroll: true });
    });
  }
  return <DetailPanel title={item.title} isOpen onOpenChange={open => { if (!open) close(); }}
    groups={[{ title: t("Module details"), items: [
      { label: t("Module ID"), value: <bdi dir="ltr">{item.id}</bdi> },
      { label: t("Scope"), value: t("Current workspace") },
    ] }]}>
    <div ref={relations} tabIndex={-1} className="min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
      <RelationPanel recordKey={item.id} label={t("Related records")}
        groups={[{ id: "roles", label: t("Roles") }, { id: "teams", label: t("Teams") }, { id: "exceptions", label: t("Exceptions") }]}
        load={async (id, signal) => {
          await pause(id === "roles" ? 650 : 240);
          signal.throwIfAborted();
          if (fail) { setFail(false); throw new Error(); }
          return records[id];
        }}
        format={record => ({ ...record, description: record.id, label: t(record.label) })}
        onOpen={id => select(Object.values(records).flat().find(row => row.id === id && !row.restricted))} />
    </div>
    <Checkbox isSelected={fail} onChange={setFail}>{t("Fail next load")}</Checkbox>
    {selected && <DetailPanel presentation="modal" isOpen title={t(selected.label)}
      onOpenChange={open => { if (!open) closeRecord(); }} groups={[{ title: t("Record details"), items: [
        { label: t("Record ID"), value: <bdi dir="ltr">{selected.id}</bdi> },
        { label: t("Module"), value: item.title },
      ] }]} />}
  </DetailPanel>;
}

function About() {
  const t = useTranslate();
  const [state, setState] = useState("idle");
  useEffect(() => {
    if (state !== "checking") return;
    const timer = window.setTimeout(() => setState("done"), 600);
    return () => window.clearTimeout(timer);
  }, [state]);
  return <>
    <VersionInfo version="v1.4.0" checking={state === "checking"} onCheck={() => setState("checking")}
      status={t(state === "done" ? "Demo version is up to date" : "Demo build")}
      releaseNotes={t("This version adds policy inheritance and related records.")} />
    <SettingsSection title={t("Environment")} grouped>
      <SettingRow label={t("Release channel")} readOnly readOnlyValue={t("Preview")} />
      <SettingRow label={t("Data storage")} readOnly readOnlyValue={t("In memory")} />
    </SettingsSection>
  </>;
}

export function ConfigurationDemo() {
  const t = useTranslate();
  const guard = useRef<FormGuard>(null);
  const [active, select] = useState("system");
  const [saved, update] = useState(initial);
  const [mask, setMask] = useState("demo_••••••••");
  const [readonly, lock] = useState(true);
  const [related, show] = useState(false);
  const [fail, simulate] = useState(false);
  const [revision, reset] = useState(0);
  const [success, notify] = useState(false);
  const title = t("Configuration and records");
  const modules: SettingsModule[] = [
    { id: "system", title: t("System settings"), icon: RiSettings4Line, description: t("Language, lists and notifications") },
    { id: "mcp", title: t("MCP settings"), icon: RiPlugLine, description: t("Connection and credentials"), status: readonly ? t("Read only") : undefined },
    { id: "identity", title: t("Identity policies"), icon: RiShieldCheckLine, description: t("Session limits and verification") },
    { id: "about", title: t("About"), icon: RiInformationLine, description: t("Version and release notes") },
    { id: "cluster", title: t("Cluster settings"), icon: RiStackLine, unavailableReason: t("Unavailable in this environment") },
  ];
  const current = modules.find(item => item.id === active)!;
  const guarded = (action: () => void) => guard.current ? guard.current.requestLeave(action) : action();
  const change = (id: string) => {
    if (id !== active) { notify(false); simulate(false); select(id); }
  };
  return <StarterFrame title={title} icon={RiSettings4Line}>
    <main data-slot="configuration-demo" className="min-h-0 min-w-0 bg-background-full">
      <PageContainer title={title} scroll="panels" toolbar={<>
        <StatusTag color="blue">{t("Demo")}</StatusTag>
        <Button size="small" variant="secondary" leadingIcon={RiRefreshLine} onClick={() => guarded(() => {
          update(initial); lock(true); setMask("demo_••••••••"); notify(false); simulate(false); reset(n => n + 1);
        })}>{t("Reset demo")}</Button>
      </>}>
        <SettingsLayout modules={modules} selectedKey={active} label={title} onSelectionChange={change} beforeChange={guarded}
          actions={<Button size="small" leadingIcon={RiLinksLine} variant="secondary"
            onClick={() => show(true)}>{t("Related records")}</Button>}>
          {active === "about" ? <About key={revision} /> : <>
            {active === "mcp" && <Checkbox isSelected={readonly} onChange={next => guarded(() => {
              lock(next); notify(false); simulate(false); reset(n => n + 1);
            })}>{t("Read-only preview")}</Checkbox>}
            <SettingsSection title={t(active === "identity" ? "Sign-in restrictions" : active === "system" ? "Workspace defaults" : "MCP connector")}
              description={t("Changes apply only to this demo until the page reloads.")}>
              <SchemaForm label={current.title} initialValues={saved[active]} guardRef={guard} recordKey={active + revision}
                fields={fieldsFor(active, t, mask)} mode={active === "mcp" && readonly ? "read" : "edit"}
                onSubmit={async (values, signal) => {
                  await pause();
                  signal.throwIfAborted();
                  if (fail) { simulate(false); throw new Error(); }
                  if (active === "mcp") {
                    const action = (values.token as { action: string }).action;
                    if (action !== "keep") setMask(action === "clear" ? "" : "••••••••");
                  }
                }}
                onSaved={clean => { update(prev => ({ ...prev, [active]: clean })); notify(true); }}
                footer={form => !form.readOnly && <>
                  {success && !form.dirty && !form.busy && <Banner tone="success">{t("Configuration saved")}</Banner>}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-separator-border pt-4">
                    <Checkbox isSelected={fail} isDisabled={form.busy} onChange={simulate}>{t("Fail next save")}</Checkbox>
                    <div className="ms-auto flex flex-wrap gap-2">
                      <Button variant="secondary" disabled={form.busy || !form.dirty} onClick={form.reset}>{t("Reset")}</Button>
                      <Button type="submit" pending={form.busy} disabled={!form.dirty}>{t("Save")}</Button>
                    </div>
                  </div>
                </>} />
            </SettingsSection>
          </>}
        </SettingsLayout>
        {related && <Related item={current} close={() => show(false)} />}
      </PageContainer>
    </main>
  </StarterFrame>;
}
