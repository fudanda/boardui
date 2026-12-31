"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useState } from "react";
import {
  RiAddLine, RiChat3Line, RiFileCopyLine, RiMailLine, RiCustomerServiceLine,
  RiPulseLine, RiTicketLine, RiCheckLine,
} from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Switch } from "@/components/base/switch/switch";

const services = [
  { name: "Dashboard", uptime: "99.99%", degraded: false },
  { name: "API", uptime: "99.98%", degraded: false },
  { name: "Webhooks", uptime: "99.71%", degraded: true },
];
const address = "support@example.com";
const card = "min-w-0 rounded-[var(--fanoquench-ui-panel-radius,var(--radius-3xl))] border border-border-table bg-background-primary-default p-4 sm:p-5";
const row = "flex flex-wrap items-center justify-between gap-2 border-b border-separator-border py-3";
const heading = "flex items-center gap-2 text-headline-medium text-text-primary";
const label = "flex items-center gap-2 text-body-medium text-text-primary";
const description = "text-body-2-regular text-text-secondary";

export function SupportPanels({ diagnostics, onDiagnostics, chat, create }: {
  diagnostics: boolean;
  onDiagnostics: (enabled: boolean) => void;
  chat: () => void;
  create: () => void;
}) {
  const t = useTranslate();
  const [emails, setEmails] = useState(false);
  const [copy, setCopy] = useState("");
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
      <section className={card}>
        <h2 className={heading}><RiCustomerServiceLine className="size-5" aria-hidden />{t("Contact support")}</h2>
        <p className={description}>{t("Explore support options with sample data.")}</p>
        <div className={row}>
          <span className={label}><RiChat3Line aria-hidden className="size-4" />{t("Live chat")}</span>
          <Button size="small" variant="secondary" onClick={chat}>{t("Start chat")}</Button>
        </div>
        <div className={row}>
          <span className={label}><RiMailLine aria-hidden className="size-4" /><bdi dir="ltr">{address}</bdi></span>
          <Button size="small" variant="secondary" leadingIcon={copy === "Copied" ? RiCheckLine : RiFileCopyLine}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(address);
                setCopy("Copied");
              } catch {
                setCopy("Select the address to copy it manually.");
              }
            }}>{t("Copy address")}</Button>
          {copy && <span role="status" className={description}>{copy}</span>}
        </div>
        <div className={row}>
          <span className={label}><RiTicketLine aria-hidden className="size-4" />{t("Support request")}</span>
          <Button size="small" variant="secondary" leadingIcon={RiAddLine} onClick={create}>{t("New request")}</Button>
        </div>
        <div className="flex flex-col gap-1 pt-3">
          <Switch isSelected={diagnostics} onChange={onDiagnostics}>{t("Share diagnostics")}</Switch>
          <p className={description}>{t("Include the demo workspace and design style in new requests.")}</p>
        </div>
      </section>
      <section className={card}>
        <h2 className={heading}><RiPulseLine className="size-5" aria-hidden />{t("System status")}</h2>
        <p className={description}>{t("Demo status · Uptime over the last 90 days")}</p>
        {services.map(service => (
          <div key={service.name} className={row}>
            <span className={label}>{t(service.name)}<span className={description}>{service.uptime}</span></span>
            <Chip variant="caption" color={service.degraded ? "orange" : "lime"}>
              {service.degraded ? t("Degraded") : t("Operational")}
            </Chip>
          </div>
        ))}
        <div className="flex flex-col gap-1 pt-3">
          <Switch isSelected={emails} onChange={setEmails}>{t("Status emails")}</Switch>
          <p className={description}>{emails ? t("Alerts enabled for this demo. No emails will be sent.") : t("Notify me when a service changes status.")}</p>
        </div>
      </section>
    </div>
  );
}
