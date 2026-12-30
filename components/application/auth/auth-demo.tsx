"use client";

import { useState } from "react";
import { AuthCard, type AuthCardProps } from "@/components/application/auth/auth-card";
import { SOCIAL_PROVIDERS } from "@/components/base/social-button/social-providers";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

/** Local sample only. Never send or retain submitted credentials. */
export function AuthDemo({ mode = "signin", ...props }: Pick<AuthCardProps,
  "mode" | "layout" | "centered" | "confirmPassword" | "providers" | "title" | "description" |
  "switchHref" | "footnote" | "media">) {
  const t = useTranslate();
  const [notice, report] = useState("");
  const [provider, select] = useState("");
  const [code, change] = useState("");
  const [expected, refresh] = useState("246810");
  const verify = mode === "verify";
  const signup = mode === "signup";
  function submit(data: FormData) {
    select("");
    if (verify) {
      report(code === expected ? "Demo sign-in completed" : "Demo code does not match.");
      return;
    }
    const password = String(data.get("password") ?? "");
    if (!String(data.get("email") ?? "").trim() || !password) return report("Enter your account and password");
    if (signup && password.length < 8) return report("At least 8 characters");
    if (props.confirmPassword && data.get("confirmPassword") !== password) return report("Passwords do not match");
    report(signup ? "Demo registration completed" : "Demo sign-in completed");
  }
  return <AuthCard {...props} mode={mode} switchHref={props.switchHref ?? (signup ? "/login" : "/signup")}
    onSubmit={submit} onProvider={id => { select(SOCIAL_PROVIDERS[id].label); report("Demo sign-in completed"); }}
    onForgot={() => { select(""); report("Demo reset requested"); }}
    code={code} codeInvalid={notice === "Demo code does not match."}
    onCodeChange={value => { change(value); report(""); }}
    onResend={() => { change(""); report(""); refresh(expected === "246810" ? "135790" : "246810"); }}
    description={verify ? t("Demo code") + " · " + expected : props.description}
    status={<output className="mt-2 text-body-2-regular text-text-secondary">
      {provider && provider + " · "}{notice ? t(notice) : t("Demo only. No emails will be sent.")}
    </output>} />;
}
