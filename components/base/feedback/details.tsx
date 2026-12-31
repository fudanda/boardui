"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button as AriaButton, useLocale } from "react-aria-components";
import { RiCheckLine, RiFileCopyLine, RiErrorWarningLine } from "@remixicon/react";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Dropdown, DropdownTrigger, DropdownPopover } from "@/components/base/dropdown/dropdown";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";

export function CopyButton({ value, label }: { value: string; label?: string }) {
  const t = useTranslate();
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "failed">("idle");
  useEffect(() => {
    if (status === "idle" || status === "busy") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2400);
    return () => window.clearTimeout(timer);
  }, [status]);
  return <Button size="small" variant="secondary" pending={status === "busy"}
    leadingIcon={status === "done" ? RiCheckLine : status === "failed" ? RiErrorWarningLine : RiFileCopyLine}
    onClick={async () => {
      setStatus("busy");
      try {
        await navigator.clipboard.writeText(value);
        setStatus("done");
      } catch {
        setStatus("failed");
      }
    }}>
    <span aria-live="polite">{status === "failed" ? t("Select text to copy") : status === "done" ? t("Copied") : label ?? t("Copy")}</span>
  </Button>;
}

export function EllipsisText({ children, lines = 1 }: { children: string; lines?: number }) {
  return <TooltipTrigger>
    <AriaButton className="block min-w-0 max-w-full rounded text-start outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
      <span className={lines > 1 ? "line-clamp-2 wrap-anywhere whitespace-normal" : "block truncate"}
        style={lines > 1 ? { WebkitLineClamp: lines } : undefined}>{children}</span>
    </AriaButton>
    <Tooltip className="max-w-xs wrap-anywhere">{children}</Tooltip>
  </TooltipTrigger>;
}

export function StatusTag({ color = "soft", icon: Icon, children }: {
  color?: ChipColor; icon?: typeof RiCheckLine; children: ReactNode;
}) {
  return <Chip variant="caption" color={color} className="gap-1">
    {Icon && <Icon aria-hidden className="size-3.5" />}{children}
  </Chip>;
}

export function OverflowTagList({ tags }: { tags: readonly string[] }) {
  const t = useTranslate();
  const measure = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  useLayoutEffect(() => {
    const el = measure.current!;
    const update = () => {
      const widths = Array.from(el.children, child => child.getBoundingClientRect().width);
      const reserve = widths.pop() ?? 0;
      const gap = parseFloat(getComputedStyle(el).columnGap);
      let left = el.clientWidth;
      const limit = widths.findIndex((width, i) => {
        left -= width;
        if (left < (i === widths.length - 1 ? 0 : gap + reserve)) return true;
        left -= gap;
        return false;
      });
      setCount(limit < 0 ? widths.length : limit);
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    update();
    return () => observer.disconnect();
  }, [tags]);
  const chips = tags.map((tag, i) => <StatusTag key={i}>{tag}</StatusTag>);
  const more = t("More tags");
  return <div className="relative flex min-w-0 items-center gap-1">
    <div aria-hidden ref={measure} className="invisible absolute inset-x-0 flex gap-1 overflow-hidden *:shrink-0">
      {chips}<StatusTag>+{tags.length}</StatusTag>
    </div>
    {chips.slice(0, count)}
    {count < tags.length && <Dropdown>
      <DropdownTrigger aria-label={more}><StatusTag>+{tags.length - count}</StatusTag></DropdownTrigger>
      <DropdownPopover aria-label={more}><div className="flex flex-wrap gap-1">{chips.slice(count)}</div></DropdownPopover>
    </Dropdown>}
  </div>;
}

export function Descriptions({ items }: { items: readonly { label: string; value: ReactNode; full?: boolean }[] }) {
  return <dl className="@container grid min-w-0 grid-cols-2 gap-4">
    {items.map(item => <div key={item.label} className={cx("col-span-full grid min-w-0 gap-1", !item.full && "@md:col-span-1")}>
      <dt className="text-body-2-regular text-text-secondary">{item.label}</dt>
      <dd className="text-body-medium wrap-anywhere text-text-primary">{item.value ?? "—"}</dd>
    </div>)}
  </dl>;
}

export function DateTimeText({ value, timeZone, relativeTo }: {
  value?: Date | string | number | null; timeZone?: string; relativeTo?: number;
}) {
  const { locale } = useLocale();
  const date = value == null ? null : new Date(value);
  if (!date || isNaN(date.valueOf())) return <>—</>;
  const text = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone }).format(date);
  const seconds = relativeTo == null ? null : (date.getTime() - relativeTo) / 1000;
  const unit = seconds == null || Math.abs(seconds) < 60 ? "second" : Math.abs(seconds) < 3600 ? "minute" : Math.abs(seconds) < 86400 ? "hour" : "day";
  return <time dateTime={date.toISOString()} title={text}>
    {seconds == null ? text : new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
      Math.round(seconds / { second: 1, minute: 60, hour: 3600, day: 86400 }[unit]), unit)}
  </time>;
}
