"use client";

import { usePathname } from "next/navigation";
import {
  RiChatAiLine,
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
import { DASHBOARD_NAV_TABS, type DashboardNavTab } from "@/components/application/dashboard/dashboard-sidebar";
import { TEAM_SETTINGS_PAGES, teamSettingsNavKey } from "@/components/application/dashboard/dashboard-team-links";

export const STARTER_SITE_PREFIX = "/templates/chat-starter";

/** "" in a deployed starter, the site prefix on boardui.com. */
export function useStarterBase(): string {
  const pathname = usePathname() ?? "";
  // Preserve an optional language prefix on the hosted preview. Installed
  // starters still use their normal root routes.
  return pathname.match(/^((?:\/[a-z]{2}(?:-[a-zA-Z]{2})?)?\/templates\/chat-starter)(?:\/|$)/)?.[1] ?? "";
}

/** Keep the native tab icons, replacing the hosted template URLs with starter routes. */
export function starterGroups(base: string): DashboardNavTab[] {
  const [home, chat, team] = DASHBOARD_NAV_TABS;
  return [
    { ...home, items: [
      { key: "dashboard", label: "Dashboard", icon: RiDashboardLine, href: `${base}/dashboard` },
      { key: "marketing", label: "Marketing", icon: RiAdvertisementLine, href: `${base}/marketing` },
      { key: "project-board", label: "Project board", icon: RiLayoutColumnLine, href: `${base}/project-board` },
      { key: "calendar", label: "Calendar", icon: RiCalendarLine, href: base + "/calendar" },
      { key: "hr", label: "HR management", icon: RiTeamLine, href: base + "/hr" },
      { key: "finance", label: "Finance", icon: RiWallet3Line, href: base + "/finance" },
      { key: "charts", label: "Chart gallery", icon: RiBarChartBoxLine, href: `${base}/charts` },
      { key: "medical-profile", label: "Medical profile", icon: RiStethoscopeLine, href: base + "/medical-profile" },
      { key: "components", label: "Components and Blocks", icon: RiLayoutGridLine, href: `${base}/components` },
    ] },
    { ...chat, header: "user", sections: [], items: [
      { key: "chat", label: "Chat", icon: RiChatAiLine, href: base || "/" },
      { key: "ai-workbench", label: "AI workbench", icon: RiRobot2Line, href: `${base}/ai-workbench` },
      { key: "ai-chat", label: "AI chat", icon: RiCodeBoxLine, href: base + "/ai-chat" },
      { key: "multi-agent", label: "Multi-agent chat", icon: RiGroup2Line, href: base + "/multi-agent" },
      { key: "ai-profile", label: "AI profile", icon: RiUserStarLine, href: base + "/ai-profile" },
      { key: "image-studio", label: "Image studio", icon: RiImageLine, href: base + "/image-studio" },
    ] },
    { ...team, items: [
      { key: "settings-people", label: "Team members", icon: RiGroupLine, href: `${base}/settings/people` },
      { key: "team-settings", label: "Team settings", icon: RiSettings3Line, href: `${base}/settings` },
      ...TEAM_SETTINGS_PAGES.filter(page => page.key !== "billing" && page.key !== "people")
        .map(page => ({ key: teamSettingsNavKey(page.key), label: page.label, icon: page.icon, href: base + "/settings" + page.path })),
    ], sections: [{ key: "auth", title: "Authentication", items: [
      { key: "login", label: "Sign in", icon: RiLoginBoxLine, href: `${base}/login` },
      { key: "signup", label: "Sign up", icon: RiUserAddLine, href: `${base}/signup` },
    ] }] },
  ];
}

export function starterNav(base: string) {
  return starterGroups(base).flatMap(group => [...group.items, ...(group.sections ?? []).flatMap(section => section.items)]);
}

/** The nav key of the page at the current URL. */
export function useStarterSelected(): string {
  const pathname = (usePathname() ?? "").replace(/\/$/, "") || "/";
  const base = useStarterBase();
  const rest = pathname.slice(base.length);
  if (rest.startsWith("/dashboard")) return "dashboard";
  const exact = starterNav(base).find(item => item.href === pathname);
  if (exact) return exact.key;
  if (rest.startsWith("/settings/people")) return "settings-people";
  if (rest.startsWith("/settings/support")) return "support";
  if (rest === "/settings" || rest.startsWith("/settings/")) return "team-settings";
  if (rest.startsWith("/components")) return "components";
  return "chat";
}
