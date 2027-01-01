"use client";

import { dashboardSidebarWidth } from "@/components/application/dashboard/navigation-adaptive";

import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";

import { createContext, useContext, useId, useState, useEffect, useLayoutEffect, useRef, type ComponentType, type ReactNode } from "react";
import { RiArrowDownSLine } from "@remixicon/react";
import { NavigationLink as Link } from "@/components/foundations/navigation/navigation-host";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { Counter } from "@/components/base/badges/counter";
import { cx } from "@/utils/cx";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
export type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

/**
 * Collapsible text/badge slot: blurs + fades + shrinks away when the rail
 * closes, and blurs back in on expand. The icons/rows themselves stay pinned in
 * place — only these label/badge slots animate — so nothing jumps to center.
 */
export function Collapsible({ collapsed, children, className }: { collapsed: boolean; children: ReactNode; className?: string }) {
  const localize = useTemplateCopy();
  return localize((
    <span
      className={cx(
        "flex min-w-0 items-center overflow-hidden transition-[max-width,opacity,filter] duration-300 ease-in-out",
        // Expanded, the cap is the row itself: a fixed cap (it was 160px)
        // clipped any label wider than it, "Components and Blocks" included.
        collapsed ? "max-w-0 opacity-0 blur-[3px]" : "max-w-full opacity-100 blur-0",
        className,
      )}
    >
      {children}
    </span>
  ));
}

export function NavItem({
  icon: Icon,
  label,
  badge,
  isSelected = false,
  collapsed = false,
  href = "#",
  onClick,
}: {
  icon: IconComponent;
  label: string;
  badge?: ReactNode;
  isSelected?: boolean;
  collapsed?: boolean;
  href?: string;
  /** Action rows (e.g. Settings → modal) intercept the navigation. */
  onClick?: () => boolean | void;
}) {
  const localize = useTemplateCopy();
  return localize((
    <Link
      href={href}
      onClick={
        onClick
          ? (event) => {
              if (onClick() !== false || href === "#") event.preventDefault();
            }
          : undefined
      }
      data-slot="sidebar-item"
      aria-current={isSelected ? "page" : undefined}
      aria-label={label}
      title={collapsed ? label : undefined}
      className={cx(
        "flex items-center justify-between overflow-hidden rounded-(--fanoquench-ui-menu-item-radius) p-2",
        "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring",
        "transition-[width,background-color] duration-300 ease-in-out",
        collapsed ? "w-9" : "w-full",
        isSelected
          ? "bg-linear-to-b from-accent-500 to-accent-600 shadow-nav-selected"
          : "hover:bg-background-secondary-hover",
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Icon
          className={cx("size-5 shrink-0", isSelected ? "text-text-white" : "text-foreground-icon-secondary")}
          aria-hidden
        />
        <Collapsible collapsed={collapsed}>
          <span data-slot="sidebar-label"
            className={cx(
              "text-body-medium whitespace-nowrap",
              isSelected ? "text-text-white" : "text-text-secondary",
            )}
          >
            {label}
          </span>
        </Collapsible>
      </span>
      {badge && <Collapsible collapsed={collapsed}>{badge}</Collapsible>}
    </Link>
  ));
}

/** A row nested under another: a label and an optional trailing note, no icon. */
export interface DashboardNavSubItem {
  key: string;
  label: string;
  href?: string;
  /** A short trailing note, a thread's age for one ("34m"). */
  badge?: string;
  /** Marks the open one, which carries the hover fill. The sidebar's `selected` marks one by key too. */
  current?: boolean;
}

/** A primary navigation row or a folder containing nested links. */
export interface DashboardNavItem {
  key: string;
  label: string;
  icon: IconComponent;
  href?: string;
  badge?: string | number;
  /** Additional terms such as a parent group's name for Quick Search. */
  searchKeywords?: readonly string[];
  /** Rows nested under this one. The row then opens and closes them instead of navigating. */
  children?: DashboardNavSubItem[];
  /** The icon while the nested rows show, an open folder for a folder. */
  openIcon?: IconComponent;
  /** Whether the nested rows show at first. */
  defaultOpen?: boolean;
}

/** A titled group of rows under a tab's own rows. */
export interface DashboardNavSection {
  /** Render the section as a native expandable menu with this leading icon. */
  disclosureIcon?: IconComponent;
  key: string;
  title: string;
  items: DashboardNavItem[];
}

/** Kept as a name for callers that typed their `selected` prop; any key works. */
export type DashboardNavKey = string;

/**
 * A tab over the primary rows. With `tabs`, a row of them sits at the very top
 * of the sidebar: the open one shows its icon and label on a raised thumb, the
 * rest their icon, and the rows under Quick Search are the open tab's.
 */
export interface DashboardNavTab {
  key: string;
  label: string;
  icon: IconComponent;
  items: DashboardNavItem[];
  /** Titled groups under the rows, 24px apart. */
  sections?: DashboardNavSection[];
  /**
   * What sits between the tab row and this tab's rows. "user", the default:
   * the user menu and Quick Search. "team": the team's menu in the user
   * menu's place, over Quick Search; the team card at the bottom is left
   * out, since the team is already at the top. "none": nothing, the rows
   * start right under the tab row.
   */
  header?: "user" | "team" | "none";
}

export type PickRow = (key: string) => boolean | void;

export const NavPickContext = createContext<{
  onItemSelect?: PickRow;
  onSubItemSelect?: PickRow;
  resolveHref?: (href: string) => string;
  expand?: () => void;
}>({});

export const rowOwns = (item: DashboardNavItem, key: string) =>
  item.key === key || (item.children ?? []).some((child) => child.key === key);

/**
 * A row that holds nested rows (Figma node 5319:16207). Pressing it opens and
 * closes them, 2px under the row and 2px apart. The nested rows are 30px tall
 * and start where the row's label does, 36px in; the open one carries the
 * hover fill, and a trailing note sits in a 4px-radius chip.
 */
function NavFolder({
  item,
  selected,
  collapsed,
  forceOpen = false,
  startOpen,
  rows,
}: {
  /** Sections use full navigation rows. Native thread folders keep their compact links. */
  rows?: DashboardNavItem[];
  item: DashboardNavItem;
  selected: string;
  collapsed: boolean;
  /** Shows the nested rows whatever the row's own state, for a search that matched one. */
  forceOpen?: boolean;
  /** Whether it starts open; by default when asked to be, or when it holds the current row. */
  startOpen?: boolean;
}) {
  const localize = useTemplateCopy();
  const { onSubItemSelect: pick, expand } = useContext(NavPickContext);
  const { resolveHref } = useContext(NavPickContext);
  const isCurrent = (child: DashboardNavSubItem) => child.current || child.key === selected;
  const current = rows?.some(row => rowOwns(row, selected)) ?? item.children?.some(isCurrent) ?? false;
  const [ownOpen, setOpen] = useState(startOpen ?? item.defaultOpen ?? current);
  // A search result can select a child in an already mounted, inactive tab.
  const reveal = expand && current ? selected : undefined;
  useIsomorphicLayoutEffect(() => {
    if (reveal !== undefined) setOpen(true);
  }, [reveal]);
  const open = forceOpen || ownOpen;
  const groupId = useId();
  const Icon = open ? (item.openIcon ?? item.icon) : item.icon;
  const shown = open && !collapsed;
  return localize((
    <div className="flex w-full flex-col">
      <button
        type="button"
        data-slot="sidebar-item"
        data-section={rows ? item.key : undefined}
        data-active={rows && current || undefined}
        aria-expanded={expand ? shown : open}
        aria-controls={groupId}
        aria-label={item.label}
        title={collapsed ? item.label : undefined}
        onClick={() => {
          if (collapsed && expand) {
            expand();
            setOpen(true);
          } else setOpen(!ownOpen);
        }}
        className={cx(
          "flex cursor-pointer items-center gap-2 overflow-hidden rounded-(--fanoquench-ui-menu-item-radius) p-2 text-start outline-none",
          "transition-[width,background-color] duration-300 ease-in-out hover:bg-background-secondary-hover",
          "focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-inset",
          collapsed ? "w-9" : "w-full",
          rows && current && !shown && "bg-background-tertiary-default",
        )}
      >
        <Icon className={cx("size-5 shrink-0", rows && current ? "text-(--fanoquench-ui-emphasis)" : "text-foreground-icon-secondary")} aria-hidden />
        <Collapsible collapsed={collapsed}>
          <span className={cx("min-w-0 truncate text-body-medium", rows && current ? "text-(--fanoquench-ui-emphasis)" : "text-text-secondary")}>{item.label}</span>
        </Collapsible>
        {rows && !collapsed && <RiArrowDownSLine aria-hidden
          className={cx("ms-auto size-4 shrink-0 text-foreground-icon-tertiary transition-transform motion-reduce:transition-none",
            !shown && "-rotate-90 rtl:rotate-90")} />}
      </button>
      <div
        id={groupId}
        inert={!shown || undefined}
        className={cx(
          "grid w-full transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
          shown ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className={cx("flex w-full flex-col gap-0.5 pt-0.5", rows && "ps-4")}>
            {rows && <NavRows items={rows} query="" selected={selected} collapsed={false} secondaryMatch />}
            {item.children?.map((child) => (
              <Link
                key={child.key}
                href={child.href ? (resolveHref?.(child.href) ?? child.href) : "#"}
                aria-current={isCurrent(child) ? "page" : undefined}
                // A screen that switches threads in place takes the pick, and
                // a thread it doesn't hold follows its link; a row with
                // nowhere to go stays put either way.
                onClick={
                  pick || !child.href
                    ? (event) => {
                        const handled = pick?.(child.key);
                        if (child.href && handled === false) return;
                        event.preventDefault();
                      }
                    : undefined
                }
                className={cx(
                  "flex w-full items-center gap-2.5 rounded-(--fanoquench-ui-menu-item-radius) py-[5px] pe-2 ps-9 transition-colors duration-150",
                  isCurrent(child) ? "bg-background-secondary-hover" : "hover:bg-background-secondary-hover",
                )}
              >
                <span className="min-w-0 flex-1 truncate text-body-medium text-text-secondary">{child.label}</span>
                {child.badge !== undefined && (
                  <span className="shrink-0 rounded-sm bg-badge-neutral-background px-1 py-px text-caption-1-medium whitespace-nowrap text-text-secondary">
                    {child.badge}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  ));
}

/**
 * The primary rows. A component of its own so the closures over `collapsed`
 * and the search query live here: built inline in the sidebar, the compiler
 * could not tell they leave `mobile` untouched and dropped the sidebar's
 * manual memoization.
 */
export function NavRows({
  items,
  query,
  selected,
  collapsed,
  secondaryMatch,
}: {
  items: DashboardNavItem[];
  query: string;
  selected: string;
  collapsed: boolean;
  /** Whether Support or Settings matches, so "No results" only shows when nothing does. */
  secondaryMatch: boolean;
}) {
  const localize = useTemplateCopy();
  const { onItemSelect } = useContext(NavPickContext);
  const has = (label: string) => label.toLocaleLowerCase().includes(query);
  // A row shows for its own label, or for its nested rows that match: then
  // only those, under their row.
  const shown = items.flatMap((item) => {
    if (has(item.label) || item.searchKeywords?.some(has)) return [item];
    const children = item.children?.filter((child) => has(child.label));
    return children?.length ? [{ ...item, children }] : [];
  });
  if (shown.length === 0 && !secondaryMatch && !collapsed) {
    return localize(<p className="px-2 py-3 text-body-regular text-text-tertiary">No results</p>);
  }
  // The folder holding the current thread opens; one open by default stays
  // closed while another holds it.
  const holdsCurrent = (item: DashboardNavItem) =>
    item.children?.some((child) => child.current || child.key === selected) ?? false;
  const currentFolder = items.find(holdsCurrent);
  return shown.map((item) => {
      if (item.children) {
        return (
          <NavFolder
            key={item.key}
            item={item}
            selected={selected}
            collapsed={collapsed}
            forceOpen={query !== ""}
            startOpen={currentFolder ? currentFolder.key === item.key : undefined}
          />
        );
      }
      const isSelected = selected === item.key;
      return (
        <NavItem
          key={item.key}
          icon={item.icon}
          label={item.label}
          href={item.href}
          onClick={onItemSelect && (() => onItemSelect(item.key))}
          isSelected={isSelected}
          collapsed={collapsed}
          badge={
            item.badge !== undefined ? (
              <Counter color={isSelected ? "primary" : "neutral"}>{item.badge}</Counter>
            ) : undefined
          }
        />
      );
    });
}

/**
 * A titled group under a tab's rows (Figma node 5319:16203): the title sits on
 * the content's own edge, 6px above its rows. The collapsed rail has no room
 * for a title. Embedded layouts keep the icons so folders remain reachable.
 */
export function NavSection({
  section,
  selected,
  collapsed,
}: {
  section: DashboardNavSection;
  selected: string;
  collapsed: boolean;
}) {
  const localize = useTemplateCopy();
  const titleId = useId();
  const { expand } = useContext(NavPickContext);
  const hidden = collapsed && !expand;
  if (section.disclosureIcon) {
    return <NavFolder item={{ key: section.key, label: section.title, icon: section.disclosureIcon }}
      rows={section.items} selected={selected} collapsed={collapsed} />;
  }
  return localize((
    <div
      inert={hidden || undefined}
      className={cx(
        "grid w-full transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none",
        hidden ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <div role="group" aria-labelledby={titleId} className="flex w-full flex-col gap-1.5">
          <p id={titleId} className={cx("text-body-medium whitespace-nowrap text-text-secondary", collapsed && expand && "sr-only")}>
            {section.title}
          </p>
          <div className="flex w-full flex-col gap-1">
            <NavRows items={section.items} query="" selected={selected} collapsed={collapsed && !!expand} secondaryMatch />
          </div>
        </div>
      </div>
    </div>
  ));
}

/** Shared native rows for flat lists, titled sections and header popovers. */
export function SectionRows({ items, sections, selected, collapsed, query, secondaryMatch }: {
  items: DashboardNavItem[];
  sections?: DashboardNavSection[];
  selected: string;
  collapsed: boolean;
  query: string;
  secondaryMatch: boolean;
}) {
  if (!sections?.length || query) {
    const rows = sections?.length ? [...items, ...sections.flatMap(section => section.items)] : items;
    return <NavRows items={rows} query={query} selected={selected} collapsed={collapsed} secondaryMatch={secondaryMatch} />;
  }
  return <div className={cx("flex w-full flex-col", collapsed || sections[0].disclosureIcon ? "gap-1" : "gap-6")}>
    {items.length > 0 && <div className="flex flex-col gap-1">
      <NavRows items={items} query="" selected={selected} collapsed={collapsed} secondaryMatch />
    </div>}
    {sections.map(section => <NavSection key={section.key} section={section} selected={selected} collapsed={collapsed} />)}
  </div>;
}

/** Render the sidebar's navigation inside a header popover, without the panel chrome. */
export function DashboardSidebarMenu({ items, sections, selected, onItemSelect, query = "" }: {
  query?: string;
  items: DashboardNavItem[];
  sections?: DashboardNavSection[];
  selected?: string;
  onItemSelect?: PickRow;
}) {
  return <NavPickContext value={{ onItemSelect, onSubItemSelect: onItemSelect }}>
    <SectionRows items={items} sections={sections} selected={selected ?? ""} collapsed={false}
      query={query.trim().toLocaleLowerCase()} secondaryMatch={!query.trim()} />
  </NavPickContext>;
}

export interface DashboardSidebarProps {
  /** Menu-only shell. The host supplies the pinned header and owns global actions. */
  menuHeader?: ReactNode;
  /** Controlled desktop rail. Omit to use the original internal collapse state. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Optional titled groups following a flat items list. */
  sections?: DashboardNavSection[];
  /** Handle rows locally. Return false to follow an item's href. */
  onItemSelect?: PickRow;
  /** Keep embedded panels from claiming the host application's keyboard shortcut. */
  searchShortcut?: boolean;
  /** Accessible name for an embedded navigation panel. */
  label?: string;
  /** Override the support destination for a local selection. */
  onSupportSelect?: () => boolean | void;
  /** Disable the fixed footer link when Support already belongs to the main menu. */
  showSupport?: boolean;
  /** A shell can keep Settings open across changes to the navigation layout. */
  onSettingsSelect?: () => void;
  /** Rendered inside the mobile drawer: always expanded, close button instead of collapse. */
  mobile?: boolean;
  onClose?: () => void;
  /** Expanded width fills its container below `lg` instead of the fixed
   *  260px (e.g. the landing page, where the sidebar isn't in a drawer).
   *  Collapsed width stays the fixed 60px rail at every breakpoint — the
   *  whole point of collapsing is to shrink, so it must never get
   *  overridden back to full width. */
  fluid?: boolean;
  /** Hide the theme control (the team menu's Appearance row) when the sidebar is used as marketing artwork. */
  showThemeToggle?: boolean;
  /**
   * The current row's key: a primary row shows the selected (filled blue)
   * state, a nested one its fill. The tab holding it opens; a tab's own key
   * opens that tab with no row marked.
   */
  selected?: DashboardNavKey;
  /** One flat list of primary rows in place of the tabs, for a screen with a short navigation of its own. */
  items?: DashboardNavItem[];
  /** Removes the floating panel treatment for a sidebar revealed beneath mobile content. */
  flat?: boolean;
  className?: string;
  /** The tabs over the primary rows. Home, Chat and Team (`DASHBOARD_NAV_TABS`) unless a screen brings its own. */
  tabs?: DashboardNavTab[];
  /** Routes for team menu rows, keyed by row label ("People", "Billing", ...). The team settings routes by default. */
  teamMenuLinks?: Partial<Record<string, string>>;
  /** Label of the team menu row for the current route. On a settings page its row in the Team tab is selected too. */
  teamMenuSelected?: string;
  /** Route of the Support row, the settings routes' Support page by default; `selected="support"` marks it. */
  supportHref?: string;
  /**
   * Called with a nested row's key when it is picked, in place of following
   * its link: for a screen that switches threads without leaving the page.
   */
  onSubItemSelect?: (key: string) => boolean | void;
}

export function SidebarScroll({ embedded, flat, selected, collapsed, searching, children, pinHeader }: {
  pinHeader?: boolean;
  embedded: boolean;
  flat: boolean;
  selected: string;
  collapsed: boolean;
  searching: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const fade = useScrollFade();
  // Only scroll the embedded panel, never its host page or the application shell.
  useIsomorphicLayoutEffect(() => {
    const panel = ref.current;
    if (!embedded || !panel || searching) return;
    const item = panel.querySelector('[aria-current="page"]');
    if (!item || item.closest("[inert]")) return;
    const bounds = panel.getBoundingClientRect();
    const row = item.getBoundingClientRect();
    if (row.bottom > bounds.bottom) panel.scrollTop += row.bottom - bounds.bottom + 6;
    else if (row.top < bounds.top + 24) panel.scrollTop += row.top - bounds.top - 24;
  }, [embedded, selected, collapsed, searching]);

  if (pinHeader) return <div className="flex min-h-0 w-full flex-col">{children}</div>;
  const body = <div ref={ref} onScroll={embedded ? fade.onScroll : undefined}
    className="-m-[5px] flex min-h-0 w-[calc(100%+10px)] flex-col overflow-y-auto p-[5px] [scrollbar-width:none]">
    {children}
  </div>;
  if (!embedded) return body;
  return <div className="relative flex min-h-0 w-full flex-col">
    {body}
    {/* Match the scroller's 5px negative margin so its top never clips above the fade. */}
    <ScrollFade className="-inset-x-[5px] -top-[5px]" progress={fade.progress} surfaceClassName={flat ? "from-background-full" : "from-background-secondary-default"} />
  </div>;
}


export function WorkspaceSidebar({ label, menuHeader, selected = "", items = [], sections, onItemSelect, onCollapsedChange,
  collapsed = false, fluid, flat = false, className }: DashboardSidebarProps) {
  return (
    <aside data-slot="sidebar" aria-label={label}
      className={cx(
        "flex h-full shrink-0 flex-col justify-between overflow-hidden",
        // 6px from the panel's outer edge to the tab row: the 1px border and
        // 5px of padding, or 6px of padding where there is no border.
        flat
          ? "bg-background-full p-1.5"
          : "rounded-[var(--fanoquench-ui-app-panel,var(--radius-3xl))] border border-border-button-white bg-background-secondary-default p-[5px] shadow-sidebar",
        "transition-[width] duration-300 ease-in-out",
        // Collapsed rail keeps the 60px spec: those 6px and the content's own
        // 6px on each side leave an exactly 36px column, so the w-9 (36px)
        // icon items center.
        collapsed ? "w-[60px]" : fluid ? "w-full lg:w-[var(--fanoquench-ui-sidebar-width,var(--fq-sidebar-width,260px))]" : dashboardSidebarWidth,
        className,
      )}
    >
      <NavPickContext value={{ onItemSelect, onSubItemSelect: onItemSelect, expand: () => onCollapsedChange?.(false) }}>
        <div className="flex min-h-0 flex-1 flex-col p-1.5">
          {menuHeader && <div data-slot="sidebar-brand" className="min-w-0 shrink-0">{menuHeader}</div>}
          <SidebarScroll embedded flat={flat} selected={selected} collapsed={collapsed} searching={false}>
            <nav className="mt-3 flex w-full shrink-0 flex-col gap-1">
              <SectionRows items={items} sections={sections} query="" selected={selected} collapsed={collapsed} secondaryMatch />
            </nav>
          </SidebarScroll>
        </div>
      </NavPickContext>
    </aside>
  );
}
