"use client";

import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { useState } from "react";
import {
  RiCalendarLine, RiCheckboxCircleLine, RiFolder3Line, RiFolderOpenLine, RiGroupLine,
  RiMailLine, RiMessage2Line, RiUserAddLine, RiUserLine,
} from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { ProgressBar } from "@/components/base/progress/progress";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { DASHBOARD_NAV_TABS } from "@/components/application/dashboard/dashboard-sidebar";
import type { NavigationGroup, NavigationItem } from "@/components/application/dashboard/navigation-layout";

// Use the native Home, Chat and Team tabs and header behavior, with local destinations.
const [home, chat, team] = DASHBOARD_NAV_TABS;
export const workspaceGroups: NavigationGroup[] = [
  { ...home, items: [
    { key: "projects", label: "Projects", icon: RiFolder3Line },
    { key: "tasks", label: "My tasks", icon: RiCheckboxCircleLine, badge: 2 },
    { key: "calendar", label: "Calendar", icon: RiCalendarLine },
  ] },
  { ...chat, items: [
    { key: "inbox", label: "Inbox", icon: RiMailLine, badge: 2 },
    { key: "replies", label: "Replies", icon: RiMessage2Line },
  ], sections: [{ key: "recent", title: "Recents", items: [
    { key: "history", label: "Team conversations", icon: RiFolder3Line, openIcon: RiFolderOpenLine,
      children: [
        { key: "notes", label: "Design review", badge: "12m" },
        { key: "archive", label: "Archive" },
      ] },
  ] }] },
  { ...team, items: [
    { key: "members", label: "Members", icon: RiGroupLine },
    { key: "invites", label: "Invitations", icon: RiUserAddLine },
    { key: "profile", label: "Profile", icon: RiUserLine },
  ] },
];

const records: Record<string, readonly string[]> = {
  projects: ["Design system", "Mobile workspace", "Website refresh"],
  tasks: ["Review the brief", "Prepare icons", "Update the roadmap"],
  calendar: ["Design review", "Sprint planning", "Team sync"],
  members: ["Ava Williams", "Leo Martin", "Maya Chen"],
  invites: ["Jordan Kim", "Alex Turner", "Julia Patel"],
  profile: ["Contact details", "Personal preferences", "Account setup"],
  inbox: ["Export request", "Dashboard access", "Billing question"],
  replies: ["Account changes", "Report delivery", "Project permissions"],
  notes: ["Typography", "Navigation", "Accessibility"],
  archive: ["Migration notes", "Onboarding", "Release checklist"],
};

export function WorkspacePage({ item }: { item?: NavigationItem }) {
  const t = useTranslate();
  const [activeOnly, setActiveOnly] = useState(false);
  if (!item) return null;
  const rows = records[item.key];
  return <section aria-label={t(item.label)} className="grid min-w-0 gap-5 p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-title-2-medium">{t(item.label)}</h3>
      <SegmentedControl aria-label={t("Work status")} selectedKeys={[activeOnly ? "active" : "all"]}
        onSelectionChange={keys => setActiveOnly(keys.has("active"))}>
        <SegmentedControlItem id="all">{t("All")}</SegmentedControlItem>
        <SegmentedControlItem id="active">{t("Active")}</SegmentedControlItem>
      </SegmentedControl>
    </div>
    <ul className="divide-y divide-separator-border rounded-[var(--fanoquench-ui-panel-radius,var(--radius-2xl))] border border-border-button-default px-4">
      {rows.slice(0, activeOnly ? 2 : 3).map((name, i) => (
        <li key={name} className="flex items-center gap-3 py-4">
          <Avatar size="sm" initials={["AW", "LM", "MC"][i]} color={i === 0 ? "blue" : "neutral"} />
          <div className="grid min-w-0 flex-1 gap-2">
            <span className="truncate text-body-medium">{t(name)}</span>
            <ProgressBar aria-label={t(name)} value={[78, 42, 100][i]} />
          </div>
          <Chip color={i === 2 ? "lime" : "neutral"}>{i === 2 ? t("Done") : t("Active")}</Chip>
        </li>
      ))}
    </ul>
  </section>;
}
