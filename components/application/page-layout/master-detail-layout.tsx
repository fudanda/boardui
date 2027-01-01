"use client";

import { useAdaptiveLayout } from "@/components/foundations/appearance/adaptive";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { RiArrowLeftLine, RiArrowLeftRightLine, RiRestartLine, RiSidebarFoldLine, RiSidebarUnfoldLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { SplitPane, type SplitPaneProps } from "./split-pane";
import { readLayout, type PaneLayout } from "./model";

export type { PaneLayout };

const iconClass = "bg-transparent text-foreground-icon-secondary hover:bg-background-secondary-hover";

export interface MasterDetailLayoutProps extends Pick<SplitPaneProps, "defaultWidth" | "minWidth" | "maxWidth" | "secondaryMinWidth" | "onCompactChange"> {
  /** Stable selection owned by the host, even when the list is filtered. */
  selectedKey: string | null;
  onSelectionChange: (key: string) => void;
  compactDetailOpen?: boolean;
  /** Start a preselected directory on the detail panel, preserving the way back to the list. */
  defaultCompactDetailOpen?: boolean;
  compactBackLabel?: string;
  /** Temporarily omit an empty filter pane without overwriting the persisted split layout. */
  hideMaster?: boolean;
  onBackToList?: () => void;
  /** Call select to open a record, including when reselecting it on mobile. */
  master: (select: (key: string) => void) => ReactNode;
  detailTitle: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
  /** Scope to a user, workspace and page. Omit to keep layout in memory. */
  preferenceKey?: string;
  layout?: PaneLayout;
  onLayoutChange?: (layout: PaneLayout) => void;
  className?: string;
}

export function MasterDetailLayout({
  selectedKey, onSelectionChange, master, detailTitle, children, actions, preferenceKey, layout, onLayoutChange,
  defaultCompactDetailOpen = false, compactBackLabel, hideMaster = false,
  compactDetailOpen, onBackToList, defaultWidth: preferredWidth, secondaryMinWidth = 480, ...rest
}: MasterDetailLayoutProps) {
  const { panelWidth } = useAdaptiveLayout();
  const defaultWidth = preferredWidth ?? panelWidth;
  const t = useTranslate();
  const controlled = layout !== undefined;
  const storedKey = !controlled && preferenceKey ? "fanoquench-ui:panes:v1:" + preferenceKey : undefined;
  const defaults: PaneLayout = { width: defaultWidth, position: "start", collapsed: false };
  // A missing width follows the viewport. Swapping or hiding a panel must not freeze its current width.
  const [local, setLocal] = useState<Partial<PaneLayout>>({});
  useLayoutEffect(() => {
    if (controlled) return;
    try {
      const initial = readLayout(storedKey ? localStorage.getItem(storedKey) : null,
        { width: 0, position: "start", collapsed: false });
      setLocal({ ...initial, width: initial.width || undefined });
    } catch {
      setLocal({});
    }
  }, [storedKey, controlled]);
  const value = layout ?? { ...defaults, ...local, width: local.width ?? defaultWidth };
  function update(next: PaneLayout, preferred: number | null = local.width ?? null) {
    const saved = { ...next, width: preferred ?? undefined };
    if (!layout) setLocal(saved);
    onLayoutChange?.(next);
    if (storedKey) {
      try { localStorage.setItem(storedKey, JSON.stringify(saved)); } catch { /* Keep the in-memory layout. */ }
    }
  }

  const [opened, setOpened] = useState(defaultCompactDetailOpen);
  const list = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const mobileDetail = hideMaster || ((compactDetailOpen ?? opened) && selectedKey !== null);
  const pendingFocus = useRef<"detail" | "list" | null>(null);
  useLayoutEffect(() => {
    if (pendingFocus.current === "detail") back.current?.focus();
    if (pendingFocus.current === "list" && list.current) {
      const item = list.current.querySelector<HTMLElement>('[aria-current="true"]');
      (item ?? list.current).focus({ preventScroll: true });
      item?.scrollIntoView({ block: "nearest" });
    }
    pendingFocus.current = null;
  }, [mobileDetail, selectedKey]);
  const select = (id: string) => {
    pendingFocus.current = "detail";
    if (compactDetailOpen === undefined) setOpened(true);
    onSelectionChange(id);
  };
  const reversed = value.position === "end";
  const toggleLabel = t(value.collapsed ? "Show list" : "Hide list");
  return <SplitPane {...rest} {...value} collapsed={hideMaster || value.collapsed} defaultWidth={defaultWidth} secondaryMinWidth={secondaryMinWidth} compactPane={mobileDetail ? "secondary" : "primary"}
    onWidthChange={width => update({ ...value, width }, width)}
    primary={<div ref={list} tabIndex={-1} className="h-full outline-none">{master(select)}</div>}
    secondary={compact => (
      <section data-slot="detail-panel" className="flex h-full min-w-0 flex-col overflow-hidden rounded-[var(--fanoquench-ui-panel-radius,var(--radius-3xl))] border border-border-button-default bg-background-primary-default">
        {(!hideMaster || actions) && <header className="flex flex-wrap items-center gap-2 border-b border-separator-border px-3 py-1.5">
          {hideMaster ? null : compact ? <Button size="small" variant="ghost" ref={back} leadingIcon={RiArrowLeftLine}
            onClick={() => {
              pendingFocus.current = "list";
              if (onBackToList) onBackToList();
              else setOpened(false);
            }}>{compactBackLabel ?? t("Back to list")}</Button> :
            <Button size="small" variant="ghost" className={iconClass} iconOnly title={toggleLabel} aria-label={toggleLabel}
              leadingIcon={value.collapsed !== reversed ? RiSidebarUnfoldLine : RiSidebarFoldLine}
              aria-expanded={!value.collapsed} onClick={() => update({ ...value, collapsed: !value.collapsed })} />}
          <h2 className="min-w-0 flex-1 wrap-anywhere text-headline-medium text-text-primary">{detailTitle}</h2>
          <div className="ms-auto flex max-w-full flex-wrap items-center gap-1">
            {actions}
            {!compact && !hideMaster && <>
              <Button size="small" variant="ghost" className={iconClass} iconOnly leadingIcon={RiArrowLeftRightLine} title={t("Swap panels")}
                aria-label={t("Swap panels")} aria-pressed={reversed} disabled={value.collapsed}
                onClick={() => update({ ...value, position: reversed ? "start" : "end" })} />
              <Button size="small" variant="ghost" className={iconClass} iconOnly leadingIcon={RiRestartLine} title={t("Reset layout")}
                aria-label={t("Reset layout")} onClick={() => update(defaults, null)} />
            </>}
          </div>
        </header>}
        {/* Keep the opener visible if the viewport narrows while a detail dialog is active. */}
        <div className="min-h-0 flex-1" onFocusCapture={() => setOpened(true)}>{children}</div>
      </section>
    )} />;
}
