"use client";

import { useState } from "react";
import {
  RiApps2Line, RiArchiveLine, RiCalendarLine, RiCheckboxCircleLine, RiCustomerService2Line,
  RiFolder3Line, RiGroupLine, RiMailLine, RiMessage2Line, RiTeamLine, RiUserAddLine, RiUserLine,
} from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { ProgressBar } from "@/components/base/progress/progress";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import type { NavigationGroup, NavigationItem } from "@/components/application/dashboard/navigation-layout";

export const workspaceGroups = [
  { key: "work", label: "Workspace", icon: RiApps2Line, items: [
    { key: "projects", label: "Projects", icon: RiFolder3Line },
    { key: "tasks", label: "My tasks", icon: RiCheckboxCircleLine, badge: 2 },
    { key: "calendar", label: "Calendar", icon: RiCalendarLine },
  ] },
  { key: "people", label: "Team", icon: RiTeamLine, items: [
    { key: "members", label: "Members", icon: RiGroupLine },
    { key: "invites", label: "Invitations", icon: RiUserAddLine },
    { key: "profile", label: "Profile", icon: RiUserLine },
  ] },
  { key: "messages", label: "Support", icon: RiCustomerService2Line, items: [
    { key: "inbox", label: "Inbox", icon: RiMailLine, badge: 2 },
    { key: "replies", label: "Replies", icon: RiMessage2Line },
    { key: "archive", label: "Archive", icon: RiArchiveLine },
  ] },
] as const satisfies readonly NavigationGroup[];

const records: Record<string, readonly string[]> = {
  projects: ["Design system", "Mobile workspace", "Website refresh"],
  tasks: ["Review the brief", "Prepare icons", "Update the roadmap"],
  calendar: ["Design review", "Sprint planning", "Team sync"],
  members: ["Ava Williams", "Leo Martin", "Maya Chen"],
  invites: ["Jordan Kim", "Alex Turner", "Julia Patel"],
  profile: ["Contact details", "Personal preferences", "Account setup"],
  inbox: ["Export request", "Dashboard access", "Billing question"],
  replies: ["Account changes", "Report delivery", "Project permissions"],
  archive: ["Migration notes", "Onboarding", "Release checklist"],
};

export function WorkspacePage({ item }: { item?: NavigationItem }) {
  const [activeOnly, setActiveOnly] = useState(false);
  if (!item) return null;
  const rows = records[item.key];
  return <section aria-label={item.label} className="grid min-w-0 gap-5 p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-title-2-medium">{item.label}</h3>
      <SegmentedControl aria-label="Work status" selectedKeys={[activeOnly ? "active" : "all"]}
        onSelectionChange={keys => setActiveOnly(keys.has("active"))}>
        <SegmentedControlItem id="all">All</SegmentedControlItem>
        <SegmentedControlItem id="active">Active</SegmentedControlItem>
      </SegmentedControl>
    </div>
    <ul className="divide-y divide-separator-border rounded-[var(--bui-panel-radius,var(--radius-2xl))] border border-border-button-default px-4">
      {rows.slice(0, activeOnly ? 2 : 3).map((name, i) => (
        <li key={name} className="flex items-center gap-3 py-4">
          <Avatar size="sm" initials={["AW", "LM", "MC"][i]} color={i === 0 ? "blue" : "neutral"} />
          <div className="grid min-w-0 flex-1 gap-2">
            <span className="truncate text-body-medium">{name}</span>
            <ProgressBar aria-label={name} value={[78, 42, 100][i]} />
          </div>
          <Chip color={i === 2 ? "lime" : "neutral"}>{i === 2 ? "Done" : "Active"}</Chip>
        </li>
      ))}
    </ul>
  </section>;
}
