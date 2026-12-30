"use client";

import { useState, type ReactNode } from "react";
import { Form } from "react-aria-components";
import { Button } from "@/components/base/buttons/button";
import { Banner } from "@/components/base/feedback/feedback";
import { Input } from "@/components/base/input/input";
import { PasswordInput, PasswordStrength, type PasswordRule } from "@/components/base/input/password";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { CaptchaInput, type CaptchaChallenge } from "./captcha";
import { expired, passwordProblem } from "./security-model";
import { SessionConflictDialog, type SessionConflict } from "./sessions";
import { useAttempt, type Outcome, type Submit } from "./use-attempt";

export type LoginValues = { account: string; password: string; captcha?: { id: string; value: string } };
export type LoginResult = Outcome | { conflict: SessionConflict };

export function LoginForm({ defaultAccount = "", methods, captcha, onSubmit, onSuccess, isDisabled }: {
  defaultAccount?: string;
  methods?: ReactNode;
  captcha?: CaptchaChallenge;
  onSubmit: (values: LoginValues, signal: AbortSignal) => Promise<LoginResult>;
  onSuccess?: () => void;
  isDisabled?: boolean;
}) {
  const t = useTranslate();
  const [account, setAccount] = useState(defaultAccount);
  const [password, setPassword] = useState("");
  const [show, reveal] = useState(false);
  const [answer, setAnswer] = useState<LoginValues["captcha"]>();
  const [conflict, setConflict] = useState<SessionConflict>();
  const { run, pending, error, setError } = useAttempt();
  const code = captcha && answer?.id === captcha.id ? answer.value : "";
  const busy = pending || isDisabled || !!conflict;
  function complete() {
    setConflict(undefined);
    setAnswer(undefined);
    setPassword("");
    reveal(false);
    onSuccess?.();
  }
  function submit() {
    if (busy || captcha?.refreshing || captcha?.error) return;
    if (!account.trim() || !password) return setError(t("Enter your account and password"));
    if (captcha && expired(captcha.expiresAt, Date.now())) return setError(t("Code expired. Refresh to continue."));
    if (captcha && !code.trim()) return setError(t("Enter the verification code"));
    const values: LoginValues = { account: account.trim(), password };
    if (captcha) values.captcha = { id: captcha.id, value: code.trim() };
    reveal(false);
    void run(signal => onSubmit(values, signal), result => {
      if (!result) complete();
      else if ("conflict" in result) setConflict(result.conflict);
      else setError(result.error);
    }, t("Sign-in failed. Try again."));
  }
  return <div data-slot="login-form" className="grid min-w-0 grid-cols-1 gap-4">
    <Form aria-label={t("Sign in")} className="grid min-w-0 grid-cols-1 gap-4"
      onSubmit={event => { event.preventDefault(); submit(); }}>
      <Input name="account" autoComplete="username" label={t("Account")} isDisabled={busy}
        value={account} onChange={value => { setAccount(value); setError(""); }} />
      <PasswordInput name="password" label={t("Password")} autoComplete="current-password" isDisabled={busy} visible={show}
        onVisibleChange={reveal} value={password} onChange={value => { setPassword(value); setError(""); }} />
      {captcha && <CaptchaInput {...captcha} key={captcha.id} value={code} isDisabled={busy}
        onChange={value => { setAnswer({ id: captcha.id, value }); setError(""); }} />}
      {error && <Banner tone="error">{error}</Banner>}
      <Button type="submit" pending={pending} disabled={isDisabled || !!conflict || captcha?.refreshing || !!captcha?.error}>
        {t("Sign in")}
      </Button>
    </Form>
    {methods && <fieldset disabled={pending || !!conflict} className="min-w-0">{methods}</fieldset>}
    {conflict && <SessionConflictDialog {...conflict} isOpen onCancel={() => setConflict(undefined)} onResolved={complete} />}
  </div>;
}

export type PasswordChange = { current: string; next: string };

export function ChangePasswordForm({ rules, onSubmit, onSuccess, isDisabled }: {
  rules: readonly PasswordRule[];
  onSubmit: Submit<PasswordChange>;
  onSuccess?: () => void;
  isDisabled?: boolean;
}) {
  const t = useTranslate();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [version, reset] = useState(0);
  const { run, pending, error, setError } = useAttempt();
  const busy = isDisabled || pending;
  function submit() {
    if (busy) return;
    const problem = passwordProblem(current, next, repeat, rules);
    if (problem) return setError(t(problem));
    void run(signal => onSubmit({ current, next }, signal), result => {
      if (result) { setError(result.error); return; }
      setCurrent(""); setNext(""); setRepeat("");
      reset(value => value + 1);
      onSuccess?.();
    }, t("Password update failed. Try again."));
  }
  return <Form data-slot="change-password-form" aria-label={t("Change password")} className="grid min-w-0 grid-cols-1 gap-4"
    onSubmit={event => { event.preventDefault(); submit(); }}>
    <div key={version} className="grid min-w-0 grid-cols-1 gap-4">
      <PasswordInput label={t("Current password")} name="current" autoComplete="current-password" isDisabled={busy}
        value={current} onChange={value => { setCurrent(value); setError(""); }} />
      <PasswordInput label={t("New password")} name="next" autoComplete="new-password" isDisabled={busy}
        value={next} onChange={value => { setNext(value); setError(""); }} />
      <PasswordStrength value={next} rules={rules} />
      <PasswordInput label={t("Confirm password")} name="repeat" autoComplete="new-password" isDisabled={busy}
        value={repeat} onChange={value => { setRepeat(value); setError(""); }} />
    </div>
    {error && <Banner tone="error">{error}</Banner>}
    <Button type="submit" pending={pending} disabled={isDisabled}>{t("Change password")}</Button>
  </Form>;
}
