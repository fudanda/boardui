"use client";

import { useMemo, useState, type ReactNode } from "react";
import { RiArrowDownSLine, RiArrowRightSLine } from "@remixicon/react";
import { DetailPanel, type DetailPanelProps } from "@/components/application/configuration/details";
import { Button } from "@/components/base/buttons/button";
import { CopyButton, StatusTag } from "@/components/base/feedback/details";
import { Banner } from "@/components/base/feedback/feedback";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { logMask, prepareJson } from "./model";

function JsonNode({ value, label, depth, expand }: { value: unknown; label?: string; depth: number; expand: number }) {
  const t = useTranslate();
  const [open, toggle] = useState(depth < expand);
  const [limit, show] = useState(30);
  const branch = typeof value === "object" && value !== null;
  const keys = branch ? Object.keys(value) : [];
  const array = Array.isArray(value);
  const notation = array ? "[" + keys.length + "]" : "{" + keys.length + "}";
  return <div className="min-w-0 wrap-anywhere">
    <div className="flex min-w-0 items-start gap-1 py-0.5">
      {!!keys.length && <Button size="xs" variant="ghost" iconOnly aria-expanded={open}
        aria-label={t(open ? "Collapse" : "Expand") + " " + (label ?? "JSON")}
        leadingIcon={open ? RiArrowDownSLine : RiArrowRightSLine} onClick={() => toggle(!open)} />}
      <code className="min-w-0 whitespace-pre-wrap wrap-anywhere">
        {label !== undefined && <span className="text-text-secondary">{JSON.stringify(label)}: </span>}
        {branch ? notation : JSON.stringify(value)}
      </code>
    </div>
    {branch && open && <div className={depth < 6 ? "border-s border-separator-border ps-2" : undefined}>
      {keys.slice(0, limit).map(key =>
        <JsonNode key={key} label={key} value={(value as Record<string, unknown>)[key]} depth={depth + 1} expand={expand} />)}
      {keys.length > limit && <Button size="small" variant="secondary" onClick={() => show(n => n + 30)}>
        {t("Show more rows")} · {keys.length - limit}
      </Button>}
    </div>}
  </div>;
}

export interface JsonViewerProps {
  value: unknown;
  /** Redact matching property names recursively before display and copy. */
  maskKeys?: readonly string[];
  defaultDepth?: number;
  label?: string;
  copyable?: boolean;
}

export function JsonViewer({ value, maskKeys, defaultDepth = 2, label = "JSON", copyable = true }: JsonViewerProps) {
  const t = useTranslate();
  const data = useMemo(() => prepareJson(value, maskKeys), [value, maskKeys]);
  const [depth, change] = useState(defaultDepth);
  return <section data-slot="json-viewer" className="grid min-w-0 grid-cols-1 gap-2">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-headline-medium text-text-primary">{label}</h3>
      <div className="flex flex-wrap items-center gap-1">
        {data.valid && <Button variant="secondary" size="small" onClick={() => change(depth === 0 ? 12 : 0)}>
          {t(depth === 0 ? "Expand" : "Collapse")}</Button>}
        {copyable && data.text && <CopyButton value={data.text} />}
      </div>
    </header>
    {!data.valid && <Banner tone="warning">{t("Invalid JSON")}</Banner>}
    {!!data.text && <div dir="ltr" className="min-w-0 rounded-[var(--fanoquench-ui-panel-radius,var(--radius-xl))] bg-background-secondary-default p-3 text-start text-body-2-regular text-text-primary">
      {data.valid ? <JsonNode key={depth} value={data.value} depth={0} expand={depth} /> :
        <pre className="whitespace-pre-wrap wrap-anywhere">{data.text}</pre>}
    </div>}
  </section>;
}

export type TimelineEvent = {
  id: string;
  title: string;
  time: string;
  type?: string;
  detail?: ReactNode;
};

export function Timeline({ events }: { events: readonly TimelineEvent[] }) {
  return <ol data-slot="timeline" className="min-w-0 ps-1">
    {events.map(event => <li key={event.id} className="relative grid min-w-0 grid-cols-1 gap-1 border-s border-separator-border ps-4 pb-4 last:border-transparent last:pb-0">
      <span aria-hidden className="absolute -start-1 top-1.5 size-2 rounded-full bg-accent-500" />
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="wrap-anywhere text-body-medium text-text-primary">{event.title}</span>
        {event.type && <StatusTag>{event.type}</StatusTag>}
        <bdi className="text-body-2-regular text-text-tertiary">{event.time}</bdi>
      </div>
      {event.detail && <div className="min-w-0 wrap-anywhere text-body-2-regular text-text-secondary">{event.detail}</div>}
    </li>)}
  </ol>;
}

export interface LogDetailProps extends Omit<DetailPanelProps, "children"> {
  /** Summary fields followed by any caller-supplied sections. */
  items?: NonNullable<DetailPanelProps["groups"]>[number]["items"];
  request?: unknown;
  response?: unknown;
  /** Extra sensitive keys in addition to the standard log fields. */
  maskKeys?: readonly string[];
  events?: readonly TimelineEvent[];
  copyable?: boolean;
}

export function LogDetail({ items, groups = [], request, response, maskKeys, events, copyable, ...panel }: LogDetailProps) {
  const t = useTranslate();
  const keys = useMemo(() => maskKeys ? [...logMask, ...maskKeys] : logMask, [maskKeys]);
  const sections = items?.length ? [{ title: t("Basic information"), items }, ...groups] : groups;
  return <DetailPanel {...panel} groups={sections}>
    {request !== undefined && <JsonViewer label={t("Request parameters")} value={request} maskKeys={keys} copyable={copyable} />}
    {response !== undefined && <JsonViewer label={t("Response body")} value={response} maskKeys={keys} copyable={copyable} />}
    {!!events?.length && <><h3 className="text-headline-medium text-text-primary">{t("Event history")}</h3>
      <Timeline events={events} /></>}
  </DetailPanel>;
}
