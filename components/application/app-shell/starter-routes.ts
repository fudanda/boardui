"use client";

import { usePathname } from "next/navigation";
import {
  RiApps2Line,
  RiChatAiLine,
  RiDashboardFill,
  RiFileList2Line,
  RiPaletteLine,
  RiSettings4Line,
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
  RiLayoutGridLine,
  RiLoginBoxLine,
  RiSettings3Line,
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
export type StarterGroup = Pick<DashboardNavItem, "key" | "label" | "icon"> & { items: DashboardNavItem[] };
export const appearanceMenuKey = "open-appearance";

export function starterGroups(base: string): StarterGroup[] {
  const settings = base + "/settings";
  const team = TEAM_SETTINGS_PAGES.map(page => ({
    key: teamSettingsNavKey(page.key), label: page.label, icon: page.icon, href: settings + page.path,
  }));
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
    { key: "team", label: "Team", icon: RiGroupLine, items: [
      { key: "settings-people", label: "Team members", icon: RiGroupLine, href: `${base}/settings/people` },
      { key: "team-settings", label: "Team settings", icon: RiSettings3Line, href: `${base}/settings` },
      ...team.filter(page => ["settings-company", "settings-integrations", "settings-notifications"].includes(page.key)),
    ] },
    { key: "resources", label: "Components", icon: RiStackLine, items: [
      { key: "components", label: "Components and Blocks", icon: RiLayoutGridLine, href: `${base}/components` },
      { key: "charts", label: "Chart gallery", icon: RiBarChartBoxLine, href: `${base}/charts` },
    ] },
    { key: "pages", label: "Pages", icon: RiFileList2Line, items: [
      { key: "medical-profile", label: "Medical profile", icon: RiStethoscopeLine, href: base + "/medical-profile" },
      { key: "login", label: "Sign in", icon: RiLoginBoxLine, href: `${base}/login` },
      { key: "signup", label: "Sign up", icon: RiUserAddLine, href: `${base}/signup` },
    ] },
    { key: "system", label: "System", icon: RiSettings4Line, items: [
      ...team.filter(page => page.key === "settings-account"),
      { key: appearanceMenuKey, label: "Appearance", icon: RiPaletteLine },
    ] },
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
