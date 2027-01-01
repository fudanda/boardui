"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { RiArrowDownSLine, RiArrowRightSLine, RiMenuLine } from "@remixicon/react";
import { NavigationLink as Link } from "@/components/foundations/navigation/navigation-host";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { Button } from "@/components/base/buttons/button";
import { Drawer, DrawerHeader } from "@/components/base/drawer/drawer";
import { Dropdown, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { cx } from "@/utils/cx";
import { WorkspaceSidebar, DashboardSidebarMenu, type DashboardNavItem, type DashboardNavTab } from "./navigation-menu";
import { destinations, navigationMode, resolveNavigation, sidebarContent, workspaceSidebar, type NavigationGroup, type NavLayout } from "./navigation-model";
import { navigationFocusSource, restoreNavigationFocus } from "./navigation-focus";

export type { NavLayout, NavigationGroup } from "./navigation-model";
export type NavigationItem = DashboardNavItem;

export interface NavigationLayoutProps {
  /** Sidebar tabs, including optional sections and folders. Destination keys must be unique. */
  groups: readonly NavigationGroup[];
  /** Controls the position of the primary and secondary navigation. */
  layout?: NavLayout;
  /** Route-driven selection. Omit for local state. */
  selectedKey?: string | null;
  defaultSelectedKey?: string;
  /** Return true to handle navigation in the host, including a pending leave guard. */
  onSelect?: (item: NavigationItem) => boolean | void;
  workspace?: boolean;
  toolbar?: ReactNode;
  contentHeader?: ReactNode;
  fullscreen?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Optional workspace identity shown beside the navigation. */
  brand?: ReactNode;
  sidebarBrand?: ReactNode;
  /** Optional destination for Support within these groups. */
  supportItemKey?: string;
  /** Route map for the native team menu. Pass an empty map for an isolated preview. */
  teamMenuLinks?: Partial<Record<string, string>>;
  headerActions?: ReactNode;
  /** Accessible name for assistive technology. */
  label?: string;
  /** Provide a bounded height here when the navigation needs its own scroll region. */
  className?: string;
  children: ReactNode | ((item: NavigationItem | undefined) => ReactNode);
}

type MenuState = {
  groups: DashboardNavTab[];
  active?: DashboardNavTab;
  selected?: NavigationItem;
  choose: (key: string) => boolean;
};

export function ScrollArea({ children, className }: { children: ReactNode; className?: string }) {
  const fade = useScrollFade();
  return <div className={cx("relative min-h-0 min-w-0 flex-1", className)}>
    <div className="h-full overflow-y-auto overscroll-contain [scrollbar-width:thin]" onScroll={fade.onScroll}>
      {children}
    </div>
    <ScrollFade progress={fade.progress} />
  </div>;
}

const row = "flex h-auto whitespace-nowrap min-h-9 min-w-0 items-center justify-start gap-2 rounded-(--fanoquench-ui-menu-item-radius) bg-transparent p-2 text-start text-body-medium text-text-secondary hover:bg-background-secondary-hover outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring [&>[data-slot=button-label]]:contents";

function SectionMenu({ group, state }: { group: DashboardNavTab; state: MenuState }) {
  const [open, setOpen] = useState(false);
  const Icon = group.icon;
  return <Dropdown isOpen={open} onOpenChange={setOpen}>
    <DropdownTrigger aria-label={group.label} aria-current={state.active?.key === group.key ? "true" : undefined}
      className={cx(row, "shrink-0", state.active?.key === group.key && "bg-background-secondary-default text-(--fanoquench-ui-emphasis)")}>
      <Icon className="size-5 shrink-0 @max-[78rem]/toolbar:hidden" aria-hidden />
      {group.label}<RiArrowDownSLine aria-hidden className="size-4 @max-[65rem]/toolbar:hidden" />
    </DropdownTrigger>
    <DropdownPopover aria-label={group.label} className="w-[260px]" placement="bottom start">
      <ScrollArea className="flex-auto">
        <div className="flex max-h-80 flex-col gap-1 pe-1 [&>*]:shrink-0">
          <DashboardSidebarMenu items={group.items} sections={group.sections} selected={state.selected?.key}
            onItemSelect={key => { setOpen(false); return state.choose(key); }} />
        </div>
      </ScrollArea>
    </DropdownPopover>
  </Dropdown>;
}

/** In split layouts each primary control leads to the first page of its section. */
export function PrimaryNav({ state, mode, label }: { state: MenuState; mode: NavLayout; label: string }) {
  const rail = mode === "double";
  const nav = <nav data-navigation-desktop="" aria-label={label} className={cx("flex min-w-0 gap-1 p-2",
    rail ? "flex-col items-center" : "flex-1 items-center overflow-x-auto [scrollbar-width:thin]")}>
    {state.groups.map(group => {
      if (mode === "horizontal") return <SectionMenu key={group.key} group={group} state={state} />;
      const current = state.active?.key === group.key;
      const target = current && state.selected ? state.selected : destinations(group)[0];
      const Icon = group.icon;
      const props = {
        "aria-label": group.label,
        "aria-current": current ? "true" as const : undefined,
        title: rail ? group.label : undefined,
        className: cx(row, "shrink-0", rail && "size-10 justify-center", current
          ? "bg-background-tertiary-default text-(--fanoquench-ui-emphasis)" : undefined),
        onClick: (event: React.MouseEvent) => { if (state.choose(target.key)) event.preventDefault(); },
        children: <><Icon aria-hidden className="size-5 shrink-0 @max-[64rem]/toolbar:hidden" />{!rail && group.label}</>,
      };
      return target.href ? <Link key={group.key} href={target.href} {...props} />
        : <Button key={group.key} variant="ghost" {...props} />;
    })}
  </nav>;
  return rail ? <ScrollArea className="w-14 flex-none border-e border-separator-border">{nav}</ScrollArea> : nav;
}

export function NavigationFrame({
  Sidebar = WorkspaceSidebar, horizontalActions, dashboard, compactBrand,
  groups, layout = "vertical", selectedKey, defaultSelectedKey, onSelect,
  collapsed, defaultCollapsed = false, onCollapsedChange, label = "Workspace navigation",
  brand, sidebarBrand, headerActions, className, children, teamMenuLinks, supportItemKey, workspace, toolbar, contentHeader, fullscreen,
}: NavigationLayoutProps & { Sidebar?: typeof WorkspaceSidebar; horizontalActions?: ReactNode;
  dashboard?: boolean; compactBrand?: ReactNode }) {
  const t = useTranslate();
  const frame = useRef<HTMLDivElement>(null);
  const drawerId = useId();
  const pendingFocus = useRef<Element | null>(null);
  const [narrow, setNarrow] = useState(false);
  const [drawer, showDrawer] = useState(false);
  const [localKey, select] = useState(defaultSelectedKey);
  const [localCollapsed, fold] = useState(defaultCollapsed);
  const compact = collapsed ?? localCollapsed;
  const { available, pages, active, selected: resolved } = resolveNavigation(groups, selectedKey ?? localKey);
  const selected = selectedKey === null ? undefined : resolved;
  const { mode, top, side } = navigationMode(layout, narrow);
  useEffect(() => {
    const root = frame.current!;
    const observer = new ResizeObserver(([entry]) => {
      const small = dashboard
        ? (entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width) < 1024
        : entry.contentRect.width < 600;
      pendingFocus.current = small !== (root.dataset.mode === "drawer")
        ? navigationFocusSource(root, drawerId, small) : null;
      setNarrow(small);
      if (!small) showDrawer(false);
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [drawerId, dashboard]);
  useLayoutEffect(() => {
    const previous = pendingFocus.current;
    pendingFocus.current = null;
    if (!previous) return;
    // Let the modal focus scope release its inert background before focusing.
    const root = frame.current!;
    const id = requestAnimationFrame(() => restoreNavigationFocus(root, previous, narrow));
    return () => cancelAnimationFrame(id);
  }, [narrow]);
  const state: MenuState = {
    groups: available, active, selected,
    choose(key) {
      const item = pages.get(key);
      if (!item) return false;
      if (selectedKey === undefined) select(key);
      showDrawer(false);
      return onSelect?.(item) === true || !item.href;
    },
  };
  const primary = <PrimaryNav mode={mode} state={state} label={label} />;
  const support = supportItemKey ? pages.get(supportItemKey) : undefined;
  const sidebar = <Sidebar
    key={mode}
    {...(workspace ? workspaceSidebar(available, active, mode) : sidebarContent(available, active, mode))}
    menuHeader={workspace ? (!narrow && compact ? (mode === "double" ? null : compactBrand) : sidebarBrand) ?? null : undefined}
    label={label}
    selected={selected?.key ?? ""}
    teamMenuLinks={teamMenuLinks}
    onItemSelect={state.choose}
    supportHref={support ? support.href ?? "#" : undefined}
    onSupportSelect={support ? () => state.choose(support.key) : undefined}
    collapsed={!narrow && compact}
    onCollapsedChange={next => {
      if (collapsed === undefined) fold(next);
      onCollapsedChange?.(next);
    }}
    searchShortcut={false}
    mobile={narrow}
    flat={narrow}
    className={narrow ? "min-h-0 w-full flex-1" : dashboard && !top ? "row-span-full" : undefined}
    onClose={() => showDrawer(false)}
  />;

  const mobile = narrow && <Button data-navigation-toggle="mobile" iconOnly size={dashboard ? "medium" : "small"}
    variant="ghost" leadingIcon={RiMenuLine} className="bg-transparent text-foreground-icon-secondary hover:bg-background-secondary-hover"
    aria-expanded={drawer} aria-haspopup="dialog" aria-label={workspace ? t("Open navigation") : "Open " + label}
    onClick={() => showDrawer(true)} />;
  const drawerPanel = narrow && <Drawer data-navigation-owner={drawerId} placement="start" size="sm" aria-label={label}
    isOpen={drawer} onOpenChange={showDrawer}>
    <DrawerHeader title={label} closeLabel={workspace ? t("Close navigation") : "Close sidebar"} />
    {sidebar}
  </Drawer>;
  const content = typeof children === "function" ? children(selected) : children;
  if (dashboard) return <div ref={frame} data-slot="navigation-layout" data-layout={layout} data-mode={narrow ? "drawer" : mode}
    className={cx("relative grid w-full min-w-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-3 overflow-hidden bg-background-full p-3 text-text-primary lg:gap-x-5 lg:pe-5",
      side && !fullscreen && (mode === "double" ? "grid-cols-[auto_auto_minmax(0,1fr)]" : "grid-cols-[auto_minmax(0,1fr)]"),
      fullscreen && "grid-rows-[minmax(0,1fr)]", className)}>
    {!fullscreen && mode === "double" && <div className="row-span-full flex min-h-0 flex-col items-center gap-2 border-e border-separator-border pt-2 [&>div]:border-0">
      {compactBrand}{primary}
    </div>}
    {!fullscreen && side && <div data-navigation-desktop="" className={cx("min-h-0", !top && "row-span-full")}>{sidebar}</div>}
    {!fullscreen && <header data-slot="navigation-toolbar" className={cx(
      "@container/toolbar flex min-h-12 min-w-0 flex-wrap items-center gap-x-2 rounded-[var(--fanoquench-ui-app-panel,var(--radius-2xl))] border border-border-button-default bg-background-primary-default px-2 py-1.5 sm:px-3",
      top && "col-span-full row-start-1")}>
      {mobile}
      {top && <>{brand}{primary}</>}
      {toolbar}
    </header>}
    <div className="flex min-h-0 min-w-0 flex-col gap-2.5">{contentHeader}{content}</div>
    {drawerPanel}
  </div>;

  return <div ref={frame} data-slot="navigation-layout" data-layout={layout} data-mode={narrow ? "drawer" : mode}
    className={cx("flex min-h-0 min-w-0 flex-col bg-background-primary-default text-text-primary", className)}>
    {top && !fullscreen && <div className="@container/toolbar flex shrink-0 items-center gap-3 border-b border-separator-border px-3">
      {brand}{primary}
      {!workspace && mode === "horizontal" && <div className="flex items-center gap-4 pe-1.5">
        {horizontalActions}
      </div>}
      {headerActions}
    </div>}
    <div className="flex min-h-0 flex-1">
      {!fullscreen && mode === "double" && primary}
      {!fullscreen && side && <div data-navigation-desktop="" className="flex min-h-0 shrink-0 p-3 pe-0">{sidebar}</div>}
      <div className="flex min-w-0 flex-1 flex-col">
        {!fullscreen && <div data-slot="navigation-toolbar" className="flex min-h-14 shrink-0 flex-wrap items-center gap-2 border-b border-separator-border px-3 py-2">
          {mobile}
          {toolbar ?? <>
          {active && <span className="shrink truncate text-body-regular text-text-tertiary">{active.label}</span>}
          {active && <RiArrowRightSLine aria-hidden className="size-4 shrink-0 text-foreground-icon-tertiary rtl:-scale-x-100" />}
          <span className="min-w-0 flex-1 truncate text-body-medium">{selected?.label}</span>
          {!top && headerActions}
          </>}
        </div>}
        {contentHeader}
        <ScrollArea>{content}</ScrollArea>
      </div>
    </div>
    {drawerPanel}
  </div>;
}
