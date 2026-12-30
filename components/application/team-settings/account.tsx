"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { InputOtp } from "@/components/base/input-otp/input-otp";
import { LanguagePicker } from "@/components/application/app-shell/language-picker";
import { AccountEmail } from "./account-email";
import { Action, Choice, Field, Page, Row, Section } from "./shared";
import { DeleteRequest, Picture, zones } from "./profile";
import { useSection, useWorkspace } from "./workspace";

function Security({ password }: { password: boolean }) {
  const t = useTranslate();
  const [a, patch] = useSection("account");
  const { update } = useWorkspace();
  const [otp, setOtp] = useState("");
  const [label, setLabel] = useState("");
  const [showCodes, setShowCodes] = useState(false);
  const [sample, preview] = useState("");
  const rules = [["12 characters", sample.length >= 12], ["Upper and lowercase", /[A-Z]/.test(sample) && /[a-z]/.test(sample)],
    ["Number", /\d/.test(sample)], ["Symbol", /[^a-zA-Z0-9\s]/.test(sample)]] as const;
  const valid = otp === "123456";
  const verification = (
    <div className="flex flex-col gap-2">
      <p className="text-body-2-regular text-text-secondary">{t("Enter demo code")} <bdi dir="ltr">123456</bdi>{t(". Never enter a real code.")}</p>
      <InputOtp aria-label={t("Demo code")} value={otp} onChange={setOtp} isInvalid={otp.length === 6 && !valid} />
      {otp.length === 6 && !valid && <p role="alert" className="text-body-2-regular text-text-error-primary">{t("Demo code does not match.")}</p>}
    </div>
  );
  if (password) return (
      <Section title={t("Password")} description={t("Try the reset flow without entering a password.")}>
        <Row label={t("Strength preview")} description={t("Test made-up text only. Nothing is saved.")}>
          <div className="grid gap-2">
            <Input aria-label={t("Sample password")} type="password" autoComplete="off" value={sample} onChange={preview} />
            <p aria-live="polite">{rules.filter(([,ok]) => ok).length} {t("/ 4 requirements")}</p>
            {rules.map(([name,ok]) => <span key={name} className="text-caption-1-medium">{ok ? "✓ " : "○ "}{t(name)}</span>)}
          </div>
        </Row>
        <Row label={t("Password")} description={a.passwordChanged ? t("Demo reset requested") : t("Last updated 2 Aug 2026")}>
          <Action label={t("Change password")} title={t("Request a password reset")} description={t("Verify this demo account. No email will be sent.")}
            onOpen={() => setOtp("")} valid={valid} confirm={t("Request reset")} onConfirm={() => patch({ passwordChanged: true })}>
            {verification}
          </Action>
        </Row>
      </Section>
  );
  return (
    <>
      <Section title={t("Two-factor authentication")} description={t("Preview verification and recovery actions. No identity service is connected.")}>
        <Row label={t("Ask for a code at sign-in")} description={a.twoFactor ? t("On") : t("Off")}>
          <Action label={a.twoFactor ? t("Disable") : t("Enable")} title={t("Change two-factor authentication?")}
            description={t("Verify before updating the demo setting.")} onOpen={() => setOtp("")} valid={valid}
            onConfirm={() => {
              patch({ twoFactor: !a.twoFactor });
              update("people", people => people.map(p => p.role === "Owner" ? { ...p, twoFactor: !a.twoFactor } : p));
              setShowCodes(false);
            }}>{verification}</Action>
        </Row>
        {a.twoFactor && <>
          <Row label={a.authenticator}>
            <Action label={t("Replace")} title={t("Replace authenticator")} description={t("Name a demo authenticator and verify the code.")}
              onOpen={() => { setOtp(""); setLabel(""); }} valid={valid && !!label.trim() && label.length <= 48}
              onConfirm={() => patch({ authenticator: label.trim() })}>
              <Input label={t("App name")} value={label} onChange={setLabel} />
              {verification}
            </Action>
          </Row>
          <Row label={t("Recovery codes")} description={showCodes ? t("DEMO-01 · DEMO-02 · DEMO-03") : t("Three examples")}>
            <Button size="small" variant="secondary" onClick={() => setShowCodes(!showCodes)}>{showCodes ? t("Hide codes") : t("View codes")}</Button>
          </Row>
        </>}
      </Section>
      <Section title={t("Passkeys")} description={t("Manage example device labels without accessing hardware.")}>
        {a.passkeys.map(key => (
          <Row label={key} key={key}>
            <Action label={t("Rename")} title={t("Rename passkey")} description={t("Choose a unique device name.")}
              onOpen={() => setLabel(key)} valid={!!label.trim() && !a.passkeys.includes(label.trim())}
              onConfirm={() => patch({ passkeys: a.passkeys.map(k => k === key ? label.trim() : k) })}>
              <Input label={t("Device name")} value={label} onChange={setLabel} maxLength={48} />
            </Action>
            <Action label={t("Remove")} title={t("Remove passkey?")} danger description={key}
              onConfirm={() => patch({ passkeys: a.passkeys.filter(name => name !== key) })} />
          </Row>
        ))}
        <Row label={t("New device")}>
          <Action label={t("Add a passkey")} title={t("Add a demo passkey")} description={t("Use a unique device name.")}
            onOpen={() => setLabel("")} valid={!!label.trim() && label.length <= 48 && !a.passkeys.includes(label.trim())}
            onConfirm={() => patch({ passkeys: [...a.passkeys, label.trim()] })}>
            <Input label={t("Device name")} value={label} onChange={setLabel} />
          </Action>
        </Row>
      </Section>
    </>
  );
}

export function Account({ page = "account" }: { page?: "account" | "security" | "password" }) {
  const t = useTranslate();
  const [a, patch] = useSection("account");
  const { update } = useWorkspace();
  return (
    <Page active={page}>
      {page === "account" && <Section title={t("Profile")} description={t("Your personal details. Name, email and photo also appear in People.")}>
        <Picture name={a.name} src={a.photo} change={photo => {
          patch({ photo });
          update("people", people => people.map(p => p.role === "Owner" ? { ...p, photo: photo || undefined } : p));
        }} />
        <Field label={t("Full name")} value={a.name === "Mertcan" ? t(a.name) : a.name} change={name => {
          patch({ name });
          update("people", people => people.map(p => p.role === "Owner" ? { ...p, name } : p));
        }} />
        <AccountEmail />
        <Field label={t("Job title")} value={a.job === "Product designer" ? t(a.job) : a.job} change={job => patch({ job })} />
        <Row label={t("Language")}><LanguagePicker field /></Row>
        <Row label={t("Time zone")}><Choice label={t("Time zone")} options={zones} value={a.zone} change={zone => patch({ zone })} /></Row>
      </Section>}
      {page !== "account" && <Security password={page === "password"} />}
      {page === "security" && <Section title={t("Sessions")} description={t("Only sample sessions are affected.")}>
        <Row label={t("This device")} description={t("Current session")}>
          <Action label={t("Sign out others")} title={t("Sign out other sessions?")} description={t("Keep this device signed in.")}
            disabled={!a.sessions.length} onConfirm={() => patch({ sessions: [] })} />
        </Row>
        {a.sessions.map(device => (
          <Row key={device} label={device}>
            <Action label={t("Sign out")} title={t("Sign out device?")} description={device}
              onConfirm={() => patch({ sessions: a.sessions.filter(item => item !== device) })} />
          </Row>
        ))}
      </Section>}
      {page === "security" && <Section title={t("Connected accounts")} description={t("Preview third-party sign-in connections.")}>
        {["Google", "GitHub", "Microsoft"].map(provider => {
          const linked = a.linked.includes(provider);
          return (
            <Row key={provider} label={provider} description={linked ? t("Connected") : t("Not connected")}>
              <Action label={linked ? t("Disconnect") : t("Connect")} title={provider} description={t("Change the demo connection?")}
                onConfirm={() => patch({ linked: linked ? a.linked.filter(item => item !== provider) : [...a.linked, provider] })} />
            </Row>
          );
        })}
      </Section>}
      {page === "account" && <Section title={t("Danger zone")} description={t("Manage this demo account.")}>
        <Row label={t("Export your data")} description={a.exportRequested ? t("Demo export requested") : t("Preview an export request.")}>
          <Action label={t("Request export")} title={t("Request export?")} description={t("No files or emails will be sent.")}
            disabled={a.exportRequested} onConfirm={() => patch({ exportRequested: true })} />
        </Row>
        <DeleteRequest name={a.name} target="account" requested={a.deletion} change={deletion => patch({ deletion })} />
      </Section>}
    </Page>
  );
}
