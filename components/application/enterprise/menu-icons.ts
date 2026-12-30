import {
  RiApps2Line, RiArchiveLine, RiBarChartLine, RiBookOpenLine, RiBuildingLine, RiCalendarLine,
  RiDashboardLine, RiFileList2Line, RiFolderLine, RiGroupLine, RiHomeLine, RiLockLine, RiMenuLine,
  RiNotificationLine, RiSettings3Line, RiShieldLine, RiTeamLine, RiUserLine, RiWalletLine, RiCustomerServiceLine,
} from "@remixicon/react";
import type { IconOption } from "@/components/base/icon-picker/icon-picker";

const icons: [string, string, string, typeof RiApps2Line][] = [
  ["home", "Home", "Workspace", RiHomeLine], ["apps", "Apps", "Workspace", RiApps2Line],
  ["dashboard", "Dashboard", "Workspace", RiDashboardLine], ["calendar", "Calendar", "Workspace", RiCalendarLine],
  ["folder", "Folder", "Workspace", RiFolderLine], ["book", "Dictionary", "Workspace", RiBookOpenLine],
  ["archive", "Archive", "Workspace", RiArchiveLine], ["list", "List", "Workspace", RiFileList2Line],
  ["building", "Company", "Business", RiBuildingLine], ["team", "Team", "Business", RiTeamLine],
  ["user", "User", "Business", RiUserLine], ["group", "Group", "Business", RiGroupLine],
  ["chart", "Chart", "Business", RiBarChartLine], ["wallet", "Finance", "Business", RiWalletLine],
  ["support", "Support", "Business", RiCustomerServiceLine], ["menu", "Menu", "System", RiMenuLine],
  ["lock", "Lock", "System", RiLockLine], ["settings", "Settings", "System", RiSettings3Line],
  ["shield", "Security", "System", RiShieldLine], ["bell", "Notifications", "System", RiNotificationLine],
];

export function menuIcons(t: (key: string) => string): IconOption[] {
  return icons.map(([id, name, category, icon]) => ({
    id, icon, category: t(category === "Workspace" ? category : `${category} icons`), label: t(name), keywords: name,
  }));
}
