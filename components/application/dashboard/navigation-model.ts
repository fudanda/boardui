import type { DashboardNavItem, DashboardNavTab } from "./dashboard-sidebar";

export const layouts = ["vertical", "horizontal", "mixed", "double", "grouped"] as const;
export type NavLayout = typeof layouts[number];

export type NavigationGroup = Omit<DashboardNavTab, "items"> & { items: readonly DashboardNavItem[] };

/** A folder is a disclosure, not a destination. Nested links inherit its icon. */
export function destinations(group: NavigationGroup): DashboardNavItem[] {
  const rows = [...group.items, ...(group.sections ?? []).flatMap(section => section.items)];
  return rows.flatMap(row => row.children
    ? row.children.map(child => ({ ...child, icon: row.icon }))
    : [row]);
}

/** Keep selection independent of where the layout places its navigation. */
export function resolveNavigation(groups: readonly NavigationGroup[], key?: string) {
  const pages = new Map<string, DashboardNavItem>();
  const available: DashboardNavTab[] = [];
  let active: DashboardNavTab | undefined;
  for (const group of groups) {
    const items = destinations(group);
    if (!items.length) continue;
    const tab = { ...group, items: [...group.items] };
    available.push(tab);
    for (const item of items) {
      pages.set(item.key, item);
      if (item.key === key) active = tab;
    }
  }
  return {
    available, pages,
    active: active ?? available[0],
    selected: (key ? pages.get(key) : undefined) ?? pages.values().next().value,
  };
}

/** Preserve group and section matches when the native search flattens the rows. */
function searchableTab(tab: DashboardNavTab): DashboardNavTab {
  const rows = (items: DashboardNavItem[], ...terms: string[]) => items.map(item => ({
    ...item, searchKeywords: [...(item.searchKeywords ?? []), ...terms],
  }));
  return {
    ...tab,
    items: rows(tab.items, tab.label),
    sections: tab.sections?.map(section => ({
      ...section, items: rows(section.items, tab.label, section.title),
    })),
  };
}

/** Keep groups and nested folders intact for the sidebar's native section renderer. */
export function sidebarContent(tabs: DashboardNavTab[], active: DashboardNavTab | undefined, mode: NavLayout) {
  if (mode === "vertical" && tabs.length) return { tabs: tabs.map(searchableTab) };
  if (mode === "grouped") {
    return { items: [], sections: tabs.map(searchableTab).flatMap(tab => [
      ...(tab.items.length ? [{ key: tab.key, title: tab.label, items: tab.items }] : []),
      ...(tab.sections ?? []).map(section => ({ ...section, key: tab.key + "/" + section.key })),
    ]) };
  }
  if (!active) return { items: [] };
  const { items, sections } = searchableTab(active);
  return { items, sections };
}

export function navigationMode(layout: NavLayout, narrow: boolean) {
  const mode = narrow && layout !== "grouped" ? "vertical" : layout;
  return {
    mode,
    top: mode === "mixed" || mode === "horizontal",
    split: mode === "mixed" || mode === "double",
    side: !narrow && mode !== "horizontal",
  };
}
