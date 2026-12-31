"use client";

import { NavigationFrame, type NavigationLayoutProps } from "./navigation-frame";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardTeamMenu } from "./dashboard-team-menu";
import { DashboardUserMenu } from "./dashboard-user-menu";

export * from "./navigation-frame";

export function NavigationLayout(props: NavigationLayoutProps) {
  return <NavigationFrame {...props} Sidebar={DashboardSidebar} horizontalActions={<>
    <DashboardUserMenu collapsed />
    <DashboardTeamMenu variant="row" collapsed links={props.teamMenuLinks} showThemeToggle />
  </>} />;
}
