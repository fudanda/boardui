"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { InputOtp } from "@/components/base/input-otp/input-otp";
import { AccountEmail } from "./account-email";
import { Action, Choice, Field, Page, Row, Section } from "./shared";
import { DeleteRequest, Picture, languages, zones } from "./profile";
import { useSection, useWorkspace } from "./workspace";

function Security({ password }: { password: boolean }) {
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
      <p className="text-body-2-regular text-text-secondary">Enter demo code <bdi dir="ltr">123456</bdi>. Never enter a real code.</p>
      <InputOtp aria-label="Demo code" value={otp} onChange={setOtp} isInvalid={otp.length === 6 && !valid} />
      {otp.length === 6 && !valid && <p role="alert" className="text-body-2-regular text-text-error-primary">Demo code does not match.</p>}
    </div>
  );
  if (password) return (
      <Section title="Password" description="Try the reset flow without entering a password.">
        <Row label="Strength preview" description="Test made-up text only. Nothing is saved.">
          <div className="grid gap-2">
            <Input aria-label="Sample password" type="password" autoComplete="off" value={sample} onChange={preview} />
            <p aria-live="polite">{rules.filter(([,ok]) => ok).length} / 4 requirements</p>
            {rules.map(([name,ok]) => <span key={name} className="text-caption-1-medium">{ok ? "✓ " : "○ "}{name}</span>)}
          </div>
        </Row>
        <Row label="Password" description={a.passwordChanged ? "Demo reset requested" : "Last updated 2 Aug 2026"}>
          <Action label="Change password" title="Request a password reset" description="Verify this demo account. No email will be sent."
            onOpen={() => setOtp("")} valid={valid} confirm="Request reset" onConfirm={() => patch({ passwordChanged: true })}>
            {verification}
          </Action>
        </Row>
      </Section>
  );
  return (
    <>
      <Section title="Two-factor authentication" description="Preview verification and recovery actions. No identity service is connected.">
        <Row label="Ask for a code at sign-in" description={a.twoFactor ? "On" : "Off"}>
          <Action label={a.twoFactor ? "Disable" : "Enable"} title="Change two-factor authentication?"
            description="Verify before updating the demo setting." onOpen={() => setOtp("")} valid={valid}
            onConfirm={() => {
              patch({ twoFactor: !a.twoFactor });
              update("people", people => people.map(p => p.role === "Owner" ? { ...p, twoFactor: !a.twoFactor } : p));
              setShowCodes(false);
            }}>{verification}</Action>
        </Row>
        {a.twoFactor && <>
          <Row label={a.authenticator}>
            <Action label="Replace" title="Replace authenticator" description="Name a demo authenticator and verify the code."
              onOpen={() => { setOtp(""); setLabel(""); }} valid={valid && !!label.trim() && label.length <= 48}
              onConfirm={() => patch({ authenticator: label.trim() })}>
              <Input label="App name" value={label} onChange={setLabel} />
              {verification}
            </Action>
          </Row>
          <Row label="Recovery codes" description={showCodes ? "DEMO-01 · DEMO-02 · DEMO-03" : "Three examples"}>
            <Button size="small" variant="secondary" onClick={() => setShowCodes(!showCodes)}>{showCodes ? "Hide codes" : "View codes"}</Button>
          </Row>
        </>}
      </Section>
      <Section title="Passkeys" description="Manage example device labels without accessing hardware.">
        {a.passkeys.map(key => (
          <Row label={key} key={key}>
            <Action label="Rename" title="Rename passkey" description="Choose a unique device name."
              onOpen={() => setLabel(key)} valid={!!label.trim() && !a.passkeys.includes(label.trim())}
              onConfirm={() => patch({ passkeys: a.passkeys.map(k => k === key ? label.trim() : k) })}>
              <Input label="Device name" value={label} onChange={setLabel} maxLength={48} />
            </Action>
            <Action label="Remove" title="Remove passkey?" danger description={key}
              onConfirm={() => patch({ passkeys: a.passkeys.filter(name => name !== key) })} />
          </Row>
        ))}
        <Row label="New device">
          <Action label="Add a passkey" title="Add a demo passkey" description="Use a unique device name."
            onOpen={() => setLabel("")} valid={!!label.trim() && label.length <= 48 && !a.passkeys.includes(label.trim())}
            onConfirm={() => patch({ passkeys: [...a.passkeys, label.trim()] })}>
            <Input label="Device name" value={label} onChange={setLabel} />
          </Action>
        </Row>
      </Section>
    </>
  );
}

export function Account({ page = "account" }: { page?: "account" | "security" | "password" }) {
  const [a, patch] = useSection("account");
  const { update } = useWorkspace();
  return (
    <Page active={page}>
      {page === "account" && <Section title="Profile" description="Your personal details. Name, email and photo also appear in People.">
        <Picture name={a.name} src={a.photo} change={photo => {
          patch({ photo });
          update("people", people => people.map(p => p.role === "Owner" ? { ...p, photo: photo || undefined } : p));
        }} />
        <Field label="Full name" value={a.name} change={name => {
          patch({ name });
          update("people", people => people.map(p => p.role === "Owner" ? { ...p, name } : p));
        }} />
        <AccountEmail />
        <Field label="Job title" value={a.job} change={job => patch({ job })} />
        <Row label="Language"><Choice label="Language" options={languages} value={a.language} change={language => patch({ language })} /></Row>
        <Row label="Time zone"><Choice label="Time zone" options={zones} value={a.zone} change={zone => patch({ zone })} /></Row>
      </Section>}
      {page !== "account" && <Security password={page === "password"} />}
      {page === "security" && <Section title="Sessions" description="Only sample sessions are affected.">
        <Row label="This device" description="Current session">
          <Action label="Sign out others" title="Sign out other sessions?" description="Keep this device signed in."
            disabled={!a.sessions.length} onConfirm={() => patch({ sessions: [] })} />
        </Row>
        {a.sessions.map(device => (
          <Row key={device} label={device}>
            <Action label="Sign out" title="Sign out device?" description={device}
              onConfirm={() => patch({ sessions: a.sessions.filter(item => item !== device) })} />
          </Row>
        ))}
      </Section>}
      {page === "security" && <Section title="Connected accounts" description="Preview third-party sign-in connections.">
        {["Google", "GitHub", "Microsoft"].map(provider => {
          const linked = a.linked.includes(provider);
          return (
            <Row key={provider} label={provider} description={linked ? "Connected" : "Not connected"}>
              <Action label={linked ? "Disconnect" : "Connect"} title={provider} description="Change the demo connection?"
                onConfirm={() => patch({ linked: linked ? a.linked.filter(item => item !== provider) : [...a.linked, provider] })} />
            </Row>
          );
        })}
      </Section>}
      {page === "account" && <Section title="Danger zone" description="Manage this demo account.">
        <Row label="Export your data" description={a.exportRequested ? "Demo export requested" : "Preview an export request."}>
          <Action label="Request export" title="Request export?" description="No files or emails will be sent."
            disabled={a.exportRequested} onConfirm={() => patch({ exportRequested: true })} />
        </Row>
        <DeleteRequest name={a.name} target="account" requested={a.deletion} change={deletion => patch({ deletion })} />
      </Section>}
    </Page>
  );
}
