"use client";

import { type ReactNode } from "react";
import { RiEyeOffLine, RiKey2Line } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { CopyButton } from "@/components/base/feedback/details";
import { Notification } from "@/components/base/notification/notification";
import { SettingsCard } from "@/components/application/settings/settings-rows";
import { cx } from "@/utils/cx";

/** Same responsive list as Developer settings. Never pass a raw credential to a row. */
export function AccessTokenList({ children, empty }: {
  children?: ReactNode; empty?: { title: string; description: string; action?: ReactNode };
}) {
  return <div data-slot="access-token-list" className="@container flex w-full min-w-0 flex-col gap-2">
    {empty ? <div className="flex w-full flex-col items-center gap-3 rounded-2xl bg-background-secondary-default px-6 py-8">
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-body-medium text-text-primary">{empty.title}</p>
        <p className="max-w-[360px] text-body-2-regular text-text-secondary">{empty.description}</p>
      </div>
      {empty.action}
    </div> : <SettingsCard>{children}</SettingsCard>}
  </div>;
}

export function AccessTokenRow({ name, masked, badge, expires, lastUsed, actions, state = "active" }: {
  name: string; masked: string; badge?: ReactNode; expires: string; lastUsed: string;
  actions: ReactNode; state?: "active" | "expiring" | "expired";
}) {
  const expired = state === "expired";
  return (
    <div data-slot="access-token-row" className="flex w-full min-w-0 items-center gap-3 border-b border-separator-border py-2.5 pe-2.5 last:border-b-0">
      <span aria-hidden className="hidden size-8 shrink-0 items-center justify-center rounded-lg bg-background-tertiary-default @xs:flex">
        <RiKey2Line className={cx("size-[18px] shrink-0", expired ? "text-foreground-icon-tertiary" : "text-foreground-icon-secondary")} aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <p className={cx("min-w-0 truncate text-body-medium", expired ? "text-text-secondary" : "text-text-primary")}>
            <bdi>{name}</bdi>
          </p>
          {badge}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-body-2-regular text-text-secondary">
          <code dir="ltr" className="max-w-full truncate rounded-sm bg-background-tertiary-default px-1 font-mono text-body-2-regular text-text-secondary">
            {masked}
          </code>
          {state === "active" ? <span className="min-w-0">{expires}</span> :
            <Chip variant="caption" color={expired ? "rose" : "yellow"} className="py-0.5">{expires}</Chip>}
        </div>
        <span className="text-body-2-regular text-text-tertiary @md:hidden">{lastUsed}</span>
      </div>
      <span className="hidden shrink-0 text-body-2-regular whitespace-nowrap text-text-tertiary @md:block">{lastUsed}</span>
      {actions}
    </div>
  );
}

/** The caller unmounts this step on close. No internal persistence or telemetry. */
export function TokenReceipt({ title, description, label, value, copy, copyLabel }: {
  title: string; description: string; label: string; value: string; copy?: ReactNode; copyLabel?: string;
}) {
  return <div data-slot="token-receipt" className="flex min-w-0 flex-col gap-4">
    <Notification status="information" icon={RiEyeOffLine} dismissible={false} title={title} description={description} className="pe-4 shadow-none" />
    <div className="flex min-w-0 flex-col gap-1">
      <p className="text-body-medium text-text-primary">{label}</p>
      <div className="flex min-h-10 w-full flex-wrap items-center gap-2 rounded-2lg bg-background-tertiary-default py-1 ps-3 pe-1">
        <code dir="ltr" className="min-w-0 flex-1 basis-36 font-mono text-body-2-regular break-all text-text-primary select-all">
          {value}
        </code>
        {copy ?? <CopyButton value={value} label={copyLabel} />}
      </div>
    </div>
  </div>;
}
