"use client";

import { RiDeviceLine, RiGlobalLine, RiMacbookLine, RiSmartphoneLine, RiTabletLine } from "@remixicon/react";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { clientName, type Client } from "./session-client";

const icons = { Web: RiGlobalLine, Desktop: RiMacbookLine, Mobile: RiSmartphoneLine, Tablet: RiTabletLine, Unknown: RiDeviceLine };

export type SessionClientTagProps = Client & { label?: string };

export function SessionClientTag({ device, os, browser, label }: SessionClientTagProps) {
  const t = useTranslate();
  const name = clientName(device);
  const Icon = icons[name];
  const detail = [os, browser].filter(value => value && value !== "—").join(" · ");
  return <span data-slot="session-client-tag" className="flex min-w-0 items-center gap-2">
    <Icon className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
    <span className="grid min-w-0 gap-0.5 text-body-2-medium wrap-anywhere">
      {label ?? t(name)}
      {detail && <bdi dir="auto" className="text-caption-1-medium text-text-secondary">{detail}</bdi>}
    </span>
  </span>;
}
