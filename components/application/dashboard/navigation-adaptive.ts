"use client";

import { useEffect, useState } from "react";
import { useAdaptiveLayout } from "@/components/foundations/appearance/adaptive";

// The demo frame and the public dashboard share geometry. Only the host may
// set --fanoquench-ui-sidebar-width to override the responsive default.
export const dashboardFrame = "relative grid w-full min-w-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-x-[var(--fq-page-gap,1.25rem)] gap-y-[min(.75rem,calc(var(--fq-page-gap,1.5rem)/2))] overflow-hidden bg-background-full p-[min(.75rem,calc(var(--fq-page-gap,1.5rem)/2))] lg:pe-[var(--fq-page-gap,1.25rem)]";
export const dashboardToolbar = "@container/toolbar flex min-h-[var(--fq-header-height,3rem)] min-w-0 flex-wrap items-center gap-x-2 rounded-[var(--fanoquench-ui-app-panel,var(--radius-2xl))] border border-border-button-default bg-background-primary-default px-2 py-0.5 sm:px-3";
export const dashboardSidebarWidth = "w-[var(--fanoquench-ui-sidebar-width,var(--fq-sidebar-width,260px))]";
export const dashboardStack = "flex w-full min-w-0 flex-col gap-[min(.75rem,calc(var(--fq-page-gap,1.25rem)/2))]";

// Manual expansion on a small laptop lasts for this visit to the small tier.
// Neither the responsive collapse nor its override writes the user's desktop
// preference. A controlled, read-only sidebar remains under host control.
export function useAdaptiveSidebar(
  enabled: boolean, collapsed: boolean | undefined, onChange: ((next: boolean) => void) | undefined,
) {
  const { autoCollapse } = useAdaptiveLayout();
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const uncontrolled = enabled && collapsed === undefined;
  const temporary = enabled && autoCollapse && (uncontrolled || !!onChange);
  useEffect(() => {
    if (!temporary) setExpanded(false);
  }, [temporary]);

  if (temporary) {
    return { collapsed: !expanded, onCollapsedChange: (next: boolean) => setExpanded(!next) };
  }
  if (uncontrolled) {
    return {
      collapsed: desktopCollapsed,
      onCollapsedChange(next: boolean) {
        setDesktopCollapsed(next);
        onChange?.(next);
      },
    };
  }
  return { collapsed, onCollapsedChange: onChange };
}
