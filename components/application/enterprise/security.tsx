"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RiBuildingLine, RiDeviceLine, RiKey2Line, RiLockPasswordLine, RiRefreshLine, RiShieldCheckLine } from "@remixicon/react";
import { AppShell } from "@/components/application/app-shell/app-shell";
import { ExternalLogin } from "@/components/application/auth/external-login";
import { ChangePasswordForm, LoginForm } from "@/components/application/auth/security-forms";
import { SecretDisplay, SensitiveInput, SensitiveText, sensitiveChange, type SensitiveEdit } from "@/components/application/auth/sensitive";
import { SessionList, type DeviceSession } from "@/components/application/auth/sessions";
import { samplePasswordRules } from "@/components/application/team-settings/password-rules";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { StatusTag } from "@/components/base/feedback/details";
import { Banner } from "@/components/base/feedback/feedback";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

const account = "demo@example.com";
const password = "Demo-1234";
const masks = { key: "demo_••••••••8F", contact: "de••@example.com" };
const pause = () => new Promise<void>(resolve => setTimeout(resolve, 500));
const sections = [
  { id: "login", label: "Sign in", icon: RiShieldCheckLine },
  { id: "password", label: "Password", icon: RiLockPasswordLine },
  { id: "sessions", label: "Devices", icon: RiDeviceLine },
  { id: "secrets", label: "Sensitive data", icon: RiKey2Line },
];

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="grid min-w-0 grid-cols-1 content-start gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-4 @min-[30rem]:p-6">
    <h2 className="text-title-3-semibold text-text-primary">{title}</h2>
    {children}
  </section>;
}

function Credentials({ login }: { login?: boolean }) {
  const t = useTranslate();
  return <div className="grid gap-2 rounded-2xl bg-background-secondary-default p-4">
    <div className="text-body-medium text-text-primary">{t("Demo credentials")}</div>
    <div className="flex flex-wrap justify-between gap-1">{t("Account")}<bdi dir="ltr" className="wrap-anywhere">{account}</bdi></div>
    <div className="flex flex-wrap justify-between gap-1">{t(login ? "Password" : "Current password")}<bdi dir="ltr">{password}</bdi></div>
  </div>;
}

function SignInExample({ previous, remove }: { previous?: DeviceSession; remove: (id: string) => void }) {
  const t = useTranslate();
  const [message, notify] = useState("");
  const [external, pending] = useState(false);
  const [attempt, restart] = useState(0);
  const [conflict, ask] = useState(true);
  const [reject, deny] = useState(false);
  const [version, change] = useState(0);
  const [deadline, expire] = useState<number>();
  const [refreshing, refresh] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const code = ["2468", "6319", "5327"][version % 3];

  return <>
    <Panel title={t("Password sign-in")}>
      <LoginForm key={attempt} defaultAccount={account} isDisabled={external}
        captcha={{ id: String(version), description: t("Sample code") + " " + code.split("").join(" "),
          content: <bdi dir="ltr" className="text-title-3-semibold tabular-nums">{code.split("").join(" ")}</bdi>,
          expiresAt: deadline, refreshing, onRefresh() {
            refresh(true);
            notify("");
            timer.current = setTimeout(() => {
              change(n => n + 1);
              expire(Date.now() + 120000);
              refresh(false);
            }, 450);
          } }}
        onSubmit={async values => {
          notify("");
          await pause();
          if (values.account !== account || values.password !== password) return { error: t("Use the demo account and password.") };
          if (values.captcha?.value !== code) return { error: t("Demo code does not match.") };
          if (conflict && previous) return { conflict: {
            session: previous,
            options: [{ id: "replace", label: "Sign out the previous device" },
              { id: "stay", label: "Keep both sessions" }],
            onConfirm: async (choice, signal) => {
              await pause();
              if (reject) return { error: t("Access denied") };
              if (!signal.aborted && choice === "replace") remove(previous.id);
            },
          } };
          if (reject) return { error: t("Access denied") };
        }} onSuccess={() => notify("Demo sign-in completed")}
        methods={<ExternalLogin providers={[{ id: "company", label: t("Company sign-in"), icon: RiBuildingLine }]}
          onPendingChange={pending} onStart={async () => {
            notify("");
            await new Promise(resolve => setTimeout(resolve, 1800));
            if (reject) return { error: t("External sign-in failed. Try again.") };
          }} onSuccess={() => { notify("External sign-in completed"); restart(n => n + 1); }}
          onCancel={() => notify("Sign-in cancelled")} />} />
      {message && <Banner tone="success">{t(message)}</Banner>}
    </Panel>
    <Panel title={t("Demo options")}>
      <Credentials login />
      <p>{t("Enter the code shown in the form. Refresh for a different code.")}</p>
      <Checkbox isSelected={!!previous && conflict} isDisabled={!previous} onChange={ask}>{t("Simulate a session conflict")}</Checkbox>
      <Checkbox isSelected={reject} onChange={deny}>{t("Reject sign-in requests")}</Checkbox>
      <Button size="small" variant="secondary" disabled={refreshing} onClick={() => expire(0)}>{t("Expire code")}</Button>
    </Panel>
  </>;
}

function PasswordExample() {
  const t = useTranslate();
  const [success, saved] = useState(false);
  return <>
    <Panel title={t("Change password")}>
      <ChangePasswordForm rules={samplePasswordRules(t)} onSubmit={async values => {
        saved(false);
        await pause();
        if (values.current !== password) return { error: t("Current password does not match the demo.") };
      }} onSuccess={() => saved(true)} />
      {success && <Banner tone="success">{t("Demo complete. Password fields cleared.")}</Banner>}
    </Panel>
    <Panel title={t("Password requirements")}>
      <Credentials />
      <p>{t("Use made-up text for the new password. This example never changes your sign-in credentials.")}</p>
    </Panel>
  </>;
}

const devices: DeviceSession[] = [
  { id: "01", device: "Desktop", os: "Windows", browser: "Chrome", current: true, detail: "192.0.2.16" },
  { id: "02", device: "Mobile", os: "iOS", browser: "Safari", detail: "192.0.2.20" },
  { id: "03", device: "Tablet", os: "Android", browser: "Edge", detail: "192.0.2.25" },
  { id: "04", device: "Unknown", detail: "192.0.2.33", disabled: true },
];

function SessionsExample({ sessions, remove, restore }: {
  sessions: DeviceSession[]; remove: (id: string) => void; restore: () => void;
}) {
  const t = useTranslate();
  const [failed, fail] = useState(false);
  return <>
    <Panel title={t("Session list")}>
      <SessionList sessions={sessions} onSignOut={async id => {
        await pause();
        if (failed) throw new Error();
        remove(id);
      }} />
    </Panel>
    <Panel title={t("Demo options")}>
      <p>{t("Sample devices only. Signing out here does not affect real accounts.")}</p>
      <Checkbox isSelected={failed} onChange={fail}>{t("Simulate sign-out failure")}</Checkbox>
      <Button size="small" variant="secondary" onClick={restore}>{t("Restore devices")}</Button>
    </Panel>
  </>;
}

function SecretsExample() {
  const t = useTranslate();
  const [open, show] = useState(true);
  const [visible, reveal] = useState(false);
  const [contact, view] = useState(false);
  const [restricted, restrict] = useState(false);
  const [reject, deny] = useState(false);
  const [edit, change] = useState<SensitiveEdit>({ action: "keep" });
  const [message, notify] = useState("");
  const [mask, setMask] = useState(masks.key);
  const [version, reset] = useState(0);
  function hide() { reveal(false); view(false); }
  return <>
    <Panel title={t("Sensitive data")}>
      <SensitiveText resourceKey="contact" label={t("Email")} masked={masks.contact} canView={!restricted}
        visible={contact} onVisibleChange={view} onReveal={async () => { await pause(); return reject ? null : account; }} />
      <div className="border-t border-separator-border" />
      {open ? <SecretDisplay resourceKey="sample" isOpen label={t("Sample API key")} masked={masks.key}
        canView={!restricted} canCopy visible={visible} onVisibleChange={reveal} onClose={() => show(false)}
        onReveal={async () => { await pause(); return reject ? null : "demo_example_only_8F"; }} /> :
        <Button size="small" variant="secondary" onClick={() => show(true)}>{t("Open sample key")}</Button>}
      <Checkbox isSelected={restricted} onChange={value => { hide(); restrict(value); }}>{t("Restrict viewing")}</Checkbox>
      <Checkbox isSelected={reject} onChange={value => { hide(); deny(value); }}>{t("Deny reveal requests")}</Checkbox>
    </Panel>
    <Panel title={t("Update secret")}>
      <p>{t("A replacement is only used to preview the operation. No secret is stored.")}</p>
      <SensitiveInput key={version} label={t("Integration secret")} masked={mask} value={edit}
        onChange={next => { notify(""); change(next); }} />
      <Button disabled={!sensitiveChange(edit, mask)} onClick={() => {
        const action = sensitiveChange(edit, mask)?.action;
        if (!action) return;
        if (action !== "keep") setMask(action === "clear" ? "—" : "••••••••");
        notify({ keep: "Existing value kept", clear: "Value cleared", replace: "Replacement accepted" }[action]);
        change({ action: "keep" });
        reset(v => v + 1);
      }}>{t("Save")}</Button>
      {message && <Banner tone="success">{t(message)}</Banner>}
    </Panel>
  </>;
}

export function SecurityDemo() {
  const t = useTranslate();
  const [section, select] = useState("login");
  const [version, reset] = useState(0);
  const [sessions, update] = useState(devices);
  const previous = sessions.find(item => !item.current && !item.disabled);
  const remove = (id: string) => update(rows => rows.filter(item => item.id !== id));
  const restore = () => update(devices);
  return <AppShell title={t("Authentication and security")} icon={RiShieldCheckLine} columnClassName="max-w-5xl" actions={
    <Button size="small" variant="secondary" leadingIcon={RiRefreshLine} onClick={() => { restore(); reset(n => n + 1); }}>{t("Reset")}</Button>}>
    <div data-slot="security-demo" className="@container grid min-w-0 grid-cols-1 gap-4 text-body-2-regular text-text-secondary">
      <div className="flex flex-wrap items-center gap-2 px-1">
        <StatusTag color="blue">{t("Demo")}</StatusTag>
        {t("Use sample data only. Switching sections clears the current form.")}
      </div>
      <SegmentedControl aria-label={t("Authentication and security")} className="grid w-full grid-cols-2 overflow-clip @min-[32rem]:grid-cols-4"
        selectedKeys={[section]} onSelectionChange={keys => {
          const next = sections.find(item => keys.has(item.id));
          if (next) select(next.id);
        }}>
        {sections.map(({ id, label, icon: Icon }) => <SegmentedControlItem id={id} key={id} className="min-w-0 gap-2">
          <Icon className="size-4 shrink-0 @max-[24rem]:hidden" aria-hidden />{t(label)}
        </SegmentedControlItem>)}
      </SegmentedControl>
      <div key={version} className="grid min-w-0 grid-cols-1 items-start gap-4 @min-[46rem]:grid-cols-2">
        {section === "login" ? <SignInExample previous={previous} remove={remove} /> : section === "password" ? <PasswordExample /> :
          section === "sessions" ? <SessionsExample sessions={sessions} remove={remove} restore={restore} /> : <SecretsExample />}
      </div>
    </div>
  </AppShell>;
}
