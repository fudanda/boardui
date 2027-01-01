"use client";

import { usePathname } from "next/navigation";
import {
  RiApps2Line,
  RiPuzzleLine,
  RiComputerLine,
  RiBookOpenLine,
  RiBuildingLine,
  RiChatAiLine,
  RiDashboardFill,
  RiFileList2Line,
  RiFolder3Line,
  RiNotification3Line,
  RiLockPasswordLine,
  RiSettings4Line,
  RiShieldCheckLine,
  RiUserLine,
  RiSparklingLine,
  RiStackLine,
  RiTeamLine,
  RiWallet3Line,
  RiCalendarLine,
  RiCodeBoxLine,
  RiGroup2Line,
  RiUserStarLine,
  RiImageLine,
  RiStethoscopeLine,
  RiDashboardLine,
  RiAdvertisementLine,
  RiBarChartBoxLine,
  RiLayoutColumnLine,
  RiRobot2Line,
  RiGroupLine,
  RiMenuLine,
  RiNodeTree,
  RiLayoutGridLine,
  RiLoginBoxLine,
  RiUserAddLine,
} from "@remixicon/react";
import type { DashboardNavItem } from "@/components/application/dashboard/dashboard-sidebar";
import { TEAM_SETTINGS_PAGES, TEAM_SUPPORT_PAGE, teamSettingsNavKey } from "@/components/application/dashboard/dashboard-team-links";
import { selectedRoute } from "@/components/application/dashboard/navigation-model";

export const STARTER_SITE_PREFIX = "/templates/chat-starter";

/** "" in a deployed starter, the site prefix on boardui.com. */
export function useStarterBase(): string {
  const pathname = usePathname() ?? "";
  // Preserve an optional language prefix on the hosted preview. Installed
  // starters still use their normal root routes.
  return pathname.match(/^((?:\/[a-z]{2}(?:-[a-zA-Z]{2})?)?\/templates\/chat-starter)(?:\/|$)/)?.[1] ?? "";
}

/** The application owns the menu hierarchy. Sidebar tabs remain a separate component API. */
type Destination = DashboardNavItem & { href: string };
export type StarterGroup = Pick<DashboardNavItem, "key" | "label" | "icon"> & { items: Destination[] };

export function teamGroup(base: string): StarterGroup {
  const settings = base + "/settings";
  const items = TEAM_SETTINGS_PAGES.filter(page => ["billing", "company", "integrations"].includes(page.key))
    .map(page => ({ key: teamSettingsNavKey(page.key), label: page.label, icon: page.icon, href: settings + page.path }));
  return { key: "team", label: "Team", icon: RiGroupLine, items: [
    { key: "settings-people", label: "Team members", icon: RiGroupLine, href: settings + "/people" },
    ...items,
  ] };
}

/** Personal destinations participate in search and route matching, but live under the avatar. */
export function personalGroup(base: string): StarterGroup {
  const account = base + "/settings/account";
  return { key: "personal", label: "Personal center", icon: RiUserLine, items: [
    { key: "settings-account", label: "Profile", icon: RiUserLine, href: account },
    { key: "security", label: "Account security", icon: RiShieldCheckLine, href: account + "/security" },
    { key: "password", label: "Change password", icon: RiLockPasswordLine, href: account + "/password" },
    { key: "settings-notifications", label: "Notifications", icon: RiNotification3Line, href: base + "/settings/notifications" },
  ] };
}

export function starterGroups(base: string): StarterGroup[] {
  const settings = base + "/settings";
  return [
    { key: "dashboards", label: "Dashboard", icon: RiDashboardFill, items: [
      { key: "dashboard", label: "Overview", icon: RiDashboardLine, href: `${base}/dashboard` },
      { key: "marketing", label: "Marketing", icon: RiAdvertisementLine, href: `${base}/marketing` },
      { key: "hr", label: "HR management", icon: RiTeamLine, href: base + "/hr" },
      { key: "finance", label: "Finance", icon: RiWallet3Line, href: base + "/finance" },
    ] },
    { key: "applications", label: "Applications", icon: RiApps2Line, items: [
      { key: "project-board", label: "Project board", icon: RiLayoutColumnLine, href: `${base}/project-board` },
      { key: "calendar", label: "Calendar", icon: RiCalendarLine, href: base + "/calendar" },
      { ...TEAM_SUPPORT_PAGE, href: settings + TEAM_SUPPORT_PAGE.path },
    ] },
    { key: "ai-center", label: "AI Center", icon: RiSparklingLine, items: [
      { key: "chat", label: "Chat", icon: RiChatAiLine, href: base || "/" },
      { key: "ai-workbench", label: "AI workbench", icon: RiRobot2Line, href: `${base}/ai-workbench` },
      { key: "ai-chat", label: "AI chat", icon: RiCodeBoxLine, href: base + "/ai-chat" },
      { key: "multi-agent", label: "Multi-agent chat", icon: RiGroup2Line, href: base + "/multi-agent" },
      { key: "ai-profile", label: "AI profile", icon: RiUserStarLine, href: base + "/ai-profile" },
      { key: "image-studio", label: "Image studio", icon: RiImageLine, href: base + "/image-studio" },
    ] },
    { key: "enterprise", label: "Enterprise management", icon: RiBuildingLine, items: [
      { key: "online-sessions", label: "Online sessions", icon: RiComputerLine, href: base + "/enterprise/sessions" },
      { key: "dictionary-management", label: "Dictionary management", icon: RiBookOpenLine, href: base + "/enterprise/dictionaries" },
      { key: "user-management", label: "User management", icon: RiGroupLine, href: base + "/enterprise/users" },
      { key: "department-management", label: "Department management", icon: RiNodeTree, href: base + "/enterprise/departments" },
      { key: "menu-management", label: "Menu management", icon: RiMenuLine, href: base + "/enterprise/menus" },
      { key: "role-management", label: "Role management", icon: RiShieldCheckLine, href: base + "/enterprise/roles" },
      { key: "platform-enterprises", label: "Platform enterprises", icon: RiBuildingLine, href: base + "/enterprise/companies" },
      { key: "plugin-center", label: "Plugin center", icon: RiPuzzleLine, href: base + "/enterprise/plugins" },
      { key: "extension-records", label: "Extension records", icon: RiFileList2Line, href: base + "/enterprise/extensions" },
      { key: "global-workspace", label: "Global workspace", icon: RiLayoutColumnLine, href: base + "/enterprise/workspace" },
      { key: "authentication-security", label: "Authentication and security", icon: RiLockPasswordLine, href: base + "/enterprise/security" },
      { key: "configuration-records", label: "Configuration and records", icon: RiSettings4Line, href: base + "/enterprise/configuration" },
      { key: "file-management", label: "File management", icon: RiFolder3Line, href: base + "/enterprise/files" },
      { key: "data-analytics", label: "Data and analytics", icon: RiBarChartBoxLine, href: base + "/enterprise/analytics" },
    ] },
    teamGroup(base),
    { key: "resources", label: "Components", icon: RiStackLine, items: [
      { key: "components", label: "Components and Blocks", icon: RiLayoutGridLine, href: `${base}/components` },
      { key: "charts", label: "Chart gallery", icon: RiBarChartBoxLine, href: `${base}/charts` },
    ] },
    { key: "pages", label: "Pages", icon: RiFileList2Line, items: [
      { key: "medical-profile", label: "Medical profile", icon: RiStethoscopeLine, href: base + "/medical-profile" },
      { key: "login", label: "Sign in", icon: RiLoginBoxLine, href: `${base}/login` },
      { key: "signup", label: "Sign up", icon: RiUserAddLine, href: `${base}/signup` },
    ] },
    personalGroup(base),
  ];
}

export function starterNav(base: string) {
  return starterGroups(base).flatMap(group => group.items);
}

/** Use the longest route prefix so a settings child wins over the billing page. */
export function useStarterSelected(groups?: StarterGroup[]): string {
  const pathname = usePathname() ?? "/";
  const base = useStarterBase();
  return selectedRoute(groups ?? starterGroups(base), pathname) ?? "chat";
}
