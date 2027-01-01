"use client";

import { useAdaptiveSidebar } from "@/components/application/dashboard/navigation-adaptive";

import type { ReactNode } from "react";
import { RiMenuFoldLine, RiMenuUnfoldLine } from "@remixicon/react";
import { NavigationFrame, type NavigationLayoutProps } from "@/components/application/dashboard/navigation-frame";
import { Button } from "@/components/base/buttons/button";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { cx } from "@/utils/cx";
import type { WorkspacePreferences } from "./model";

export type AppShellProps = Pick<NavigationLayoutProps, "groups" | "selectedKey" | "onSelect" | "layout" | "children" |
  "brand" | "sidebarBrand" | "headerActions" | "label" | "className" | "collapsed" | "onCollapsedChange" | "fullscreen"> & {
  account?: ReactNode;
  notifications?: ReactNode;
  breadcrumb?: ReactNode;
  tabs?: ReactNode;
  progress?: ReactNode;
  density?: WorkspacePreferences["density"];
  chrome?: "dashboard";
  compactBrand?: ReactNode;
};

export function AppShell({ account, brand, notifications, breadcrumb, tabs, progress, headerActions, className,
  density = "comfortable", label, collapsed: preferred, onCollapsedChange: onChange, chrome, compactBrand, ...options }: AppShellProps) {
  const t = useTranslate();
  const dashboard = chrome === "dashboard";
  const { collapsed, onCollapsedChange } = useAdaptiveSidebar(dashboard, preferred, onChange);
  const top = options.layout === "mixed" || options.layout === "horizontal";
  return <NavigationFrame {...options} workspace label={label ?? t("Workspace navigation")}
    dashboard={dashboard} brand={dashboard ? brand : undefined} compactBrand={compactBrand}
    collapsed={collapsed} onCollapsedChange={onCollapsedChange}
    className={cx("group/shell h-full overflow-hidden", className)}
    toolbar={<>
      {onCollapsedChange && options.layout !== "horizontal" &&
        <Button data-navigation-toggle="desktop" size={dashboard ? "medium" : "small"} variant="ghost" iconOnly className="bg-transparent text-foreground-icon-secondary hover:bg-background-secondary-hover group-data-[mode=drawer]/shell:hidden rtl:-scale-x-100"
          aria-label={t(collapsed ? "Expand sidebar" : "Collapse sidebar")} leadingIcon={collapsed ? RiMenuUnfoldLine : RiMenuFoldLine}
          onClick={() => onCollapsedChange(!collapsed)} />}
      {!dashboard && brand}
      {(!dashboard || !top || breadcrumb) && <div data-slot="workspace-breadcrumb" className={cx("min-w-0 flex-1", dashboard && "hidden overflow-hidden sm:block",
        dashboard && top && "order-last basis-full pb-1")}>{breadcrumb}</div>}
      <div className={cx("ms-auto flex min-w-0 flex-wrap items-center justify-end gap-1", dashboard && "gap-0.5 sm:gap-1")}>{headerActions}{notifications}{account}</div>
    </>}
    contentHeader={<>{tabs}{progress}</>}>
    {item => <div data-slot="workspace-content" data-density={density} className={dashboard ? "min-h-0 min-w-0 flex-1" : cx("min-h-full min-w-0 bg-background-full",
      density === "compact" ? "p-2" : "p-4 sm:p-6")}>
      {typeof options.children === "function" ? options.children(item) : options.children}
    </div>}
  </NavigationFrame>;
}
