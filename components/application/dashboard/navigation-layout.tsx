"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RiArrowDownSLine, RiArrowRightSLine, RiLayoutLeftLine, RiMenuLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";
import { Drawer, DrawerHeader } from "@/components/base/drawer/drawer";
import { Dropdown, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import { SearchField } from "@/components/base/search-field/search-field";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { useDirection } from "@/components/foundations/direction/direction";
import { cx } from "@/utils/cx";
import type { DashboardNavItem } from "./dashboard-sidebar";
import { filterNavigation, navigationMode, resolveNavigation, type NavLayout } from "./navigation-model";

export type { NavLayout } from "./navigation-model";
export type NavigationItem = Pick<DashboardNavItem, "key" | "icon" | "label" | "href" | "badge">;
export type NavigationGroup = Pick<NavigationItem, "key" | "icon" | "label"> & {
  items: readonly NavigationItem[];
};

export interface NavigationLayoutProps {
  /** Two levels of navigation. Item keys must be unique across all groups. */
  groups: readonly NavigationGroup[];
  /** Controls the position of the primary and secondary navigation. */
  layout?: NavLayout;
  /** Route-driven selection. Omit for local state. */
  selectedKey?: string;
  defaultSelectedKey?: string;
  /** Called for a user selection. Items with an href also follow the link. */
  onSelect?: (item: NavigationItem) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Optional workspace identity shown beside the navigation. */
  brand?: ReactNode;
  headerActions?: ReactNode;
  /** Accessible name for assistive technology. */
  label?: string;
  /** Provide a bounded height here when the navigation needs its own scroll region. */
  className?: string;
  children: ReactNode | ((item: NavigationItem | undefined) => ReactNode);
}

type MenuState = {
  groups: readonly NavigationGroup[];
  active?: NavigationGroup;
  current?: string;
  choose: (item: NavigationItem) => void;
};

function ScrollArea({ children, className }: { children: ReactNode; className?: string }) {
  const fade = useScrollFade();
  return <div className={cx("relative min-h-0 min-w-0 flex-1", className)}>
    <div className="h-full overflow-y-auto overscroll-contain [scrollbar-width:thin]" onScroll={fade.onScroll}>
      {children}
    </div>
    <ScrollFade progress={fade.progress} />
  </div>;
}

const row = "flex h-auto min-h-9 min-w-0 items-center justify-start gap-2 rounded-(--bui-menu-item-radius) bg-transparent p-2 text-start text-body-medium text-text-secondary hover:bg-background-secondary-hover outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring [&>[data-slot=button-label]]:contents";

function Destination({ item, current, compact, choose }: Pick<MenuState, "current" | "choose"> & {
  item: NavigationItem; compact?: boolean;
}) {
  const selected = current === item.key;
  const Icon = item.icon;
  const props = {
    "data-slot": "sidebar-item",
    "aria-label": item.label,
    "aria-current": selected ? "page" as const : undefined,
    title: compact ? item.label : undefined,
    onClick: () => choose(item),
    className: cx(row, "w-full", compact && "justify-center",
      selected ? "bg-(--bui-solid) text-text-white shadow-nav-selected" : undefined),
    children: <>
      <Icon className="size-5 shrink-0" aria-hidden />
      {!compact && <span data-slot="sidebar-label" className="truncate">{item.label}</span>}
      {!compact && item.badge != null && <Counter className="ms-auto">{item.badge}</Counter>}
    </>,
  };
  return item.href ? <ButtonLink variant="ghost" href={item.href} {...props} /> : <Button variant="ghost" {...props} />;
}

function SectionMenu({ group, state, compact }: { group: NavigationGroup; state: MenuState; compact: boolean }) {
  const [open, setOpen] = useState(false);
  const direction = useDirection();
  const Icon = group.icon;
  return <Dropdown isOpen={open} onOpenChange={setOpen}>
    <DropdownTrigger aria-label={group.label}
      className={cx(row, compact && "w-full justify-center", state.active?.key === group.key
        ? "bg-background-secondary-default text-(--bui-emphasis)" : undefined)}>
      <span title={compact ? group.label : undefined}><Icon className="size-5 shrink-0" aria-hidden /></span>
      {!compact && <>{group.label}<RiArrowDownSLine aria-hidden className="size-4" /></>}
    </DropdownTrigger>
    <DropdownPopover aria-label={group.label} className="w-56" variant="compact"
      placement={!compact ? "bottom start" : direction === "rtl" ? "left top" : "right top"}>
      {group.items.map(item => <Destination key={item.key} item={item} current={state.current}
        choose={next => { setOpen(false); state.choose(next); }} />)}
    </DropdownPopover>
  </Dropdown>;
}

/** In split layouts each primary control leads to the first page of its section. */
function PrimaryNav({ state, mode, label }: { state: MenuState; mode: NavLayout; label: string }) {
  const rail = mode === "double";
  const nav = <nav aria-label={label} className={cx("flex min-w-0 gap-1 p-2",
    rail ? "flex-col items-center" : "flex-1 items-center overflow-x-auto [scrollbar-width:thin]")}>
    {state.groups.map(group => {
      if (mode === "horizontal") return <SectionMenu key={group.key} group={group} state={state} compact={false} />;
      const current = state.active?.key === group.key;
      const target = current ? group.items.find(item => item.key === state.current)! : group.items[0];
      const Icon = group.icon;
      const props = {
        "aria-label": group.label,
        "aria-current": current ? "true" as const : undefined,
        title: rail ? group.label : undefined,
        className: cx(row, "shrink-0", rail && "size-10 justify-center", current
          ? "bg-background-tertiary-default text-(--bui-emphasis)" : undefined),
        onClick: () => state.choose(target),
        children: <><Icon aria-hidden className="size-5 shrink-0" />{!rail && group.label}</>,
      };
      return target.href ? <ButtonLink key={group.key} variant="ghost" href={target.href} {...props} />
        : <Button key={group.key} variant="ghost" {...props} />;
    })}
  </nav>;
  return rail ? <ScrollArea className="w-14 flex-none border-e border-separator-border">{nav}</ScrollArea> : nav;
}

function SideMenu({ state, mode, compact, label }: { state: MenuState; mode: NavLayout; compact: boolean; label: string }) {
  const [query, search] = useState("");
  const [expanded, setExpanded] = useState(state.active?.key);
  const split = mode === "mixed" || mode === "double";
  const groups = split ? (state.active ? [state.active] : []) : state.groups;
  const matches = filterNavigation(groups, compact ? "" : query);
  const filtering = !!query.trim();
  return <nav aria-label={label} className="flex min-h-0 flex-1 flex-col gap-2">
    {!compact && <div className="px-3 pt-3">
      <SearchField size="small" shape="rounded" aria-label="Search navigation" placeholder="Search navigation"
        value={query} onChange={search} />
    </div>}
    <ScrollArea>
      <div className={cx("flex flex-col px-2 pb-3", compact ? "gap-1 pt-2" : "gap-2")}>
        {matches.map(group => {
          if (compact && !split) return <SectionMenu key={group.key} group={group} state={state} compact />;
          const Icon = group.icon;
          const expandable = mode === "vertical" && !filtering;
          const open = !expandable || group.key === expanded;
          return <div key={group.key} className="flex min-w-0 flex-col gap-1">
            {expandable ? <Button variant="ghost" aria-expanded={open} className={cx(row, "w-full")}
              onClick={() => setExpanded(open ? undefined : group.key)}>
              <Icon aria-hidden className="size-5 shrink-0" />
              <span className="truncate">{group.label}</span>
              <RiArrowRightSLine aria-hidden className={cx("ms-auto size-4 shrink-0", open ? "rotate-90" : "rtl:-scale-x-100")} />
            </Button> : !compact && mode !== "mixed" && <span className="px-2 pt-2 text-caption-1-semibold text-text-tertiary">{group.label}</span>}
            {open && <div className={cx("flex flex-col gap-1", expandable && "ms-4 border-s border-separator-border ps-2")}>
              {group.items.map(item => <Destination key={item.key} item={item} compact={compact}
                current={state.current} choose={item => { search(""); setExpanded(group.key); state.choose(item); }} />)}
            </div>}
          </div>;
        })}
        {!matches.length && <p role="status" className="p-2 text-body-2-regular text-text-secondary">No matching pages</p>}
      </div>
    </ScrollArea>
  </nav>;
}

export function NavigationLayout({
  groups, layout = "vertical", selectedKey, defaultSelectedKey, onSelect,
  collapsed, defaultCollapsed = false, onCollapsedChange, label = "Workspace navigation",
  brand, headerActions, className, children,
}: NavigationLayoutProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const [drawer, showDrawer] = useState(false);
  const [localKey, select] = useState(defaultSelectedKey);
  const [localCollapsed, fold] = useState(defaultCollapsed);
  const compact = collapsed ?? localCollapsed;
  const { available, active, selected } = resolveNavigation(groups, selectedKey ?? localKey);
  const { mode, split, top, side } = navigationMode(layout, narrow);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const small = entry.contentRect.width < 600;
      setNarrow(small);
      if (!small) showDrawer(false);
    });
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);
  const state: MenuState = {
    groups: available, active, current: selected?.key,
    choose(item) {
      if (selectedKey === undefined) select(item.key);
      showDrawer(false);
      onSelect?.(item);
    },
  };
  const menuLabel = split ? active?.label ?? label : label;
  const primary = <PrimaryNav mode={mode} state={state} label={label} />;
  const toggle = <Button variant="ghost" size="small" iconOnly leadingIcon={RiLayoutLeftLine}
    className="bg-transparent text-foreground-icon-secondary hover:bg-background-secondary-hover rtl:-scale-x-100" aria-label={compact ? "Expand navigation" : "Collapse navigation"}
    aria-expanded={!compact} onClick={() => {
      if (collapsed === undefined) fold(!compact);
      onCollapsedChange?.(!compact);
    }} />;

  return <div ref={frame} data-slot="navigation-layout" data-layout={layout} data-mode={narrow ? "drawer" : mode}
    className={cx("flex min-h-0 min-w-0 flex-col bg-background-primary-default text-text-primary", className)}>
    {top && <div className="flex shrink-0 items-center gap-3 border-b border-separator-border px-3">
      {brand}{primary}{headerActions}
    </div>}
    <div className="flex min-h-0 flex-1">
      {mode === "double" && primary}
      {side && <aside className={cx("flex shrink-0 flex-col border-e border-separator-border", compact ? "w-14" : "w-56")}>
        <div className={cx("flex h-14 shrink-0 items-center gap-2 border-b border-separator-border px-3",
          compact ? "justify-center" : "justify-between")}>
          {!compact && (top ? <span className="truncate text-headline-medium">{active?.label}</span> : brand)}
          {toggle}
        </div>
        <SideMenu key={[mode, active?.key, compact].join(":")} mode={mode} label={menuLabel} state={state} compact={compact} />
      </aside>}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-separator-border px-3">
          {narrow && <Button iconOnly size="small" variant="ghost" leadingIcon={RiMenuLine} className="bg-transparent text-foreground-icon-secondary hover:bg-background-secondary-hover"
            aria-expanded={drawer} aria-label={"Open " + label} onClick={() => showDrawer(true)} />}
          {active && <span className="shrink truncate text-body-regular text-text-tertiary">{active.label}</span>}
          {active && <RiArrowRightSLine aria-hidden className="size-4 shrink-0 text-foreground-icon-tertiary rtl:-scale-x-100" />}
          <span className="min-w-0 flex-1 truncate text-body-medium">{selected?.label}</span>
          {!top && headerActions}
        </div>
        <ScrollArea>{typeof children === "function" ? children(selected) : children}</ScrollArea>
      </div>
    </div>
    {narrow && <Drawer placement="start" size="sm" isOpen={drawer} onOpenChange={showDrawer}>
      <DrawerHeader title={label} />
      <SideMenu key={mode + active?.key} mode={mode} label={label} state={state} compact={false} />
    </Drawer>}
  </div>;
}
