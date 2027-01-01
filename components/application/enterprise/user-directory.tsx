"use client";
import type { ReactNode } from "react";
import { PageContainer } from "@/components/application/page-layout/page-container";
import { MasterDetailLayout, type MasterDetailLayoutProps } from "@/components/application/page-layout/master-detail-layout";
import { NavListPanel, type NavListPanelProps } from "@/components/application/page-layout/nav-list-panel";
import { SectionNavigation, type SectionNavigationProps } from "@/components/application/page-layout/section-navigation";

// The enterprise template owns the panel layout. Consumers supply data and guards.
export function UserDirectory({ title, toolbar, list, guard, ...detail }: Omit<MasterDetailLayoutProps, "master"> & {
  title: string; toolbar?: ReactNode;
  list: Omit<NavListPanelProps, "selectedKey" | "onSelectionChange">;
  guard?: (proceed: () => void) => void;
}) {
  return <PageContainer title={title} scroll="panels" toolbar={toolbar}>
    <MasterDetailLayout {...detail} master={open =>
      <NavListPanel pageSize={6} {...list} selectedKey={detail.selectedKey} onSelectionChange={id => {
        if (id !== detail.selectedKey && guard) guard(() => open(id));
        else open(id);
      }} />} />
  </PageContainer>;
}

export function UserDirectoryContent({ label, children, sections = [] }: {
  label: string; children: ReactNode; sections?: SectionNavigationProps["sections"];
}) {
  return <SectionNavigation sections={[
    { id: "users", label, hideHeading: true, content: <div className="grid min-w-0 grid-cols-1 gap-3">{children}</div> },
    ...sections,
  ]} />;
}
