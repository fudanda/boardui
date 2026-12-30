import type { NavLayout } from "@/components/application/dashboard/navigation-model";

export type WorkspaceTab = { key: string; label: string; pinned?: boolean; dirty?: boolean };
export type WorkspaceState = { tabs: WorkspaceTab[]; active?: string };
export type CloseMode = "close" | "closeBefore" | "closeAfter" | "closeOthers" | "closeAll";
export type TabAction =
  | { type: "open"; tab: WorkspaceTab }
  | { type: "move"; key: string; to: number }
  | { type: "select" | "pin" | "refresh" | "fullscreen" | CloseMode; key: string };

export function closeTargets(tabs: readonly WorkspaceTab[], key: string, mode: CloseMode) {
  const index = tabs.findIndex(tab => tab.key === key);
  if (index < 0) return [];
  return tabs.filter((tab, i) => !tab.pinned && (mode === "closeAll" || (mode === "close" ? i === index :
    mode === "closeOthers" ? i !== index : mode === "closeBefore" ? i < index : i > index)));
}

// Pure proposal for the host. Keep the previous state until the leave guard accepts it.
export function updateWorkspace(state: WorkspaceState, action: TabAction): WorkspaceState {
  const { tabs, active } = state;
  if (action.type === "open") {
    const tab = action.tab;
    return { active: tab.key, tabs: tabs.some(item => item.key === tab.key) ? tabs :
      tab.pinned ? [...tabs.filter(t => t.pinned), tab, ...tabs.filter(t => !t.pinned)] : [...tabs, tab] };
  }
  const index = tabs.findIndex(tab => tab.key === action.key);
  if (index < 0) return state;
  const tab = tabs[index];
  switch (action.type) {
    case "select": return { tabs, active: tab.key };
    case "refresh": case "fullscreen": return state;
    case "pin": {
      const others = tabs.filter(t => t !== tab);
      return { active, tabs: [...others.filter(t => t.pinned), { ...tab, pinned: !tab.pinned }, ...others.filter(t => !t.pinned)] };
    }
    case "move": {
      const target = tabs[action.to];
      if (!target || !!target.pinned !== !!tab.pinned || action.to === index) return state;
      const next = [...tabs];
      next.splice(index, 1);
      next.splice(action.to, 0, tab);
      return { active, tabs: next };
    }
    default: {
      const removed = new Set(closeTargets(tabs, tab.key, action.type));
      if (!removed.size) return state;
      const next = tabs.filter(t => !removed.has(t));
      const current = tabs.findIndex(t => t.key === active);
      const fallback = tabs.slice(current + 1).find(t => !removed.has(t)) ?? next.at(-1);
      return { tabs: next, active: next.some(t => t.key === active) ? active : fallback?.key };
    }
  }
}

export type NavigationState = { id: number; status: "loading" | "done" | "failed" };

export function navigationState(current: NavigationState, event: NavigationState): NavigationState {
  if (event.status === "loading") return event.id > current.id ? event : current;
  return event.id === current.id && current.status === "loading" ? event : current;
}

export type WorkspacePreferences = {
  layout: NavLayout;
  density: "compact" | "comfortable";
  showBreadcrumbs: boolean;
  showTabs: boolean;
  showFavorites: boolean;
};

export const defaultWorkspacePreferences: WorkspacePreferences = {
  layout: "vertical", density: "comfortable", showBreadcrumbs: true, showTabs: true, showFavorites: true,
};
