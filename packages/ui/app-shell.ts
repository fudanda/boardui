export { AppShell, type AppShellProps } from "@/components/application/workspace/app-shell";
export { DashboardBrand, DashboardShell, type DashboardShellProps } from "@/components/application/workspace/dashboard-shell";
export { AccountMenu, type AccountMenuProps } from "@/components/application/workspace/account-menu";
export { NavigationSearch, type NavigationSearchProps } from "@/components/application/workspace/navigation-search";
export { LockScreen, type LockScreenProps } from "@/components/application/workspace/lock-screen";
export type { NavLayout, NavigationGroup, NavigationItem } from "@/components/application/dashboard/navigation-frame";
export { NavigationHost, type NavigationLinkProps } from "@/components/foundations/navigation/navigation-host";
export { layouts } from "@/components/application/dashboard/navigation-model";
export { NavigationLayoutPicker } from "@/components/application/dashboard/navigation-layout-picker";
export { Breadcrumb, BreadcrumbItem, type BreadcrumbEntry, type BreadcrumbProps, type BreadcrumbItemProps } from "@/components/base/breadcrumb/breadcrumb";
export * from "@/components/base/drawer/drawer";
export { FavoriteMenus, OrganizationSwitcher, NavigationProgress } from "@/components/application/workspace/workspace-actions";
export { PreferenceDrawer } from "@/components/application/workspace/preferences";
export { WorkspaceTabs, TabSwitcher, type WorkspaceTabsProps } from "@/components/application/workspace/workspace-tabs";
export {
  closeTargets, updateWorkspace, defaultWorkspacePreferences, navigationState, type NavigationState,
  type CloseMode, type TabAction, type WorkspacePreferences, type WorkspaceState, type WorkspaceTab,
} from "@/components/application/workspace/model";
