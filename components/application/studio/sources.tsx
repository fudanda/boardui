"use client";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/base/avatar/avatar";
import { secondary } from "@/components/application/insights/panels";
import { domains, pages } from "./prompts";

export function Sources({ query, pending = false }: { query: string; pending?: boolean }) {
  const t = useTranslate();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!pending || step >= pages.length) return;
    const timer = window.setTimeout(() => setStep(n => n + 1), 220);
    return () => clearTimeout(timer);
  }, [pending, step]);
  const visited = pending ? pages.slice(0, step) : pages;
  const groups = domains(visited);
  return <details className="rounded-xl border border-separator-border p-3 text-body-2-regular" open={pending}>
    <summary className="cursor-pointer text-body-2-medium">
      <span className="me-2 inline-flex -space-x-1 align-middle">{groups.map(([host]) =>
        <Avatar size="xs" key={host} initials={host.replace(/^www\./, "")[0].toUpperCase()} color="blue" />)}</span>
      {pending ? t("Searching") : t("Web search")} · {visited.length} {t("sample pages")}
    </summary>
    <p className={secondary}>{t("Query ·")} {query}</p>
    <ol className="mt-2 grid gap-2 border-s border-separator-border ps-3">
      {visited.map((page,i) => <li key={page.url} className="text-body-2-medium">{i + 1} {t("· Opened")} {t(page.title)}</li>)}
      {pending && <li className={secondary}>{t("Checking sources…")}</li>}
    </ol>
    {groups.map(([host, links]) => <details key={host} className="mt-2 rounded-lg bg-background-primary-default p-2">
      <summary className="cursor-pointer">{host} · {links.length}</summary>
      {links.map(l => <a key={l.url} dir="ltr" href={l.url} target="_blank" rel="noopener noreferrer"
        className="block py-1 underline focus-visible:ring-2 focus-visible:ring-border-focus-ring">{t(l.title)} ↗</a>)}
    </details>)}
  </details>;
}
