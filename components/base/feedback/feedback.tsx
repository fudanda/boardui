"use client";

import type { ReactNode } from "react";
import { RiAlertLine, RiCheckboxCircleLine, RiErrorWarningLine, RiFileListLine, RiInformationLine, RiLockLine, RiSearchLine } from "@remixicon/react";
import { Spinner } from "@/components/base/spinner/spinner";
import { Button } from "@/components/base/buttons/button";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";

const tones = {
  info: [RiInformationLine, "bg-status-blue-background text-status-blue-text"],
  warning: [RiAlertLine, "bg-status-yellow-background text-status-yellow-text"],
  error: [RiErrorWarningLine, "bg-status-rose-background text-status-rose-text"],
  success: [RiCheckboxCircleLine, "bg-status-lime-background text-status-lime-text"],
} as const;

export function Banner({ tone = "info", children, action }: {
  tone?: keyof typeof tones; children: ReactNode; action?: ReactNode;
}) {
  const [Icon, colors] = tones[tone];
  return <div role={tone === "error" ? "alert" : "status"}
    className={cx("flex flex-wrap items-center gap-2 rounded-(--fanoquench-ui-control-radius) px-3 py-2 text-body-2-medium", colors)}>
    <Icon aria-hidden className="size-4 shrink-0" />
    <div className="min-w-0 flex-1 wrap-anywhere">{children}</div>{action}
  </div>;
}

type Message = { title?: ReactNode; description?: ReactNode; action?: ReactNode };

const outcomes = {
  success: [RiCheckboxCircleLine, "Completed"],
  error: [RiErrorWarningLine, "Could not load data"],
  403: [RiLockLine, "Access denied"],
  404: [RiSearchLine, "Page not found"],
  empty: [RiFileListLine, "No data yet"],
  filtered: [RiSearchLine, "No matching results"],
} as const;

export function Result({ status, title, description, action }: Message & { status: keyof typeof outcomes }) {
  const t = useTranslate();
  const [Icon, fallback] = outcomes[status];
  return <div role={status === "error" ? "alert" : "status"} className="flex min-w-0 flex-col items-center gap-2 px-4 py-8 text-center">
    <div className="rounded-full bg-background-secondary-default p-3"><Icon aria-hidden className="size-6 text-foreground-icon-secondary" /></div>
    <div className="text-headline-medium wrap-anywhere text-text-primary">{title ?? t(fallback)}</div>
    {description && <div className="max-w-md text-body-regular wrap-anywhere text-text-secondary">{description}</div>}
    {action}
  </div>;
}

export function Empty({ filtered, ...props }: Message & { filtered?: boolean }) {
  return <Result {...props} status={filtered ? "filtered" : "empty"} />;
}

export function LoadingState({ label, inline }: { label?: string; inline?: boolean }) {
  const t = useTranslate();
  return <span role="status" className={cx("items-center justify-center gap-2 text-body-regular text-text-secondary", inline ? "inline-flex" : "flex w-full py-10")}>
    <Spinner size="sm" aria-hidden />{label ?? t("Loading")}
  </span>;
}

export function ErrorState({ message, onRetry, inline }: { message: ReactNode; onRetry?: () => void; inline?: boolean }) {
  const t = useTranslate();
  const retry = onRetry && <Button size="small" variant="secondary" onClick={onRetry}>{t("Retry")}</Button>;
  return inline ? <Banner tone="error" action={retry}>{message}</Banner> :
    <Result status="error" description={message} action={retry} />;
}
