"use client";

import { useState, type ComponentType } from "react";
import { Button } from "@/components/base/buttons/button";
import { Banner } from "@/components/base/feedback/feedback";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { useAttempt, type Submit } from "./use-attempt";

export type IdentityProvider = { id: string; label: string; icon?: ComponentType<{ className?: string }>; disabled?: boolean };

export function ExternalLogin({ providers, onStart, onCancel, onSuccess, isDisabled, onPendingChange }: {
  providers: readonly IdentityProvider[];
  onStart: Submit<string>;
  onCancel?: (provider: string) => void;
  onSuccess?: (provider: string) => void;
  isDisabled?: boolean;
  onPendingChange?: (pending: boolean) => void;
}) {
  const t = useTranslate();
  const [active, select] = useState("");
  const { run, pending, cancel, error, setError } = useAttempt();
  function start(id: string) {
    select(id);
    onPendingChange?.(true);
    void run(signal => onStart(id, signal), result => {
      if (result) setError(result.error);
      else onSuccess?.(id);
    }, t("External sign-in failed. Try again."), () => onPendingChange?.(false));
  }
  return <div data-slot="external-login" className="grid min-w-0 grid-cols-1 gap-2">
    {providers.map(provider => <Button key={provider.id} type="button" leadingIcon={provider.icon} variant="secondary"
      className="h-auto min-h-(--fanoquench-ui-control-height-md) min-w-0 whitespace-normal [&>[data-slot=button-label]]:min-w-0 [&>[data-slot=button-label]]:shrink [&>[data-slot=button-label]]:wrap-anywhere"
      disabled={isDisabled || provider.disabled || (pending && active !== provider.id)}
      pending={pending && active === provider.id} onClick={() => start(provider.id)}>
      {error && provider.id === active ? t("Retry") + " · " : ""}{provider.label}
    </Button>)}
    {pending && <Button type="button" variant="ghost" onClick={() => {
      cancel();
      onPendingChange?.(false);
      onCancel?.(active);
    }}>{t("Cancel sign-in")}</Button>}
    {error && <Banner tone="error">{error}</Banner>}
  </div>;
}
