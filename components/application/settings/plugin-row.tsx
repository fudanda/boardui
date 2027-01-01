"use client";

import type { ComponentType, ReactNode } from "react";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";

export type PluginTone = keyof typeof TILE_TONES;
export type PluginIdentity = {
  tone: PluginTone;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
};

const TILE_TONES = {
  blue: "bg-status-blue-background text-status-blue-text",
  purple: "bg-status-purple-background text-status-purple-text",
  lime: "bg-status-lime-background text-status-lime-text",
  orange: "bg-status-orange-background text-status-orange-text",
  cyan: "bg-status-cyan-background text-status-cyan-text",
  rose: "bg-status-rose-background text-status-rose-text",
  yellow: "bg-status-yellow-background text-status-yellow-text",
  neutral: "bg-background-tertiary-default text-foreground-icon-secondary",
};

/** 32px rounded icon tile in the plugin's tone. */
export function PluginTile({ plugin, muted = false, className }: { plugin: PluginIdentity; muted?: boolean; className?: string }) {
  const Icon = plugin.icon;
  return (
    <span
      aria-hidden
      className={cx(
        "flex size-8 shrink-0 items-center justify-center rounded-lg transition-opacity duration-150 ease",
        TILE_TONES[plugin.tone],
        muted && "opacity-50",
        className,
      )}
    >
      <Icon className="size-[18px] shrink-0" aria-hidden />
    </span>
  );
}

/** Shared by the installed-plugin settings, marketplace and enterprise catalog. */
export function PluginRowLayout({ plugin, enabled, name, metadata, status, badge, compact, children, wrap }: {
  plugin: PluginIdentity;
  enabled: boolean;
  name: ReactNode;
  metadata?: ReactNode;
  status?: ReactNode;
  badge?: ReactNode;
  compact?: ReactNode;
  children: ReactNode;
  wrap?: boolean;
}) {
  return (
    <div data-slot="plugin-row" className={cx("flex w-full items-center gap-3 border-b border-separator-border py-2.5 pe-2.5 last:border-b-0",
      wrap && "min-w-0 flex-wrap")}>
      <PluginTile plugin={plugin} muted={!enabled} className="hidden @xs:flex" />
      <div className={cx("flex min-w-0 flex-1 flex-col gap-0.5", wrap && "basis-48")}>
        <div className="flex min-w-0 flex-col @md:flex-row @md:flex-wrap @md:items-baseline @md:gap-x-2">
          <p className={cx(
            "min-w-0 text-body-medium [overflow-wrap:anywhere] transition-colors duration-150 ease",
            !wrap && "@md:truncate", enabled ? "text-text-primary" : "text-text-secondary"
          )}>{name}</p>
          {metadata && <p className={cx("min-w-0 text-body-2-regular text-text-tertiary", wrap ? "wrap-anywhere" : "truncate")}>{metadata}</p>}
        </div>
        {status && <div aria-live="polite" className="flex min-w-0 flex-col gap-0.5 text-body-2-regular">{status}</div>}
        {badge && <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1">{badge}</div>}
        {compact}
      </div>
      {children}
    </div>
  );
}

/** Centered block on the grey surface for a list with nothing to show. */
export function PluginsEmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  const localize = useTemplateCopy();
  return localize((
    <div className="flex w-full flex-col items-center gap-3 rounded-2xl bg-background-secondary-default px-6 py-8">
      <div className="flex max-w-full flex-col items-center gap-1 text-center">
        <p className="max-w-full text-body-medium text-text-primary [overflow-wrap:anywhere]">{title}</p>
        <p className="max-w-[360px] text-body-2-regular text-text-secondary">{description}</p>
      </div>
      {children && <div className="flex flex-wrap items-center justify-center gap-2">{children}</div>}
    </div>
  ));
}
