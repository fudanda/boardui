"use client";

import { useEffect, useState, type ReactNode } from "react";
import { RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

export type CaptchaChallenge = {
  id: string;
  content: ReactNode;
  description: string;
  maxLength?: number;
  expiresAt?: number;
  onRefresh: () => void;
  refreshing?: boolean;
  error?: string;
};

export function CaptchaInput({ id, content, description, maxLength, expiresAt, onRefresh, refreshing, error, value, onChange, isDisabled }:
  CaptchaChallenge & { value: string; onChange: (text: string) => void; isDisabled?: boolean }) {
  const t = useTranslate();
  const [outdated, expire] = useState(false);
  useEffect(() => {
    if (expiresAt === undefined) { expire(false); return; }
    const remaining = expiresAt - Date.now();
    expire(remaining <= 0);
    if (remaining > 0) {
      const timer = setTimeout(() => expire(true), remaining);
      return () => clearTimeout(timer);
    }
  }, [id, expiresAt]);

  return <div data-slot="captcha-input" className="grid min-w-0 grid-cols-1 gap-2">
    <div className="flex flex-wrap items-center gap-2">
      <div role="img" aria-label={description} className="min-w-0 flex-1 basis-28 rounded-xl bg-background-secondary-default px-3 py-2 text-center wrap-anywhere select-none">
        {content}
      </div>
      <Button variant="secondary" size="small" type="button" leadingIcon={RiRefreshLine} disabled={isDisabled}
        pending={refreshing} onClick={() => { onChange(""); onRefresh(); }}>{t("Refresh code")}</Button>
    </div>
    <Input name="captcha" maxLength={maxLength} label={t("Verification code")} inputDir="ltr" autoComplete="off" value={value} onChange={onChange}
      isDisabled={isDisabled || refreshing || outdated || !!error} />
    {!refreshing && (error || outdated) && <span role="alert" className="text-body-2-regular text-text-error-primary">
      {error || t("Code expired. Refresh to continue.")}
    </span>}
  </div>;
}
